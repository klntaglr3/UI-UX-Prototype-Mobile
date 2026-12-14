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
import './SurveyForm.css'
import './DigitalReadinessForm.css'
import './HouseholdNeedsForm.css'

const TITLE = 'Household Needs'
/* mock: palitan ng totoong listahan */
const GROUPS = [
  { key: 'medical', title: 'Medical Services', items: [
    { label: 'Medicine', subs: ['Paracetamol', 'Amoxicillin', 'Metformin', 'Losartan', 'Vitamins', 'Oral Rehydration Salts'] },
    { label: 'Medical Consultation', subs: ['General Check-up', 'Pediatric', 'Maternal Care', 'Senior Care'] },
    { label: 'Hospital Referral', subs: ['Emergency', 'Specialist', 'Admission', 'Follow-up'] },
    { label: 'Laboratory', subs: ['Blood Test', 'Urinalysis', 'X-ray', 'Ultrasound'] },
  ] },
  { key: 'wellness', title: 'Health & Wellness', items: [
    { label: 'Dental', subs: ['Tooth Extraction', 'Dental Cleaning', 'Filling', 'Braces'] },
    { label: 'Eye Care', subs: ['Eye Exam', 'Eyeglasses', 'Cataract Check'] },
    { label: 'Wheelchair', subs: ['Wheelchair', 'Crutches', 'Walker'] },
  ] },
  { key: 'social', title: 'Social & Financial Assistance', items: [
    { label: 'Livelihood', subs: ['Small Business Assistance', 'Skills Training', 'Tools & Equipment'] },
    { label: 'Scholarship', subs: ['Elementary', 'High School', 'College', 'Vocational'] },
    { label: 'Food Assistance', subs: ['Food Pack', 'Feeding Program', 'Rice Subsidy'] },
  ] },
]
const ALL = GROUPS.flatMap((g) => g.items.map((item) => ({ ...item, id: `${g.key}:${item.label}` })))
const TOTAL = ALL.length

/* natatandaan habang bukas ang app: palitan ng backend. picked = { [id]: [mga napiling sub-item] } */
const records = {}
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const doneCount = (picked) => Object.values(picked).filter((subs) => subs.length > 0).length

export function withHouseholdNeedsRecord(survey, householdId) {
  const r = records[householdId]
  if (survey.key !== 'tracker' || !r) return survey
  const count = doneCount(r.picked)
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

function SubBox({ name, value, bad, onOpen, onChange }) {
  return (
    <div className={`hn-sub dr-reveal${bad ? ' is-bad' : ''}`}>
      <button type="button" className="hn-search hn-trigger" aria-haspopup="dialog" onClick={onOpen}>
        <span>{value.length ? `${value.length} selected · tap to edit` : 'Search…'}</span>
        <MagnifierIcon size={18} aria-hidden="true" />
      </button>
      {value.length > 0 && (
        <div className="hn-tags">
          {value.map((v) => (
            <span key={v} className="hn-tag">
              {v}
              <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))}>×</button>
            </span>
          ))}
        </div>
      )}
      {bad && <p className="hn-err" role="alert">Search for {name.toLowerCase()} or uncheck ‘{name}’.</p>}
    </div>
  )
}

export default function HouseholdNeedsForm({ household, onClose }) {
  const [picked, setPicked] = useState(() => records[household.id]?.picked || {})
  const [tried, setTried] = useState(false)
  const [sheet, setSheet] = useState(null) // id ng item na bukas ang picker
  const [dlg, setDlg] = useState(null)
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const form = useRef(null)
  const timers = useRef([])
  const count = Object.keys(picked).length
  const complete = doneCount(picked)
  const valid = count > 0 && complete === count
  const { sync, push, clear } = useSurveySync(Boolean(Object.keys(records[household.id]?.picked || {}).length), count > 0)
  const [progressRef, stuck] = useStuck()

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const update = (next) => {
    setPicked(next)
    records[household.id] = { picked: next, submitted: false }
    if (Object.keys(next).length) push()
    else clear()
  }
  const toggle = (id) => {
    if (id in picked) {
      const { [id]: _removed, ...rest } = picked
      update(rest)
    } else update({ ...picked, [id]: [] })
  }
  const setSubs = (id, subs) => update({ ...picked, [id]: subs })

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  const requestLeave = () => {
    if (leaving || dlg) return
    if (count > 0 && !records[household.id]?.submitted) setDlg('leave')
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
  const onSubmit = (e) => {
    e.preventDefault()
    if (!count) return
    if (!valid) {
      setTried(true)
      later(() => form.current?.querySelector('.hn-sub.is-bad')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50)
      return
    }
    setDlg('confirm')
  }
  const submit = () => {
    if (busy) return
    setBusy(true)
    later(() => {
      records[household.id] = {
        picked, submitted: true,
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
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="hn-title">
        <header className="pl-topbar" ref={bar}>
          <button type="button" className="pl-round" aria-label="Back" onClick={requestLeave}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="hn-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>{t('Survey Form')}</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>{TITLE}</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate ref={form} onSubmit={onSubmit}>
          <div className="ap-scroll" onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head">
                <div>
                  <h2>{t(TITLE)}</h2>
                  <p>What assistance is the household requesting?</p>
                </div>
              </header>

              <div className={`cn-progress cn-progress--sticky${stuck ? ' is-stuck' : ''}`} ref={progressRef} role="group" aria-label="Survey progress">
                <div className="cn-progress__row">
                  <span><b>{complete}</b> {t('of {total} completed', { total: TOTAL })}</span>
                  <SyncNote status={sync} />
                </div>
                <i><b style={{ width: `${(complete / TOTAL) * 100}%` }} /></i>
              </div>

              <div className="cp-wrap sf-fields hn-wrap">
                {GROUPS.map((g) => {
                  const n = g.items.filter((item) => `${g.key}:${item.label}` in picked).length
                  return (
                    <fieldset className="ap-fieldset" key={g.key}>
                      <legend className="ap-label">{g.title}<span className="ap-opt">{n} of {g.items.length}</span></legend>
                      <div className="cp-list">
                        {g.items.map((item) => {
                          const id = `${g.key}:${item.label}`
                          const on = id in picked
                          return (
                            <div className="hn-item" key={id}>
                              <Option label={item.label} on={on} onToggle={() => toggle(id)} />
                              {on && (
                                <SubBox name={item.label} value={picked[id]} bad={tried && picked[id].length === 0}
                                  onOpen={() => setSheet(id)} onChange={(subs) => setSubs(id, subs)} />
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </fieldset>
                  )
                })}
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!count}>
              {count ? t('Submit Survey') : t('Select at least 1')}
            </button>
          </footer>
        </form>

        {sheet && (() => {
          const item = ALL.find((x) => x.id === sheet)
          return (
            <div className="dr-tall">
              <PickSheet field={{ label: item.label, options: item.subs, noOther: true, tick: true, tall: true, searchable: true }}
                selected={picked[sheet] || []} onChange={(subs) => setSubs(sheet, subs)} onClose={() => setSheet(null)} />
            </div>
          )
        })()}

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