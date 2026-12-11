import { useEffect, useMemo, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdList.css'
import { MEMBERS } from '@/features/chw/mobile/v2/pages/Households/HouseholdDetails'
import HouseholdMembersSheet from './HouseholdMembersSheet'
import CommunityNeedsForm, { withNeedsRecord } from './CommunityNeedsForm'
const hhProfile = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/hhprofile.svg', { eager: true, query: '?url', import: 'default' }))[0]
const searchArt = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]
const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
    <path d="M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z" />
  </svg>
)
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

/* mock: mga uri ng survey ("Pulso ng Masa") */
const SURVEYS = [
  { key: 'needs', title: 'Community Needs Assessment', text: 'Identify your household’s needs', total: 12 },
  { key: 'community', title: 'Community Participation', text: 'Identify needed community support', total: 8 },
  { key: 'digital', title: 'Digital Readiness Assessment', text: 'Check your household’s digital skills', total: 15 },
  { key: 'disaster', title: 'Disaster Readiness Assessment', text: 'Check your household’s disaster readiness', total: 20 },
  { key: 'environment', title: 'Environmental Readiness Assessment', text: 'Check your home and surroundings', total: 18 },
  { key: 'tracker', title: 'Household Needs Tracker', text: 'Track government services and requests', total: 10 },
  { key: 'service', title: 'Public Service Experience', text: 'Share your public service experience', total: 14 },
  { key: 'assistance', title: 'Social Assistance Survey', text: 'Identify available government assistance', total: 16 },
]
const DATES = ['June 10, 2026', 'June 3, 2026', 'May 28, 2026', 'May 19, 2026', 'May 6, 2026']
const STATUSES = ['All', 'Not Started', 'In Progress', 'Completed']
const TONE = { Completed: 'done', 'In Progress': 'prog', 'Not Started': 'none' }

/* mock: palitan ng totoong sagot ng household */
function surveysFor(h) {
  const n = Number(h.id.replace(/\D/g, '')) || 0
  const pcts = [100, 100, 64, 0, 40, 100, 18, 0, 80, 0]
  return SURVEYS.map((s, i) => {
    const answered = Math.round((s.total * pcts[(i + n) % pcts.length]) / 100)
    return {
      ...s, answered,
      pct: Math.round((answered / s.total) * 100),
      status: answered >= s.total ? 'Completed' : answered ? 'In Progress' : 'Not Started',
      date: DATES[i % DATES.length],
    }
  })
}

const Badge = ({ status }) => (
  <span className={`sv-st sv-st--${TONE[status]}`}>
    {status === 'Completed' && (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></svg>
    )}
    {status === 'In Progress' && <i aria-hidden="true" />}
    {status}
  </span>
)

function Bar({ pct, on }) {
  return (
    <span className="sv-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <i style={{ width: on ? `${pct}%` : 0 }} />
    </span>
  )
}

function SurveyCard({ s, on, onClick }) {
  const tone = TONE[s.status]
  return (
    <button type="button" className={`sv-item sv-item--${tone}`} onClick={onClick}>
      <span className="sv-item__head">
        <strong>{s.title}</strong>
        <Icon name="right" size={16} />
      </span>
      <span className="sv-item__text">{s.text}</span>
      <span className="sv-item__foot">
        <Badge status={s.status} />
        <span>{s.status === 'Completed' ? s.date : s.status === 'In Progress' ? `${s.answered} of ${s.total} answered` : `${s.total} questions`}</span>
      </span>
      {s.status === 'In Progress' && <Bar pct={s.pct} on={on} />}
    </button>
  )
}

/* Kapareho ng search ng household list: buong screen, may recent searches */
function SurveySearch({ surveys, recent, onRecent, onPick, onClose }) {
  const [q, setQ] = useState('')
  const [out, setOut] = useState(false)
  const input = useRef(null)
  const timer = useRef(null)
  const text = q.trim()
  const results = surveys.filter((s) => `${s.title} ${s.text}`.toLowerCase().includes(text.toLowerCase()))
  const close = (after) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(() => { onClose(); after?.() }, wait(220))
  }
  useEffect(() => { input.current?.focus({ preventScroll: true }); return () => clearTimeout(timer.current) }, [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const pick = (s) => {
    onRecent((r) => [text, ...r.filter((x) => x !== text)].slice(0, 5))
    close(() => onPick(s))
  }

  return (
    <div className={`ps${out ? ' is-out' : ''}`} role="dialog" aria-modal="true" aria-label="Search surveys">
      <div className="ps-bar">
        <button type="button" className="pl-round" aria-label="Cancel search" onClick={() => close()}><Icon name="back" size={18} className="pl-chev" /></button>
        <label className="pl-search">
          <MagnifierIcon size={20} aria-hidden="true" />
          <input ref={input} type="search" value={q} placeholder="Search survey..." aria-label="Search surveys" onChange={(e) => setQ(e.target.value)} />
          {q && <button type="button" className="ps-clear" aria-label="Clear" onClick={() => { setQ(''); input.current?.focus() }}>×</button>}
        </label>
      </div>
      <div className="ps-body">
        {!text ? (
          <>
            {recent.length > 0 && (
              <section>
                <div className="ps-rhead">
                  <h3 className="ps-h">Recent Searches</h3>
                  <button type="button" onClick={() => onRecent([])}>Clear all</button>
                </div>
                <div className="ps-chips">{recent.map((r) => <button key={r} type="button" onClick={() => setQ(r)}>{r}</button>)}</div>
              </section>
            )}
            <div className="ps-empty">
              {searchArt && <img src={searchArt} alt="" />}
              <strong>Search Surveys</strong>
              <p>Type a survey name or topic.</p>
            </div>
          </>
        ) : results.length ? (
          <>
            <p className="ps-count" aria-live="polite">{results.length} result{results.length > 1 ? 's' : ''}</p>
            <ul className="sv-items">{results.map((s) => <li key={s.key}><SurveyCard s={s} on onClick={() => pick(s)} /></li>)}</ul>
          </>
        ) : (
          <div className="ps-empty" aria-live="polite">
            {searchArt && <img src={searchArt} alt="" />}
            <strong>No results for “{text}”</strong>
            <p>Check the spelling or try another topic.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function HouseholdSurveys({ household: h, onOpen, onClose }) {
  const [leaving, setLeaving] = useState(false)
  const [on, setOn] = useState(false)
  const [searching, setSearching] = useState(false)
  const [recent, setRecent] = useState([])
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  /* scroll-linked fade (--p 0 → 1), gaya ng useScrollBar sa Household Details */
  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const [status, setStatus] = useState('All')
  const timer = useRef(null)
  const [showMembers, setShowMembers] = useState(false)
  const [form, setForm] = useState(false)
  const openSurvey = (s) => (s.key === 'needs' ? setForm(true) : onOpen(s, h))
  /* HH-00027 lang ang walang memberList sa mock: buong MEMBERS ang gamit */
  const members = (h.memberList || MEMBERS).filter((m) => !/^m(1[5-9]|2[0-5])$/.test(m.id))

  useEffect(() => {
    const t = setTimeout(() => setOn(true), wait(350))
    return () => { clearTimeout(t); clearTimeout(timer.current) }
  }, [])
  const close = () => {
    if (leaving) return
    setLeaving(true)
    timer.current = setTimeout(onClose, wait(340))
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !form && !showMembers && !searching && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const all = useMemo(() => surveysFor(h).map((s) => withNeedsRecord(s, h.id)), [h, form])
  const total = all.reduce((n, s) => n + s.total, 0)
  const answered = all.reduce((n, s) => n + s.answered, 0)
  const overall = Math.round((answered / total) * 100)
  const done = all.filter((s) => s.status === 'Completed').length

  const photo = h.photo || (h.id === 'HH-00027' ? hhProfile : null)
  const list = all.filter((s) => status === 'All' || s.status === status)

  return (
    <div className={`pl-screen chw-v2 sv-hh${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="sv-hh-t">
      <header className="pl-topbar" ref={bar}>
        <button type="button" className="pl-round" aria-label="Back" onClick={close}><Icon name="back" size={18} className="pl-chev" /></button>
        <h1 id="sv-hh-t"><span className="sv-fade sv-fade--page" aria-hidden={scrolled}>Household Surveys</span><span className="sv-fade sv-fade--name" aria-hidden={!scrolled}>{h.name}</span></h1>
        <button type="button" className={`pl-round pl-topsearch${scrolled ? ' is-shown' : ''}`} aria-label="Search surveys" onClick={() => setSearching(true)}><MagnifierIcon size={20} aria-hidden="true" /></button>
      </header>

      <main className="pl-content sv-hh__body" onScroll={onScroll}>
        <button type="button" className="pl-row hl-row sv-hhcard" aria-haspopup="dialog" aria-label={`${h.name}, ${overall}% of surveys answered. View members`} onClick={() => setShowMembers(true)}>
          <span className="pl-row__top">
            <span className="pl-avatar pl-avatar--user hl-avatar" aria-hidden="true">
              {photo ? <img className="hl-avatar__img" src={photo} alt="" /> : <HomeGlyph />}
            </span>
            <span className="pl-row__id">
              <strong>{h.name}</strong>
              <span className="pl-row__meta">
                <span className="pl-tag pl-tag--mrn">{h.id}</span>
              </span>
            </span>
            <Icon name="right" size={16} className="pl-row__chev" />
          </span>
          <span className="sv-hhcard__prog">
            <b>{overall}%</b>
            <span><strong>Survey progress</strong><small>{done} of {all.length} surveys completed</small></span>
            <Bar pct={overall} on={on} />
          </span>
        </button>

        <div className="pl-tools sv-hh__tools">
          <label className="pl-search">
            <MagnifierIcon size={20} aria-hidden="true" />
            <input type="search" readOnly value="" placeholder="Search survey..." aria-label="Search surveys" onClick={() => setSearching(true)} />
          </label>
          <div className="pl-filters">
            <div className="pl-chips" role="group" aria-label="Survey status">
              {STATUSES.map((c) => (
                <button key={c} type="button" aria-pressed={status === c} className={`pl-chip${status === c ? ' is-on' : ''}`} onClick={() => setStatus(c)}>
                  {c}<span>{all.filter((s) => c === 'All' || s.status === c).length}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {list.length ? (
          <ul key={status} className="sv-items">
            {list.map((s) => <li key={s.key}><SurveyCard s={s} on={on} onClick={() => openSurvey(s)} /></li>)}
          </ul>
        ) : (
          <p className="pl-empty">No {status.toLowerCase()} surveys.</p>
        )}
      </main>
      {searching && <SurveySearch surveys={all} recent={recent} onRecent={setRecent} onPick={openSurvey} onClose={() => setSearching(false)} />}
     {form && <CommunityNeedsForm household={h} onClose={() => setForm(false)} />}
      {showMembers && <HouseholdMembersSheet household={h} members={members} onClose={() => setShowMembers(false)} />}
    </div>
  )
}