import { useEffect, useRef, useState } from 'react'
import { FaHandPointer } from 'react-icons/fa6'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { ConfirmSheet, HouseholdToast } from '@/features/chw/mobile/v2/pages/Households/HouseholdCreate'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import './CommunityNeedsForm.css'

/* mock: palitan ng totoong listahan */
const OPTIONS = [
  'Healthcare', 'Water', 'Roads', 'Employment', 'Education', 'Flooding', 'Drainage', 'Garbage Collection',
  'Peace and Order', 'Housing', 'Livelihood Training', 'Disaster Response', 'Electricity', 'Street Lights',
  'Public Market', 'Sports Facilities', 'Childcare', 'Internet',
]
const TOTAL = OPTIONS.length
const TITLE = 'Community Needs Assessment'

/* natatandaan habang bukas ang app: palitan ng backend */
const records = {}
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

export function withNeedsRecord(survey, householdId) {
  const r = records[householdId]
  if (survey.key !== 'needs' || !r) return survey
  const count = r.ranked?.length || 0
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

const ordinal = (n) => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}
const Svg = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const D = { up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14' }

function RankList({ ranked, onChange, onSay }) {
  const [flash, setFlash] = useState(null)
  const unranked = OPTIONS.filter((o) => !ranked.includes(o))

  useEffect(() => {
    if (!flash) return undefined
    const t = setTimeout(() => setFlash(null), 700)
    return () => clearTimeout(t)
  }, [flash])

  const add = (o) => {
    onChange([...ranked, o])
    setFlash(o)
    onSay(`${o} ranked ${ordinal(ranked.length + 1)}`)
  }
  const remove = (o) => { onChange(ranked.filter((x) => x !== o)); onSay(`${o} removed`) }
  const shift = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= ranked.length) return
    const next = [...ranked]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
    setFlash(ranked[i])
    onSay(`${ranked[i]} moved to ${ordinal(j + 1)}`)
  }

  return (
    <div className="cn">
      <div className="cn-progress" aria-live="polite">
        <span><b>{ranked.length}</b> of {TOTAL} ranked</span>
        <i><b style={{ width: `${(ranked.length / TOTAL) * 100}%` }} /></i>
      </div>

      <ul className="cn-list">
        {ranked.map((o, i) => (
          <li key={o} className={`cn-item is-on${flash === o ? ' is-flash' : ''}`}>
            <span className="cn-n">{i + 1}</span>
            <strong>{o}</strong>
            <span className="cn-ctrl">
              <button type="button" disabled={i === 0} aria-label={`Move ${o} up`} onClick={() => shift(i, -1)}><Svg d={D.up} /></button>
              <button type="button" disabled={i === ranked.length - 1} aria-label={`Move ${o} down`} onClick={() => shift(i, 1)}><Svg d={D.down} /></button>
              <button type="button" aria-label={`Remove ${o}`} onClick={() => remove(o)}><Svg d={D.x} /></button>
            </span>
          </li>
        ))}
        {unranked.map((o) => (
          <li key={o}>
            <button type="button" className="cn-item cn-item--add" aria-label={`Rank ${o} as ${ordinal(ranked.length + 1)}`} onClick={() => add(o)}>
              <span className="cn-n"><Svg d={D.plus} size={16} /></span>
              <strong>{o}</strong>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function CommunityNeedsForm({ household, onClose }) {
  const [ranked, setRanked] = useState(() => records[household.id]?.ranked || [])
  const [dlg, setDlg] = useState(null)
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const timers = useRef([])
  const left = TOTAL - ranked.length
  const ready = left === 0

  const say = (message) => setToast({ message, id: Date.now() })
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 2000)
    return () => clearTimeout(t)
  }, [toast])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const update = (next) => {
    setRanked(next)
    records[household.id] = { ranked: next, submitted: false }
  }

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !dlg && leave()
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
        ranked, submitted: true,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      }
      setBusy(false)
      closeDlg(() => setDlg('success'))
    }, 800)
  }

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="cn-title">
        <header className="pl-topbar" ref={bar}>
          <button type="button" className="pl-round" aria-label="Back" onClick={leave}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="cn-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>Survey Form</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>Community Needs</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={(e) => { e.preventDefault(); if (ready) setDlg('confirm') }}>
          <div className="ap-scroll" onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head"><h2>{TITLE}</h2></header>
              <div className="cn-instruction" role="note">
                <FaHandPointer size={16} aria-hidden="true" />
                <span>Tap your top choice to rank it #1. Tap X to undo.</span>
              </div>
              <div className="ap-fields">
                <div className="ap-field" role="group" aria-label="Rank all needs">
                  <RankList ranked={ranked} onChange={update} onSay={say} />
                </div>
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="button" className="ap-btn ap-btn--ghost" onClick={leave}>Cancel</button>
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!ready}>
              {ready ? 'Submit Survey' : `${left} more to rank`}
            </button>
          </footer>
        </form>

        {dlg === 'confirm' && (
          <ConfirmSheet key="confirm" kind="confirm" out={dlgOut} title="Submit Survey?"
            text="Please make sure the answers are correct."
            ok="Yes, Submit" cancel="Check Again" busy={busy} busyLabel="Submitting…" closeOnScrim={!busy}
            onOk={submit} onCancel={() => !busy && closeDlg()} />
        )}
        {dlg === 'success' && (
          <ConfirmSheet key="success" kind="success" out={dlgOut} title="Survey Submitted!"
            text={`The answers for ${household.name} are saved.`}
            ok="Got it!" onOk={() => closeDlg(leave)} onCancel={() => closeDlg(leave)} />
        )}
        {toast && <HouseholdToast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
      </section>
    </div>
  )
}