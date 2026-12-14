import { useEffect, useRef, useState } from 'react'
import { FaHandPointer } from 'react-icons/fa6'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { HouseholdToast } from '@/features/chw/mobile/v2/pages/Households/HouseholdCreate'
import { translate as t, TConfirmSheet as ConfirmSheet } from './surveyLang'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import './CommunityNeedsForm.css'
import { useStuck } from './useSurveySync'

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
const D = { x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14' }

const Grip = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="9" cy="6" r="1.8" /><circle cx="15" cy="6" r="1.8" />
    <circle cx="9" cy="12" r="1.8" /><circle cx="15" cy="12" r="1.8" />
    <circle cx="9" cy="18" r="1.8" /><circle cx="15" cy="18" r="1.8" />
  </svg>
)

const SYNC_LABEL = {
  saved: 'Saved on this device',
  syncing: 'Syncing…',
  synced: 'Synced',
  offline: 'Saved · waiting for internet',
}
function SyncNote({ status }) {
  if (!status) return null
  return (
    <span className={`cn-sync cn-sync--${status}`} role="status" aria-live="polite">
      <i aria-hidden="true" />{t(SYNC_LABEL[status])}
    </span>
  )
}
function RankList({ ranked, onChange, onSay, sync }) {
  const [progressRef, stuck] = useStuck()
  const [flash, setFlash] = useState(null)
  const [drag, setDrag] = useState(null) // { from, to, dy }
  const gesture = useRef(null)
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
  const move = (from, to) => {
    if (from === to) return
    const next = [...ranked]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onChange(next)
    setFlash(item)
    onSay(`${item} moved to ${ordinal(to + 1)}`)
  }

  /* drag gamit ang handle lang, kaya hindi naaapektuhan ang normal na scroll */
  const onDown = (e, i) => {
    const li = e.currentTarget.closest('li')
    const scroller = li.closest('.ap-scroll')
    gesture.current = {
      from: i, startY: e.clientY, scroller,
      startScroll: scroller?.scrollTop || 0,
      step: li.offsetHeight + 8, // taas ng row + gap
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ from: i, to: i, dy: 0 })
  }
  const onMove = (e) => {
    const g = gesture.current
    if (!g) return
    if (g.scroller) {
      const rect = g.scroller.getBoundingClientRect()
      if (e.clientY > rect.bottom - 60) g.scroller.scrollTop += 10
      else if (e.clientY < rect.top + 60) g.scroller.scrollTop -= 10
    }
    const dy = e.clientY - g.startY + ((g.scroller?.scrollTop || 0) - g.startScroll)
    const to = Math.min(ranked.length - 1, Math.max(0, Math.round(g.from + dy / g.step)))
    setDrag({ from: g.from, to, dy })
  }
  const onUp = () => {
    const g = gesture.current
    if (!g) return
    gesture.current = null
    const d = drag
    setDrag(null)
    if (d) move(d.from, d.to)
  }
  const onKey = (e, i) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    const j = i + (e.key === 'ArrowUp' ? -1 : 1)
    if (j >= 0 && j < ranked.length) move(i, j)
  }

  const shiftFor = (i) => {
    if (!drag) return undefined
    const { from, to, dy } = drag
    const step = gesture.current?.step || 0
    if (i === from) return { transform: `translateY(${dy}px)` }
    if (from < to && i > from && i <= to) return { transform: `translateY(${-step}px)` }
    if (from > to && i < from && i >= to) return { transform: `translateY(${step}px)` }
    return undefined
  }

  return (
    <div className="cn">
      <div className={`cn-progress cn-progress--sticky${stuck ? ' is-stuck' : ''}`} ref={progressRef}>
        <div className="cn-progress__row">
          <span aria-live="polite"><b>{ranked.length}</b> {t('of {total} ranked', { total: TOTAL })}</span>
          <SyncNote status={sync} />
        </div>
        <i><b style={{ width: `${(ranked.length / TOTAL) * 100}%` }} /></i>
      </div>

      <ul className={`cn-list${drag ? ' is-dragging' : ''}`}>
        {ranked.map((o, i) => (
          <li key={o} style={shiftFor(i)}
            className={`cn-item is-on${flash === o ? ' is-flash' : ''}${drag?.from === i ? ' is-drag' : ''}`}>
            <span className="cn-n">{drag ? (drag.from === i ? drag.to + 1 : i + 1) : i + 1}</span>
            <strong>{o}</strong>
            <span className="cn-ctrl">
              <button type="button" className="cn-grip" aria-label={`Reorder ${o}. Use up and down arrow keys.`}
                onPointerDown={(e) => onDown(e, i)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
                onKeyDown={(e) => onKey(e, i)}><Grip /></button>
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
  /* null (wala pang progress) | saved | syncing | synced | offline */
  const [sync, setSync] = useState(() => (records[household.id]?.ranked?.length ? 'synced' : null))
  const syncTimer = useRef(null)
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
  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(syncTimer.current) }, [])

  /* mock auto-sync: palitan ng totoong sync queue.
     Laging naka-save muna sa device, tapos itutulak sa server kapag online (debounced) */
  const pushSync = () => {
    clearTimeout(syncTimer.current)
    if (!navigator.onLine) return setSync('offline')
    setSync('saved')
    syncTimer.current = setTimeout(() => {
      setSync('syncing')
      syncTimer.current = setTimeout(() => setSync('synced'), wait(900))
    }, wait(1200))
  }
  useEffect(() => {
    const online = () => setSync((s) => { if (s === 'offline') { queueMicrotask(pushSync); return 'syncing' } return s })
    const offline = () => setSync((s) => (s ? 'offline' : s))
    /* kapag umalis sa app: i-flush agad ang draft (mock) */
    const hidden = () => { if (document.visibilityState === 'hidden' && records[household.id]?.ranked?.length) pushSync() }
    window.addEventListener('online', online)
    window.addEventListener('offline', offline)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('online', online)
      window.removeEventListener('offline', offline)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [])

  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const update = (next) => {
    setRanked(next)
    records[household.id] = { ranked: next, submitted: false }
    if (next.length) pushSync()
    else { clearTimeout(syncTimer.current); setSync(null) }
  }

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  /* may progress na hindi pa na-submit: magtanong muna. Wala pa: diretso labas */
  const requestLeave = () => {
    if (leaving || dlg) return
    if (ranked.length > 0 && !records[household.id]?.submitted) setDlg('leave')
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
          <button type="button" className="pl-round" aria-label="Back" onClick={requestLeave}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="cn-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>{t('Survey Form')}</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>Community Needs</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={(e) => { e.preventDefault(); if (ready) setDlg('confirm') }}>
          <div className="ap-scroll" onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head">
                <div>
                  <h2>{t(TITLE)}</h2>
                  <p>Tell us which services your household needs most.</p>
                </div>
              </header>
              <div className="cn-instruction" role="note">
                <FaHandPointer size={16} aria-hidden="true" />
                <span>Tap your top choice to rank it #1. Hold and drag ⋮⋮ to reorder. Tap X to undo.</span>
              </div>
              <div className="ap-fields" style={{ gap: 0 }}>
                <div className="ap-field" role="group" aria-label="Rank all needs" style={{ padding: 0, margin: 0 }}>
                  <RankList ranked={ranked} onChange={update} onSay={say} sync={sync} />
                </div>
              </div>
            </section>
          </div>

<footer className="ap-actions">
  <button type="submit" className="ap-btn ap-btn--primary" disabled={!ready}>
    {ready ? t('Submit Survey') : t('{n} more to rank', { n: left })}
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
        {toast && <HouseholdToast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
      </section>
    </div>
  )
}