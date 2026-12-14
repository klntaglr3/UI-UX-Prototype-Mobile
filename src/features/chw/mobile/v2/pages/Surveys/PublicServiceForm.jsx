import { useEffect, useRef, useState } from 'react'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { translate as t, TConfirmSheet as ConfirmSheet } from './surveyLang'
import useSurveySync, { SyncNote, useStuck } from './useSurveySync'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import './CommunityNeedsForm.css'
import './DigitalReadinessForm.css'
import './SurveyForm.css'
import './PublicServiceForm.css'

const TITLE = 'Public Service Experience'
/* mock: palitan ng totoong listahan */
const SERVICES = [
  'Health Center', 'Barangay Hall', 'Social Welfare', 'Agriculture Office', 'Disaster Response',
  'Water Supply', 'Road Maintenance', 'Garbage Collection', 'Police Presence', 'Fire Protection',
  'Public Schools', 'Public Market', 'Transportation',
]
const TOTAL = SERVICES.length
const STAR = 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.3-4.1 5.9-.9L12 3.5z'
const WORDS = ['', 'Very Poor', 'Poor', 'Okay', 'Good', 'Excellent']

/* natatandaan habang bukas ang app: palitan ng backend. { [service]: { rating, note } } */
const records = {}
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const ratedCount = (a) => SERVICES.filter((s) => a[s]?.rating > 0).length

export function withServiceRecord(survey, householdId) {
  const r = records[householdId]
  if (survey.key !== 'service' || !r) return survey
  const count = ratedCount(r.a)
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

function Service({ name, value, onChange }) {
  const { rating = 0, note = '' } = value || {}
  const [open, setOpen] = useState(Boolean(note))
  const id = `ps-${name.replace(/\W+/g, '-').toLowerCase()}`

  return (
    <div className="ap-field">
      <span className="ap-label dr-q" id={id}>{name}</span>
      <div className="dr-stars" role="radiogroup" aria-labelledby={id}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} of 5, ${WORDS[n]}`}
            className={`dr-star${n <= rating ? ' is-on' : ''}`} onClick={() => onChange({ rating: rating === n ? 0 : n, note })}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>
          </button>
        ))}
      </div>
      <p className="dr-lit__val ps-word" aria-live="polite">{WORDS[rating] || 'Tap a star to rate'}</p>

      {rating > 0 && (
        <div className="dr-reveal">
          <button type="button" className="ps-fb" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? 'Hide feedback' : note ? 'Edit feedback' : 'Add feedback'}<span className="ap-opt">Optional</span>
          </button>
          {open && (
            <textarea className="ap-input ps-note dr-reveal" rows={3} maxLength={300} placeholder="Tell us more about your experience"
              aria-label={`Feedback for ${name}`} value={note} onChange={(e) => onChange({ rating, note: e.target.value })} />
          )}
        </div>
      )}
    </div>
  )
}

export default function PublicServiceForm({ household, onClose }) {
  const [a, setA] = useState(() => records[household.id]?.a || {})
  const [dlg, setDlg] = useState(null)
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const timers = useRef([])
  const rated = ratedCount(a)
  const ready = rated > 0
  const { sync, push, clear } = useSurveySync(Boolean(records[household.id] && ratedCount(records[household.id].a)), rated > 0)
  const [progressRef, stuck] = useStuck()

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const setService = (name, v) => {
    const next = { ...a, [name]: v }
    setA(next)
    records[household.id] = { a: next, submitted: false }
    if (ratedCount(next)) push()
    else clear()
  }

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  const requestLeave = () => {
    if (leaving || dlg) return
    if (rated > 0 && !records[household.id]?.submitted) setDlg('leave')
    else leave()
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !dlg && requestLeave()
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
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="ps-title">
        <header className="pl-topbar" ref={bar}>
          <button type="button" className="pl-round" aria-label="Back" onClick={requestLeave}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="ps-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>{t('Survey Form')}</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>Public Service</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={(e) => { e.preventDefault(); if (ready) setDlg('confirm') }}>
          <div className="ap-scroll" onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head">
                <div>
                  <h2>{t(TITLE)}</h2>
                  <p>Rate each service you visited. Skip the ones you didn’t use.</p>
                </div>
              </header>

              <div className={`cn-progress cn-progress--sticky${stuck ? ' is-stuck' : ''}`} ref={progressRef} role="group" aria-label="Survey progress">
                <div className="cn-progress__row">
                  <span><b>{rated}</b> {t('of {total} rated', { total: TOTAL })}</span>
                  <SyncNote status={sync} />
                </div>
                <i><b style={{ width: `${(rated / TOTAL) * 100}%` }} /></i>
              </div>

              <div className="ap-fields sf-fields">
                {SERVICES.map((name) => (
                  <Service key={name} name={name} value={a[name]} onChange={(v) => setService(name, v)} />
                ))}
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!ready}>
              {ready ? t('Submit Survey') : t('Rate at least 1')}
            </button>
          </footer>
        </form>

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