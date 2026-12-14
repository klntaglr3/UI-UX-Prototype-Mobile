import { useEffect, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { translate as t, TConfirmSheet as ConfirmSheet } from './surveyLang'
import { PickSheet } from '@/features/chw/mobile/v2/pages/CHW/AssessmentForm'
import { Option } from './CommunityParticipationForm'
import useSurveySync, { SyncNote, useStuck } from './useSurveySync'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdMembers.css'
import './CommunityNeedsForm.css'
import './CommunityParticipationForm.css'
import './DigitalReadinessForm.css'
import './SurveyForm.css'
import './HouseholdNeedsForm.css'

const TITLE = 'Social Assistance'
/* mock: palitan ng totoong listahan ng programs */
const PROGRAMS = [
  '4Ps', 'Philhealth', 'PWD Benefits', 'Senior Pension', 'Scholarship', 'Food Packs',
  'Disaster Assistance', 'Housing', 'Livelihood Program', 'Solo Parent Benefits', 'Medical Assistance', 'Burial Assistance',
]
const SECTIONS = [
  { key: 'applied', title: 'Applied', hint: 'Programs the household applied for' },
  { key: 'receiving', title: 'Receiving', hint: 'Programs the household is receiving now' },
  { key: 'denied', title: 'Denied', hint: 'Applications that were denied' },
  { key: 'desired', title: 'Desired', hint: 'Programs the household wants to apply for' },
]
const TOTAL = SECTIONS.length
const EMPTY = { lists: { applied: [], receiving: [], denied: [], desired: [] }, none: { applied: false, receiving: false, denied: false, desired: false } }

/* natatandaan habang bukas ang app: palitan ng backend */
const records = {}
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const isDone = (a, key) => a.none[key] || a.lists[key].length > 0
const doneCount = (a) => SECTIONS.filter((s) => isDone(a, s.key)).length
const touched = (a) => SECTIONS.some((s) => a.none[s.key] || a.lists[s.key].length > 0)

export function withAssistanceRecord(survey, householdId) {
  const r = records[householdId]
  if (survey.key !== 'assistance' || !r) return survey
  const count = doneCount(r.a)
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

export default function SocialAssistanceForm({ household, onClose }) {
  const [a, setA] = useState(() => records[household.id]?.a || EMPTY)
  const [sheet, setSheet] = useState(null) // key ng section na bukas ang picker
  const [dlg, setDlg] = useState(null)
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const timers = useRef([])
  const done = doneCount(a)
  const left = TOTAL - done
  const ready = left === 0
  const started = touched(a)
  const { sync, push, clear } = useSurveySync(Boolean(records[household.id] && touched(records[household.id].a)), started)
  const [progressRef, stuck] = useStuck()

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const save = (next) => {
    setA(next)
    records[household.id] = { a: next, submitted: false }
    if (touched(next)) push()
    else clear()
  }
  /* pumili ng programs → mawawala ang "None" */
  const setList = (key, list) => save({ lists: { ...a.lists, [key]: list }, none: { ...a.none, [key]: list.length ? false : a.none[key] } })
  /* "None" → buburahin ang programs */
  const toggleNone = (key) => {
    const on = !a.none[key]
    save({ lists: { ...a.lists, [key]: on ? [] : a.lists[key] }, none: { ...a.none, [key]: on } })
  }

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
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
  const active = SECTIONS.find((s) => s.key === sheet)

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="sa-title">
        <header className="pl-topbar" ref={bar}>
          <button type="button" className="pl-round" aria-label="Back" onClick={requestLeave}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="sa-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>{t('Survey Form')}</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>{TITLE}</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={(e) => { e.preventDefault(); if (ready) setDlg('confirm') }}>
          <div className="ap-scroll" onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head">
                <div>
                  <h2>{t(TITLE)}</h2>
                  <p>What programs does the household have or need?</p>
                </div>
              </header>

              <div className={`cn-progress cn-progress--sticky${stuck ? ' is-stuck' : ''}`} ref={progressRef} role="group" aria-label="Survey progress">
                <div className="cn-progress__row">
                  <span><b>{done}</b> {t('of {total} answered', { total: TOTAL })}</span>
                  <SyncNote status={sync} />
                </div>
                <i><b style={{ width: `${(done / TOTAL) * 100}%` }} /></i>
              </div>

              <div className="ap-fields sf-fields">
                {SECTIONS.map((s) => {
                  const list = a.lists[s.key]
                  const none = a.none[s.key]
                  return (
                    <div className="ap-field sa-section" role="group" aria-labelledby={`sa-${s.key}`} key={s.key}>
                      <div className="sa-head">
                        <span className="ap-label dr-q" id={`sa-${s.key}`}>
                          {s.title}<span className="ap-req" aria-hidden="true">*</span>
                          {list.length > 0 && <span className="ap-opt">{list.length} selected</span>}
                        </span>
                        <p className="sa-hint">{s.hint}</p>
                      </div>

                      <div className={`sa-collapse${none ? ' is-off' : ''}`} aria-hidden={none} inert={none}>
                        <div>
                          <div className="hn-sub">
                            <button type="button" className="hn-search hn-trigger" aria-haspopup="dialog" tabIndex={none ? -1 : 0} onClick={() => setSheet(s.key)}>
                              <span>{list.length ? 'Tap to add or edit' : 'Search programs…'}</span>
                              <MagnifierIcon size={18} aria-hidden="true" />
                            </button>
                            {list.length > 0 && (
                              <div className="hn-tags">
                                {list.map((v) => (
                                  <span key={v} className="hn-tag">
                                    {v}
                                    <button type="button" aria-label={`Remove ${v}`} onClick={() => setList(s.key, list.filter((x) => x !== v))}>×</button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <Option label="None" on={none} onToggle={() => toggleNone(s.key)} />
                    </div>
                  )
                })}
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!ready}>
              {ready ? t('Submit Survey') : t('{n} more to answer', { n: left })}
            </button>
          </footer>
        </form>

        {active && (
          <div className="dr-tall">
            <PickSheet field={{ label: `${active.title} Programs`, options: PROGRAMS, noOther: true, tick: true, tall: true, searchable: true }}
              selected={a.lists[active.key]} onChange={(list) => setList(active.key, list)} onClose={() => setSheet(null)} />
          </div>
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