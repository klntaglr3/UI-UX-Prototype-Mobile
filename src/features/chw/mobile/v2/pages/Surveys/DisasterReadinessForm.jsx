import { useEffect, useRef, useState } from 'react'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { translate as t, TConfirmSheet as ConfirmSheet } from './surveyLang'
import { PickSheet } from '@/features/chw/mobile/v2/pages/CHW/AssessmentForm'
import { Option } from './CommunityParticipationForm'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdMembers.css'
import './CommunityNeedsForm.css'
import './DisasterReadinessForm.css'
import useSurveySync, { SyncNote, useStuck } from './useSurveySync'

const TITLE = 'Disaster Readiness'
const FREQ = ['A lot', 'Sometimes', 'Never']
const DISTANCES = ['≤ 1 km', '> 1–3 km', '> 3–5 km', '> 5–10 km', '≥ 10 km']
/* mock: palitan ng totoong listahan */
const HELP = ['None', 'Senior Citizen', 'Has Serious Illness', 'Pregnant', 'Infant', 'PWD', 'Others:']
const RIDES = ['None', 'Car', 'Motorcycle', 'Van', 'Tricycle', 'Others:']
const STURDY = ['Very sturdy', 'Somewhat sturdy', 'Not sturdy']

const STEPS = [
  { title: 'Hazards', text: 'To check how they will respond to emergencies' },
  { title: 'Preparedness', text: 'To check what the household has ready' },
  { title: 'Evacuation', text: 'To check how they will get to safety' },
]
const CHOICES = [
  { key: 'flood', step: 0, q: 'Does your home often get flooded?', options: FREQ },
  { key: 'landslide', step: 0, q: 'How often do landslides occur in your area?', options: FREQ },
  { key: 'fire', step: 0, q: 'How often do fires occur in your area?', options: FREQ },
  { key: 'sturdy', step: 0, q: 'In your opinion, how sturdy is your home during an earthquake?', options: STURDY, stack: true },
  { key: 'kit', step: 1, q: 'Do you have an emergency kit ready?', options: ['Yes, I have', 'No, I don’t have'] },
  { key: 'aid', step: 1, q: 'Is there a first aid kit in your home?', options: ['Yes, I have one', 'No, I don’t have one'] },
  { key: 'plan', step: 1, q: 'Does your family have a plan ready in case a disaster strikes?', options: ['Yes, we have one', 'No, we don’t have one'] },
  { key: 'assist', step: 1, q: 'Does any member of your family need special assistance with evacuation?', options: ['Yes, someone does', 'No, no one does'] },
]
const TOTAL = CHOICES.length + 3 /* distance, help, ride */

const EMPTY = { distance: '', address: '', help: [], helpOther: '', rides: [], rideOther: '' }
const multiOk = (list, other) => list.length > 0 && (!list.includes('Others:') || other.trim() !== '')
const checksOf = (a) => [
  ...CHOICES.map((c) => !!a[c.key]),
  !!a.distance, multiOk(a.help, a.helpOther), multiOk(a.rides, a.rideOther),
]
const stepReady = (a, i) => (i === 0 ? CHOICES.filter((c) => c.step === 0).every((c) => a[c.key])
  : i === 1 ? CHOICES.filter((c) => c.step === 1).every((c) => a[c.key])
  : !!a.distance && multiOk(a.help, a.helpOther) && multiOk(a.rides, a.rideOther))

/* natatandaan habang bukas ang app: palitan ng backend */
const records = {}
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

export function withDisasterRecord(survey, householdId) {
  const r = records[householdId]
  if (survey.key !== 'disaster' || !r) return survey
  const count = checksOf(r.a).filter(Boolean).length
  const done = r.submitted
  return {
    ...survey,
    total: TOTAL,
    answered: done ? TOTAL : count,
    pct: done ? 100 : Math.round((count / TOTAL) * 100),
    status: done ? 'Completed' : count ? 'In Progress' : 'Not Started',
    date: r.date || survey.date,
  }
}

function MultiField({ id, label, options, value, other, onChange, onOther }) {
  const toggle = (o) => {
    if (o === 'None') return onChange(value.includes('None') ? [] : ['None'])
    const rest = value.filter((x) => x !== 'None')
    onChange(rest.includes(o) ? rest.filter((x) => x !== o) : [...rest, o])
  }
  return (
    <fieldset className="ap-fieldset">
      <legend className="ap-label dr-q" id={id}>{label}<span className="ap-req" aria-hidden="true">*</span></legend>
      <div className="cp-list">
        {options.map((o) => <Option key={o} label={o} on={value.includes(o)} onToggle={() => toggle(o)} />)}
      </div>
      {value.includes('Others:') && (
        <input className="ap-input dr-other" placeholder="Please specify" aria-label={`${label} other`} value={other}
          onChange={(e) => onOther(e.target.value)} />
      )}
    </fieldset>
  )
}

export default function DisasterReadinessForm({ household, onClose }) {
  const [a, setA] = useState(() => records[household.id]?.a || EMPTY)
  const [step, setStep] = useState(0)
  const [sheet, setSheet] = useState(false)
  const [dlg, setDlg] = useState(null)
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const scroller = useRef(null)
  const timers = useRef([])

  const checks = checksOf(a)
  const left = checks.filter((c) => !c).length
  const started = checks.some(Boolean)
  const { sync, push, clear } = useSurveySync(
    Boolean(records[household.id] && checksOf(records[household.id].a).some(Boolean)),
    started,
  )
  const [progressRef, stuck] = useStuck()
  const pct = Math.round(((TOTAL - left) / TOTAL) * 100)
  const last = step === STEPS.length - 1
  const ok = stepReady(a, step)

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const set = (patch) => {
    const next = { ...a, ...patch }
    setA(next)
    records[household.id] = { a: next, submitted: false }
    if (checksOf(next).some(Boolean)) push()
    else clear()
  }
  const go = (n) => { setStep(n); scroller.current?.scrollTo({ top: 0 }) }

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  /* Back: mag-previous muna; sa unang step, magtanong kung may progress */
  const requestLeave = () => {
    if (leaving || dlg) return
    if (started && !records[household.id]?.submitted) setDlg('leave')
    else leave()
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !dlg && !sheet && requestLeave()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const closeDlg = (after) => {
    setDlgOut(true)
    later(() => { setDlg(null); setDlgOut(false); after?.() }, 220)
  }
  const submit = () => {
    if (busy) return
    setBusy(true)
    later(() => {
      records[household.id] = {
        a, submitted: true,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      }
      push()
      setBusy(false)
      closeDlg(() => setDlg('success'))
    }, 800)
  }

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="dz-title">
        <header className="pl-topbar" ref={bar}>
          <button type="button" className="pl-round" aria-label="Back" onClick={step ? () => go(step - 1) : requestLeave}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="dz-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>{t('Survey Form')}</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>Disaster Readiness</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={(e) => { e.preventDefault(); if (!ok) return; if (last) setDlg('confirm'); else go(step + 1) }}>
          <div className="ap-scroll" ref={scroller} onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head">
                <div>
                  <h2>{t(TITLE)}</h2>
                  <p>{STEPS[step].text}</p>
                </div>
              </header>

              <div className={`cn-progress cn-progress--sticky${stuck ? ' is-stuck' : ''}`} ref={progressRef} role="group" aria-label="Survey progress">
                <div className="cn-progress__row">
                  <span><b>{TOTAL - left}</b> {t('of {total} answered', { total: TOTAL })}</span>
                  <SyncNote status={sync} />
                </div>
                <i><b style={{ width: `${pct}%` }} /></i>
              </div>

              <div className="ap-fields dz-fields" key={step}>
                {CHOICES.filter((c) => c.step === step).map((c) => (
                  <div className="ap-field dz-reveal" key={c.key} role="radiogroup" aria-labelledby={`dz-${c.key}`}>
                    <span className="ap-label dr-q" id={`dz-${c.key}`}>{c.q}<span className="ap-req" aria-hidden="true">*</span></span>
                    <div className={`dz-choice dz-choice--stack`}>
                      {c.options.map((o) => (
                        <button key={o} type="button" role="radio" aria-checked={a[c.key] === o}
                          className={`dz-opt${a[c.key] === o ? ' is-on' : ''}`} onClick={() => set({ [c.key]: o })}>{o}</button>
                      ))}
                    </div>
                  </div>
                ))}

                {step === 2 && (
                  <>
                    <div className="ap-field dz-reveal">
                      <label className="ap-label dr-q" htmlFor="dz-distance">How far is your home from the nearest evacuation center?<span className="ap-req" aria-hidden="true">*</span></label>
                      <button type="button" id="dz-distance" aria-haspopup="dialog" className={`ap-input ap-select${a.distance ? '' : ' is-placeholder'}`} onClick={() => setSheet(true)}>
                        <span>{a.distance || 'Select distance…'}</span>
                        <Icon name="right" size={16} />
                      </button>
                    </div>
                    <div className="ap-field dz-reveal">
                      <label className="ap-label dr-q" htmlFor="dz-address">Please specify your address<span className="ap-opt">Optional</span></label>
                      <input id="dz-address" className="ap-input" placeholder="Enter address" value={a.address} onChange={(e) => set({ address: e.target.value })} />
                    </div>
                    <div className="dz-reveal">
                      <MultiField id="dz-help" label="Which family members need special assistance with evacuation?" options={HELP}
                        value={a.help} other={a.helpOther} onChange={(help) => set({ help })} onOther={(helpOther) => set({ helpOther })} />
                    </div>
                    <div className="dz-reveal">
                      <MultiField id="dz-ride" label="What transportation is available during evacuation?" options={RIDES}
                        value={a.rides} other={a.rideOther} onChange={(rides) => set({ rides })} onOther={(rideOther) => set({ rideOther })} />
                    </div>
                  </>
                )}
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!ok}>
              {last ? (left ? t('{n} more to answer', { n: left }) : t('Submit Survey')) : t('Next')}
            </button>
            {step > 0 && <button type="button" className="ap-btn ap-btn--ghost" onClick={() => go(step - 1)}>{t('Previous')}</button>}
          </footer>
        </form>

        {sheet && (
          <PickSheet field={{ label: 'Distance to Evacuation Center', options: DISTANCES, single: true, noOther: true }}
            selected={a.distance ? [a.distance] : []} onChange={(n) => set({ distance: n[0] || '' })} onClose={() => setSheet(false)} />
        )}

        {dlg === 'confirm' && (
          <ConfirmSheet key="confirm" kind="confirm" out={dlgOut} title="Submit Survey?"
            text="Please make sure the answers are correct."
            ok="Yes, Submit" cancel="Check Again" busy={busy} busyLabel="Submitting…" closeOnScrim={!busy}
            onOk={submit} onCancel={() => !busy && closeDlg()} />
        )}
        {dlg === 'leave' && (
          <ConfirmSheet key="leave" kind="confirm" out={dlgOut} title="Save and Exit?"
            text="Your answers are saved. You can continue this survey anytime."
            ok="Save and Exit" cancel="Continue Survey"
            onOk={() => closeDlg(leave)} onCancel={() => closeDlg()} />
        )}
        {dlg === 'success' && (
          <ConfirmSheet key="success" kind="success" out={dlgOut} title="Survey Submitted!"
            text={navigator.onLine
              ? `The answers for ${household.name} are saved.`
              : `Saved on this device. It will be sent when you're back online.`}
            ok="Got it!" onOk={() => closeDlg(leave)} onCancel={() => closeDlg(leave)} />
        )}
      </section>
    </div>
  )
}