import { useEffect, useLayoutEffect, useRef, useState, useMemo  } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import { versionPath } from '@/registry'
import { TagIcon } from '../CHW/PatientList'
import { HouseholdEdit, HouseholdFab } from './HouseholdActions'
import '../CHW/PatientList.css'
import '../CHW/AddPatient.css'
import '../CHW/PatientDetails.css'
import './HouseholdDetails.css'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutListIcon } from '@hugeicons/core-free-icons'
import { Widget6Icon } from '@solar-icons/react/linear/widget-6'
import useScrollBar from '@/features/chw/mobile/v2/hooks/useScrollBar'
const hhProfile = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/hhprofile.svg', { eager: true, query: '?url', import: 'default' }))[0]
const Icon = ({ size = 20, ...props }) => <SolarIcon size={size} {...props} />
const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
    <path d="M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z" />
  </svg>
)
const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
)

function DetailToast({ message, onDismiss }) {
  return (
    <div className="pd-toast" role="status">
      <span className="pd-toast__icon"><Icon name="check" size={26} /></span>
      <span className="pd-toast__text">{message}</span>
      <button className="pd-toast__close" aria-label="Dismiss" onClick={onDismiss}><XIcon /></button>
      <span className="pd-toast__bar" />
    </div>
  )
}


function MemberTagIcon({ label }) {
  if (label === 'Household Head' || label === 'Spouse') return <span className="hm-tagicon" aria-hidden="true"><HomeGlyph /></span>
  return <TagIcon label={label} />
}

/* mock data: palitan ng totoong data kapag may backend */
const FALLBACK = {
  id: 'HH-001020', name: 'Dela Cruz Household', status: 'Active', photo: null,
  region: 'Region III', province: 'Bulacan', city: 'Malolos', barangay: 'Santisima',
  purok: 'Purok 3', street: 'Mabini Street', zip: '3000',
  living: [
    ['Years in community', '2 years'], ['Housing ownership', 'Owned'],
    ['Housing type', 'Single detached'], ['Main material', 'Purok Concrete'],
    ['Water source', 'Piped / municipal'], ['Electricity source', 'Grid-connected'],
    ['Internet provider', 'PLDT'], ['Signal Quality', 'Good'],
  ],
  members: [
    { id: 'm1', name: 'Juan Dela Cruz', role: 'Head' },
    { id: 'm2', name: 'Maria Dela Cruz', role: 'Spouse' },
    { id: 'm3', name: 'Ana Dela Cruz', role: 'Child' },
    { id: 'm4', name: 'Pedro Dela Cruz', role: 'Child' },
    { id: 'm5', name: 'Lola Rosa', role: 'Relative' },
  ],
}
const emptyArt = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]

function EmptyState({ title, text, action, onAction }) {
  return (
    <div className="ps-empty hs-empty" role="status" aria-live="polite">
      {emptyArt && <img src={emptyArt} alt="" />}
      <strong>{title}</strong>
      <p>{text}</p>
      {action && <button type="button" className="hs-empty__btn" onClick={onAction}>{action}</button>}
    </div>
  )
}

const SURVEY_EMPTY = {
  'Not Started': ['No pending surveys', 'Every survey for this household has been started.'],
  'In Progress': ['No surveys in progress', 'Surveys you start will show up here.'],
  Completed: ['No completed surveys yet', 'Finished surveys will appear here.'],
}
const MEMBER_EMPTY = {
  Active: ['No active members', 'Tap the + button to add a member to this household.'],
  Inactive: ['No inactive members', 'Members marked as inactive will appear here.'],
  Transferred: ['No transferred members', 'Members moved to another household will appear here.'],
}

const TABS = ['Details', 'Surveys', 'Members']
const SURVEYS = [
  { id: 's1', title: 'Environmental Readiness Assessment', status: 'Not Started', done: 0, total: 20 },
  { id: 's2', title: 'Household Needs Tracker', status: 'Not Started', done: 0, total: 20 },
  { id: 's3', title: 'Disaster Readiness Assessment', status: 'In Progress', done: 7, total: 20 },
  { id: 's4', title: 'Community Needs Assessment', status: 'Completed', done: 20, total: 20, date: 'June 10,2026' },
  { id: 's5', title: 'Community Participation', status: 'Completed', done: 20, total: 20, date: 'June 10,2026' },
  { id: 's6', title: 'Digital Readiness Assessment', status: 'Completed', done: 20, total: 20, date: 'June 10,2026' },
]
const SURVEY_FILTERS = ['Not Started', 'In Progress', 'Completed']
const KEY = { 'Not Started': 'idle', 'In Progress': 'prog', Completed: 'done' }
const MEMBERS = [
  { id: 'm1', name: 'Plumley, Shawn C.', sex: 'Male', age: 43, mrn: 'MR-00128', status: 'Active', tags: [{ label: 'Household Head', color: 'teal' }], more: 10 },
  { id: 'm2', name: 'Plumley, Shawn C.', sex: 'Female', age: 21, mrn: 'MR-00129', status: 'Active', tags: [{ label: 'Spouse', color: 'pink' }, { label: 'Philhealth', color: 'lime' }], more: 0 },
  { id: 'm3', name: 'Geisler, Baron', sex: 'Male', age: 43, mrn: 'MR-00130', status: 'Active', tags: [{ label: 'Philhealth', color: 'lime' }], more: 9 },
  { id: 'm4', name: 'Dela Cruz, Kobe', sex: 'Male', age: 43, mrn: 'MR-00131', status: 'Inactive', reason: 'Relocated', date: 'Sep 16, 2026', tags: [], more: 0 },
  { id: 'm5', name: 'Dela Cruz, Kobe', sex: 'Male', age: 24, mrn: 'MR-00132', status: 'Transferred', to: 'Santos Household', date: 'Sep 16, 2026', time: '10:42 AM', tags: [], more: 0 },
]
const MEMBER_FILTERS = ['Active', 'Inactive', 'Transferred']
function TopBar({ name, stuck, barRef, onBack }) {
  return (
    <header className="pd-topbar" ref={barRef}>
      <button className="pd-round pd-round--back" aria-label="Back" onClick={onBack}><Icon name="back" size={18} className="pd-chev" /></button>
      <div className="pd-topbar__title">
        <span aria-hidden={!stuck}>{name}</span>
      </div>
      <span style={{ width: 36 }} aria-hidden="true" />
    </header>
  )
}

function Tabs({ tab, stuck, count, onTab, editing }) {
  const list = useRef(null)
  const [line, setLine] = useState({ x: 0, w: 0 })
  useLayoutEffect(() => {
    const measure = () => {
      const on = list.current?.querySelector('.pd-tab.is-on')
      if (on) setLine({ x: on.offsetLeft, w: on.offsetWidth })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [tab])

  return (
    <div className={`pd-tabs${stuck ? ' is-stuck' : ''}`}>
      <div className="pd-tabs__list" role="tablist" aria-label="Household sections" ref={list}>
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} disabled={editing && t !== 'Details'}
            className={`pd-tab${tab === t ? ' is-on' : ''}`} onClick={() => onTab(t)}>
            {t}{t === 'Members' && <span className="pd-count">{count}</span>}
          </button>
        ))}
        <span className="pd-tabs__line" aria-hidden="true" style={{ width: line.w, transform: `translateX(${line.x}px)` }} />
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <section className="pd-block">
      <div className="pd-block__head"><h2>{label}</h2></div>
      <div className="pd-box">{children}</div>
    </section>
  )
}

const Grid = ({ items, even, onChange }) => (
  <dl className={`pd-address${even ? ' hd-even' : ''}`}>
    {items.map(([k, v]) => (
      <div key={k}>
        <dt>{k}</dt>
        <dd className={!onChange && /\d/.test(v || '') ? 'pd-num' : undefined}>
          {onChange
            ? <input className="ap-input hd-edit-input" type="text" inputMode={k === 'Zip Code' ? 'numeric' : undefined}
                maxLength={k === 'Zip Code' ? 4 : undefined} aria-label={k} value={v || ''}
                onChange={(e) => onChange(k, e.target.value)} />
            : v || '—'}
        </dd>
      </div>
    ))}
  </dl>
)
function SurveysTab({ onOpen }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('Not Started')
  const completed = SURVEYS.filter((s) => s.status === 'Completed').length
  const pct = Math.round((completed / SURVEYS.length) * 100)
  const list = useMemo(() => SURVEYS.filter((s) =>
    s.status === filter && s.title.toLowerCase().includes(q.trim().toLowerCase())), [q, filter])
  const R = 30
  const C = 2 * Math.PI * R

  return (
    <div className="hs">
      <label className="pl-search">
        <MagnifierIcon size={20} aria-hidden="true" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search surveys..." aria-label="Search surveys" />

      </label>

<div className="pl-chips hs-chips" role="group" aria-label="Survey status">
  {SURVEY_FILTERS.map((f) => (
    <button key={f} type="button" aria-pressed={filter === f} className={`pl-chip${filter === f ? ' is-on' : ''}`} onClick={() => setFilter(f)}>
      {f}<span>{SURVEYS.filter((s) => s.status === f).length}</span>
    </button>
  ))}
</div>
      <div className="hs-progress">
        <svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true">
          <circle cx="38" cy="38" r={R} className="hs-ring__bg" />
          <circle cx="38" cy="38" r={R} className="hs-ring__fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} />
        </svg>
        <b className="hs-progress__pct pd-num">{pct}%</b>
        <div className="hs-progress__txt">
          <strong>Overall progress</strong>
          <small>{completed} of {SURVEYS.length} surveys completed</small>
        </div>
      </div>

      {list.length ? (
        <ul className="hs-list">
          {list.map((s, i) => (
            <li key={s.id} style={{ '--i': i }}>
<button type="button" className={`hs-card hs-card--${KEY[s.status]}`} onClick={() => onOpen(s.title)}>
  <span className="hs-card__main">
    <strong>{s.title}</strong>
    <span className="hs-card__meta">
      <span className={`hs-tag hs-tag--${KEY[s.status]}`}>
        {s.status === 'Completed' && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.5" /></svg>
        )}
        {s.status === 'In Progress' && <i className="hs-dot" />}
        {s.status}
      </span>
      <small className="pd-num">{s.status === 'Completed' ? s.date : `${s.done} of ${s.total} Completed`}</small>
    </span>
    <span className="hs-bar"><i style={{ width: `${(s.done / s.total) * 100}%` }} /></span>
  </span>
  <Icon name="right" size={16} className="hs-card__chev" />
</button>
            </li>
          ))}
        </ul>
      ) : (() => {
        const text = q.trim()
        if (!text) return <EmptyState title={SURVEY_EMPTY[filter][0]} text={SURVEY_EMPTY[filter][1]} />
        const other = SURVEY_FILTERS.find((f) => f !== filter && SURVEYS.some((s) => s.status === f && s.title.toLowerCase().includes(text.toLowerCase())))
        return other
          ? <EmptyState title={`No “${text}” in ${filter}`} text="This survey is under a different status."
              action={`Show matches in ${other}`} onAction={() => setFilter(other)} />
          : <EmptyState title={`No results for “${text}”`} text="Check the spelling or try a different survey name."
              action="Clear search" onAction={() => setQ('')} />
      })()}
    </div>
  )
}
function MembersTab({ onOpen, members = MEMBERS }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('Active')
  const [view, setView] = useState('cards') // 'cards' | 'compact'
  const compact = view === 'compact'

  // Counts follow the search text, like the Household list
  const base = useMemo(() => members.filter((m) =>
    m.name.toLowerCase().includes(q.trim().toLowerCase())), [members, q])
  const list = base.filter((m) => m.status === filter)

  return (
    <div className="hs">
      <div className="pl-searchrow">
        <label className="pl-search">
          <MagnifierIcon size={20} aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search household member..." aria-label="Search household member" />
        </label>
        <button type="button" className="pl-switch hs-switch" data-view={view}
          aria-label={compact ? 'Switch to card view' : 'Switch to list view'}
          onClick={() => setView((v) => (v === 'cards' ? 'compact' : 'cards'))}>
          <span className="pl-switch__icon pl-switch__list"><HugeiconsIcon icon={LayoutListIcon} size={22} aria-hidden="true" /></span>
          <span className="pl-switch__icon pl-switch__grid"><Widget6Icon size={22} aria-hidden="true" /></span>
        </button>
      </div>

      <div className="pl-chips" role="group" aria-label="Member status">
        {MEMBER_FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} className={`pl-chip${filter === f ? ' is-on' : ''}`} onClick={() => setFilter(f)}>
            {f}<span>{base.filter((m) => m.status === f).length}</span>
          </button>
        ))}
      </div>

      {list.length ? (
        <ul key={`${view}-${filter}`} className={`pl-list hm-list${compact ? ' pl-list--compact' : ''}`}>
          {list.map((m, i) => {
            const female = m.sex === 'Female'
            const off = m.status !== 'Active'
            const mrn = <span className="pl-tag pl-tag--mrn">{m.mrn}</span>
            const tags = m.tags.map((t) => (
              <span key={t.label} className={`pl-tag pl-tag--${t.color}`}><MemberTagIcon label={t.label} />{t.label}</span>
            ))
            const more = m.more > 0 && <span className="pl-tag pl-tag--more">+{m.more}</span>
            return (
              <li key={m.id} style={{ '--i': i }}>
                <button type="button" className={`pl-row hm-row${off ? ' is-off' : ''}`} onClick={() => onOpen(m.name)}>
                  <span className="pl-row__top">
                    {m.photo
                      ? <img className="pl-avatar" src={m.photo} alt="" />
                      : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>}
                    <span className="pl-row__id">
                      <strong>{m.name}</strong>
                      {compact ? (
                        <span className="pl-row__meta">
                          {mrn}
                          {off ? <span className={`pl-tag pl-tag--${m.status === 'Inactive' ? 'inactive' : 'slate'}`}>{m.status}</span> : <>{tags}{more}</>}
                        </span>
                      ) : (
                        <span className={`pl-row__demo pl-row__demo--${female ? 'female' : 'male'}`}>
                          <Icon name={female ? 'female' : 'male'} size={16} />
                          <b>{m.sex}</b>
                          <span className="pl-num">· {m.age} y/o</span>
                        </span>
                      )}
                    </span>
                    <span className="hm-more" aria-hidden="true"><Icon name="more" size={18} /></span>
                  </span>

                  {!compact && m.status === 'Active' && (
                    <span className="pl-row__tags">{mrn}{tags}{more}</span>
                  )}
                  {!compact && m.status === 'Inactive' && (
                    <span className="hm-note"><Icon name="calendar" size={14} />{m.date} · Reason: {m.reason}</span>
                  )}
                  {!compact && m.status === 'Transferred' && (
                    <span className="hm-note hm-note--chip">
                      <span className="hm-when"><Icon name="calendar" size={14} />{m.date} · {m.time}</span>
                      <span className="hm-move">Transferred to {m.to}</span>
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      ) : (() => {
        const text = q.trim()
        if (!text) return <EmptyState title={MEMBER_EMPTY[filter][0]} text={MEMBER_EMPTY[filter][1]} />
        const other = MEMBER_FILTERS.find((f) => f !== filter && base.some((m) => m.status === f))
        return other
          ? <EmptyState title={`No “${text}” in ${filter}`} text="This member is under a different status."
              action={`Show matches in ${other}`} onAction={() => setFilter(other)} />
          : <EmptyState title={`No results for “${text}”`} text="Check the spelling or try a different name."
              action="Clear search" onAction={() => setQ('')} />
      })()}
    </div>
  )
}
export default function HouseholdDetails() {
  const navigate = useNavigate()
  const route = useLocation()
  const { updateHousehold } = useOutletContext() || {}
  const [savedHousehold, setSavedHousehold] = useState(null)
  const hh = { ...FALLBACK, ...(route.state?.household || {}), ...(savedHousehold || {}) }
  const scroller = useRef(null)
  const timer = useRef(null)
  const [tab, setTab] = useState('Details')
  const { bar, stuck, onScroll } = useScrollBar()
  const [toast, setToast] = useState(null)
  const [leaving, setLeaving] = useState(false)
  const [editing, setEditing] = useState(false)

  useEffect(() => () => clearTimeout(timer.current), [])

  const say = (message) => {
    clearTimeout(timer.current)
    setToast({ message, id: Date.now() })
    timer.current = setTimeout(() => setToast(null), 3500)
  }
  const goBack = () => {
    if (leaving) return
    setLeaving(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 340
    setTimeout(() => navigate(versionPath('/households'), { replace: true }), wait)
  }
  const saveEdit = (updated) => {
    setSavedHousehold(updated)
    updateHousehold?.(updated)
  }
  const toggleStatus = (deactivation) => {
    const status = hh.status === 'Active' ? 'Inactive' : 'Active'
    const updated = { id: hh.id, status }
    if (status === 'Inactive' && deactivation) updated.deactivation = deactivation
    setSavedHousehold((current) => ({ ...current, ...updated }))
    updateHousehold?.(updated)
  }

  // Parehong logic ng Patient Details
  const goTab = (next) => {
    setTab(next)
    const box = scroller.current
    const hero = box?.querySelector('.pd-hero')
    if (box && hero && box.scrollTop > hero.offsetHeight - 61) box.scrollTo({ top: hero.offsetHeight - 61 })
  }

  const address = [
    ['Region', hh.region], ['Province', hh.province],
    ['City / Municipality', hh.city], ['Barangay', hh.barangay],
    ['Purok', hh.purok], ['House no. / Street', hh.street],
    ['Zip Code', hh.zip],
  ]
  const active = hh.status === 'Active'

  return (
    <div className={`ap-layer pd-v2${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <div className={`pd-screen pd-screen--layer${active ? '' : ' is-inactive'}`} inert={editing}>
        <TopBar name={hh.name} stuck={stuck} barRef={bar} onBack={goBack} />

        <main className="pd-content" ref={scroller} onScroll={onScroll}>
          <section className="pd-hero" aria-label="Household profile">
            <div className="pd-hero__avatar hd-avatar">
              <img src={hh.photo || hhProfile} alt={`Photo of ${hh.name}`} />
            </div>

            <div className="pd-hero__sheet">
              <h1 className="pd-hero__name">{hh.name}</h1>
              <div className="pd-hero__meta">
                <span className="pd-badge pd-badge--mrn">{hh.id}</span>
                <span className={`pd-badge pd-badge--${active ? 'active' : 'inactive'}`}>{hh.status}</span>
              </div>
            </div>
          </section>

          <Tabs tab={tab} stuck={stuck} count={hh.members.length} onTab={goTab} />

          <div className="pd-body" key={tab}>
            {tab === 'Details' && (
              <>
                <Field label="Address"><Grid items={address} /></Field>
                <Field label="Living Conditions"><Grid items={hh.living} even /></Field>
                {hh.status === 'Inactive' && hh.deactivation && (
                  <Field label="Deactivation Details">
                    <Grid items={[
                      ['Reason', hh.deactivation.reason === 'Other (specify)'
                        ? hh.deactivation.specify
                        : hh.deactivation.reason],
                      ['Inactive since', hh.deactivation.inactiveSince],
                      ...(hh.deactivation.notes ? [['Notes / remarks', hh.deactivation.notes]] : []),
                    ]} />
                  </Field>
                )}
              </>
            )}
            {tab === 'Surveys' && <SurveysTab onOpen={(t) => say(`${t}: not connected yet`)} />}
            {tab === 'Members' && <MembersTab members={hh.memberList} onOpen={(t) => say(`${t}: not connected yet`)} />}
          </div>
        </main>

        <HouseholdFab active={active} tab={tab} onEdit={() => setEditing(true)} onToggleStatus={toggleStatus} />
        {active && tab === 'Members' && (
          <button type="button" className="pl-fab hd-fab" aria-label="Add member" onClick={() => say('Add member: not connected yet')}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          </button>
        )}

        {toast && <DetailToast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
      </div>

      {editing && <HouseholdEdit household={hh} fallbackPhoto={hhProfile} onSave={saveEdit} onClose={() => setEditing(false)} />}
    </div>
  )
}