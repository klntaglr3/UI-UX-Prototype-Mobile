import { useEffect, useLayoutEffect, useRef, useState, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import patientPhoto from '@/features/chw/_shared/assets/patient-photo.jpg'
import shinPhoto from '@/features/chw/mobile/v2/assets/Shin.jpg'
import { versionPath } from '@/registry'
import LiquidBg from '@/features/chw/mobile/v2/pages/Households/LiquidBg'
import { TagIcon } from '../CHW/PatientList'
import { HouseholdEdit, HouseholdFab } from './HouseholdActions'
import '../CHW/PatientList.css'
import '../CHW/AddPatient.css'
import '../CHW/PatientDetails.css'
import './HouseholdDetails.css'
import './MemberRoleTags.css'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutListIcon } from '@hugeicons/core-free-icons'
import { Widget6Icon } from '@solar-icons/react/linear/widget-6'
import useScrollBar from '@/features/chw/mobile/v2/hooks/useScrollBar'
import MemberActionSheet from './MemberActionSheet'
import MemberDetails, { Activity, CURRENT_STAFF } from './MemberDetails'
import MemberStatusFlow from './MemberStatusFlow'
import HouseholdAddMember from './HouseholdAddMember'
import { ListRowSkeleton } from './HouseholdMembers'
import HouseholdSurveyList from '@/features/chw/mobile/v2/pages/Surveys/HouseholdSurveyList'
import { MemberSurveyList } from '@/features/chw/mobile/v2/pages/Surveys/MemberSurveys'
const hhProfile = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/hhprofile.svg', { eager: true, query: '?url', import: 'default' }))[0]
const Icon = ({ size = 20, ...props }) => <SolarIcon size={size} {...props} />
const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
    <path d="M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z" />
  </svg>
)
const HOUSEHOLD_ROLES = new Set(['Household Head', 'Spouse', 'Child', 'Parent', 'Grandparent', 'Grandchild', 'Sibling', 'Other Relative', 'Non-Relative', 'Other', 'No role yet'])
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


export function MemberTagIcon({ label }) {
  if (HOUSEHOLD_ROLES.has(label)) return <span className="hm-tagicon" aria-hidden="true"><HomeGlyph /></span>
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
/* mock history ng household: lahat ng state */
const CREATED = { type: 'created', date: 'Mar 4, 2024', time: '9:15 AM', by: 'CHW Reyes' }
const UPDATED = { type: 'updated', date: 'Jan 20, 2025', time: '2:30 PM', by: 'CHW Santos' }
const DEACTIVATED = { type: 'deactivated', date: 'Aug 2, 2025', time: '11:05 AM', reason: 'Household Local Relocation', notes: 'Lumipat pansamantala sa ibang barangay.', by: 'CHW Santos' }
const mockHistory = (status) => (status === 'Inactive'
  ? {
      log: [DEACTIVATED, UPDATED, CREATED],
      deactivation: { reason: DEACTIVATED.reason, inactiveSince: '2025-08-02', notes: DEACTIVATED.notes },
    }
  : {
      log: [{ type: 'restored', date: 'Feb 14, 2026', time: '8:50 AM', by: 'CHW Cruz' }, DEACTIVATED, UPDATED, CREATED],
    })
const withStaff = (m) => ({ ...m, log: (m.log || []).map((e) => (e.by ? e : { ...e, by: CURRENT_STAFF })) })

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
  All: ['No surveys available', 'Surveys for this household will appear here.'],
  'Not Started': ['No pending surveys', 'Every survey for this household has been started.'],
  'In Progress': ['No surveys in progress', 'Surveys you start will show up here.'],
  Completed: ['No completed surveys yet', 'Finished surveys will appear here.'],
}
const MEMBER_EMPTY = {
  Active: ['No active members', 'Tap the + button to add a member to this household.'],
  Inactive: ['No inactive members', 'Members marked as inactive will appear here.'],
  Transferred: ['No transferred members', 'Members moved to another household will appear here.'],
}

const TABS = ['Details', 'Surveys', 'Members', 'History']
const SURVEYS = [
  { id: 's1', title: 'Environmental Readiness Assessment', text: 'Check your home and surroundings', status: 'Not Started', done: 0, total: 18 },
  { id: 's2', title: 'Household Needs Tracker', text: 'Track government services and requests', status: 'Not Started', done: 0, total: 10 },
  { id: 's3', title: 'Disaster Readiness Assessment', text: 'Check your household’s disaster readiness', status: 'In Progress', done: 7, total: 20 },
  { id: 's4', title: 'Community Needs Assessment', text: 'Identify your household’s needs', status: 'Completed', done: 12, total: 12, date: 'June 10, 2026' },
  { id: 's5', title: 'Community Participation', text: 'Identify needed community support', status: 'Completed', done: 8, total: 8, date: 'June 10, 2026' },
  { id: 's6', title: 'Digital Readiness Assessment', text: 'Check your household’s digital skills', status: 'Completed', done: 15, total: 15, date: 'June 10, 2026' },
]
/* mock: palitan ng totoong member surveys galing sa backend */
const MEMBER_SURVEYS = [
  { id: 'ms1', title: 'Health Risk Assessment', status: 'Not Started', done: 0, total: 20 },
  { id: 'ms2', title: 'Nutrition Assessment', status: 'In Progress', done: 7, total: 20 },
  { id: 'ms3', title: 'Immunization Record Check', status: 'Completed', done: 20, total: 20, date: 'June 10,2026' },
]
const SURVEY_FILTERS = ['All', 'Not Started', 'In Progress', 'Completed']
/* mock: household na wala pang sinisimulang survey */
const FRESH_SURVEYS = SURVEYS.map((s) => ({ ...s, status: 'Not Started', done: 0, date: undefined }))
const SURVEY_TONE = { 'Not Started': 'none', 'In Progress': 'prog', Completed: 'done' }
const L_EN = 'English (spoken & written)'
const L_TL = 'Tagalog (spoken & written)'
export const MEMBERS = [
  /* ===== ACTIVE ===== */
  { id: 'm1', name: 'Dela Cruz, Shawn C.', sex: 'Male', age: 43, mrn: 'MR-00128', status: 'Active',
    tags: [{ label: 'Household Head', color: 'teal' }], more: 5,
    extraTags: [{ label: 'Philhealth', color: 'lime' }, { label: 'PWD', color: 'sky' }, { label: 'Admitted', color: 'emerald' }, { label: 'Dengue', color: 'yellow' }, { label: 'Braces', color: 'purple' }],
    allergies: ['Penicillin', 'Peanut', 'Shellfish'], birthdate: '1983-05-12', ethnicity: 'Tagalog',
    languages: [L_EN, L_TL], phone: '(+63) 917 123 4567', joined: 'Mar 4, 2024',
    log: [
      { type: 'reactivated', date: 'Dec 2, 2026', by: 'CHW Santos' },
      { type: 'deactivated', date: 'Sep 16, 2026', reason: 'Relocated', by: 'CHW Santos' },
      { type: 'added', date: 'Mar 4, 2024', role: 'Household Head', by: 'CHW Reyes' },
    ] },
  { id: 'm2', name: 'Dela Cruz, Maria L.', sex: 'Female', age: 41, mrn: 'MR-00129', status: 'Active',
    tags: [{ label: 'Spouse', color: 'pink' }, { label: 'Philhealth', color: 'lime' }], more: 1,
    extraTags: [{ label: 'Pregnant', color: 'purple' }],
    allergies: ['Aspirin'], birthdate: '1985-09-30', ethnicity: 'Tagalog', languages: [L_EN, L_TL],
    phone: '(+63) 918 222 3344', joined: 'Mar 4, 2024',
    log: [{ type: 'added', date: 'Mar 4, 2024', role: 'Spouse', by: 'CHW Reyes' }] },
  { id: 'm3', name: 'Dela Cruz, Ethan J.', sex: 'Male', age: 17, mrn: 'MR-00133', status: 'Active',
    tags: [{ label: 'Child', color: 'amber' }, { label: 'Philhealth', color: 'lime' }], more: 0,
    birthdate: '2009-02-14', ethnicity: 'Tagalog', languages: [L_EN, L_TL], joined: 'Mar 4, 2024',
    log: [{ type: 'added', date: 'Mar 4, 2024', role: 'Child', by: 'CHW Reyes' }] },
  { id: 'm4', name: 'Dela Cruz, Chloe M.', sex: 'Female', age: 9, mrn: 'MR-00134', status: 'Active',
    tags: [{ label: 'Child', color: 'amber' }], more: 0, allergies: ['Peanut'],
    birthdate: '2017-07-21', ethnicity: 'Tagalog', languages: [L_TL], joined: 'Jan 12, 2025',
    log: [{ type: 'added', date: 'Jan 12, 2025', role: 'Child', by: 'CHW Santos' }] },
  { id: 'm5', name: 'Dela Cruz, Rafael D.', sex: 'Male', age: 38, mrn: 'MR-00135', status: 'Active',
    tags: [{ label: 'Sibling', color: 'orange' }, { label: 'PWD', color: 'sky' }], more: 0,
    birthdate: '1988-11-03', ethnicity: 'Tagalog', languages: [L_EN, L_TL], phone: '(+63) 919 555 0101', joined: 'Aug 19, 2024',
    log: [{ type: 'added', date: 'Aug 19, 2024', role: 'Sibling', by: 'CHW Reyes' }] },
  { id: 'm6', name: 'Dela Cruz, Rosario T.', sex: 'Female', age: 72, mrn: 'MR-00136', status: 'Active',
    tags: [{ label: 'Parent', color: 'indigo' }, { label: 'Senior', color: 'slate' }, { label: 'Philhealth', color: 'lime' }], more: 1,
    extraTags: [{ label: 'Hypertension', color: 'red' }],
    allergies: ['Sulfa'], birthdate: '1954-03-08', ethnicity: 'Kapampangan', languages: [L_TL], joined: 'Mar 4, 2024',
    log: [{ type: 'added', date: 'Mar 4, 2024', role: 'Parent', by: 'CHW Reyes' }] },
  { id: 'm7', name: 'Dela Cruz, Baron', sex: 'Male', age: 55, mrn: 'MR-00130', status: 'Active',
    tags: [{ label: 'Other Relative', color: 'sky' }, { label: 'Philhealth', color: 'lime' }], more: 0,
    birthdate: '1971-06-27', ethnicity: 'Tagalog', languages: [L_EN, L_TL], phone: '(+63) 920 777 8899', joined: 'Jun 1, 2026',
    log: [
      { type: 'transferred_in', date: 'Jun 1, 2026', time: '10:42 AM', from: 'Santos Household', by: 'CHW Santos' },
      { type: 'added', date: 'Feb 10, 2023', role: 'Other Relative', by: 'CHW Cruz' },
    ] },
  { id: 'm8', name: 'Dela Cruz, Liza P.', sex: 'Female', age: 29, mrn: 'MR-00137', status: 'Active',
    tags: [{ label: 'Non-Relative', color: 'emerald' }], more: 0,
    birthdate: '1997-12-01', ethnicity: 'Bisaya', languages: [L_EN, L_TL], phone: '(+63) 921 333 4545', joined: 'Oct 5, 2025',
    log: [{ type: 'added', date: 'Oct 5, 2025', role: 'Non-Relative', by: 'CHW Santos' }] },
  { id: 'm9', name: 'Dela Cruz, Noel', sex: 'Male', age: 34, mrn: 'MR-00138', status: 'Active',
    tags: [{ label: 'Other', color: 'gray' }], more: 0,
    birthdate: '1992-04-18', ethnicity: 'Tagalog', languages: [L_TL], joined: 'Nov 2, 2025',
    log: [{ type: 'added', date: 'Nov 2, 2025', role: 'Other', by: 'CHW Santos' }] },

  /* ===== INACTIVE ===== */
  { id: 'm10', name: 'Dela Cruz, Kobe', sex: 'Male', age: 43, mrn: 'MR-00131', status: 'Inactive', reason: 'Relocated', date: 'Sep 16, 2026',
    notes: 'Lumipat na sa Cebu para sa bagong trabaho. Hindi na babalik sa barangay. Na-inform ang household head.',
    tags: [{ label: 'Other Relative', color: 'sky' }], more: 0, birthdate: '1983-01-09', ethnicity: 'Tagalog', languages: [L_EN, L_TL], joined: 'Apr 2, 2024',
    log: [
      { type: 'deactivated', date: 'Sep 16, 2026', reason: 'Relocated', by: 'CHW Santos' },
      { type: 'added', date: 'Apr 2, 2024', role: 'Other Relative', by: 'CHW Reyes' },
    ] },
  { id: 'm11', name: 'Dela Cruz, Teresita A.', sex: 'Female', age: 78, mrn: 'MR-00139', status: 'Inactive', reason: 'Deceased', date: 'Jul 3, 2026',
    notes: 'Pumanaw sa ospital dahil sa komplikasyon ng hypertension. Nakumpirma ng pamilya sa home visit.',
    tags: [{ label: 'Parent', color: 'indigo' }, { label: 'Senior', color: 'slate' }], more: 0, birthdate: '1948-10-15', ethnicity: 'Kapampangan', languages: [L_TL], joined: 'Mar 4, 2024',
    log: [
      { type: 'deactivated', date: 'Jul 3, 2026', reason: 'Deceased', by: 'CHW Reyes' },
      { type: 'added', date: 'Mar 4, 2024', role: 'Parent', by: 'CHW Reyes' },
    ] },

  /* ===== TRANSFERRED ===== */
  { id: 'm12', name: 'Dela Cruz, Kobe R.', sex: 'Male', age: 24, mrn: 'MR-00132', status: 'Transferred', to: 'Santos Household', date: 'Sep 16, 2026', time: '10:42 AM',
    notes: 'Lumipat sa bahay ng asawa. Kumpleto na ang transfer papers at na-update ang address.',
    tags: [{ label: 'Sibling', color: 'orange' }], more: 0, birthdate: '2002-08-22', ethnicity: 'Tagalog', languages: [L_EN, L_TL], joined: 'Mar 4, 2024',
    log: [
      { type: 'transferred_out', date: 'Sep 16, 2026', time: '10:42 AM', to: 'Santos Household', reason: 'Moved in with spouse', by: 'CHW Santos' },
      { type: 'added', date: 'Mar 4, 2024', role: 'Sibling', by: 'CHW Reyes' },
    ] },
  { id: 'm13', name: 'Dela Cruz, Shin', sex: 'Male', age: 24, mrn: 'MR-00140', status: 'Active', photo: shinPhoto,
    tags: [{ label: 'Grandchild', color: 'lime' }], more: 0,
    allergies: ['Aspirin'], birthdate: '2002-11-18', ethnicity: 'Tagalog', languages: [L_EN, L_TL],
    phone: '(+63) 917 444 5566', joined: 'Dec 10, 2024',
    log: [{ type: 'added', date: 'Dec 10, 2024', role: 'Grandchild', by: 'CHW Reyes' }] },
  { id: 'm14', name: 'Dela Cruz, Rosa M.', sex: 'Female', age: 72, mrn: 'MR-00141', status: 'Active', photo: patientPhoto,
    tags: [{ label: 'Grandparent', color: 'purple' }, { label: 'Senior', color: 'slate' }], more: 0,
    allergies: ['Sulfa'], birthdate: '1954-01-19', ethnicity: 'Kapampangan', languages: [L_TL],
    phone: '(+63) 918 777 4512', joined: 'Mar 4, 2024',
    log: [{ type: 'added', date: 'Mar 4, 2024', role: 'Grandparent', by: 'CHW Reyes' }] },
]
const MEMBER_FILTERS = ['Active', 'Inactive', 'Transferred']

const MEMBER_PAGE = 8
/* Ayos ng role: Head muna. Pangalan ang batayan kapag magkapareho ang role. */
const ROLE_ORDER = [...HOUSEHOLD_ROLES]
const roleRank = (m) => {
  const i = ROLE_ORDER.findIndex((r) => m.tags.some((t) => t.label === r))
  return i < 0 ? ROLE_ORDER.length : i
}
const byRole = (a, b) => roleRank(a) - roleRank(b) || a.name.localeCompare(b.name)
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
function SurveysTab({ onOpen, surveys = SURVEYS }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('All')
  const completed = surveys.filter((s) => s.status === 'Completed').length
  const pct = Math.round((completed / (surveys.length || 1)) * 100)
  const list = useMemo(() => surveys.filter((s) =>
    (filter === 'All' || s.status === filter) && s.title.toLowerCase().includes(q.trim().toLowerCase())), [surveys, q, filter])
  const R = 30
  const C = 2 * Math.PI * R

  const surveyCard = (s) => {
    const tone = SURVEY_TONE[s.status]
    return (
      <button type="button" className={`sv-item sv-item--${tone}`} onClick={() => onOpen(s.title)}>
        <span className="sv-item__head">
          <strong>{s.title}</strong>
          <Icon name="right" size={16} />
        </span>
        <span className="sv-item__text">{s.text}</span>
        <span className="sv-item__foot">
          <span className={`sv-st sv-st--${tone}`}>
            {s.status === 'Completed' && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></svg>
            )}
            {s.status === 'In Progress' && <i aria-hidden="true" />}
            {s.status}
          </span>
          <span>{s.status === 'Completed' ? s.date : s.status === 'In Progress' ? `${s.done} of ${s.total} answered` : `${s.total} questions`}</span>
        </span>
        {s.status === 'In Progress' && (
          <span className="sv-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((s.done / s.total) * 100)}>
            <i style={{ width: `${(s.done / s.total) * 100}%` }} />
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="hs">
      <label className="pl-search">
        <MagnifierIcon size={20} aria-hidden="true" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search surveys..." aria-label="Search surveys" />

      </label>

<div className="pl-chips hs-chips" role="group" aria-label="Survey status">
  {SURVEY_FILTERS.map((f) => (
    <button key={f} type="button" aria-pressed={filter === f} className={`pl-chip${filter === f ? ' is-on' : ''}`} onClick={() => setFilter(f)}>
      {f}<span>{surveys.filter((s) => f === 'All' || s.status === f).length}</span>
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
<strong>{surveys.every((s) => s.status === 'Not Started') ? 'No surveys started yet' : 'Overall progress'}</strong>
<small>{surveys.every((s) => s.status === 'Not Started')
  ? 'Tap a survey below to begin.'
  : `${completed} of ${surveys.length} surveys completed`}</small>
        </div>
      </div>

      {list.length ? (
        <ul className="sv-items">
          {list.map((s, i) => (
            <li key={s.id} style={{ '--i': i }}>
              {surveyCard(s)}
            </li>
          ))}
        </ul>
      ) : (() => {
        const text = q.trim()
        if (!text) return <EmptyState title={SURVEY_EMPTY[filter][0]} text={SURVEY_EMPTY[filter][1]} />
        const other = SURVEY_FILTERS.find((f) => f !== 'All' && f !== filter && surveys.some((s) => s.status === f && s.title.toLowerCase().includes(text.toLowerCase())))
        return other
          ? <EmptyState title={`No “${text}” in ${filter}`} text="This survey is under a different status."
              action={`Show matches in ${other}`} onAction={() => setFilter(other)} />
          : <EmptyState title={`No results for “${text}”`} text="Check the spelling or try a different survey name."
              action="Clear search" onAction={() => setQ('')} />
      })()}
    </div>
  )
}
const motionWait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

/* Laman ng member card: gamit ng list row at ng action sheet para iisa ang itsura */
export function MemberBody({ m, compact, trailing }) {
  const female = m.sex === 'Female'
  const off = m.status !== 'Active'
  const mrn = <span className="pl-tag pl-tag--mrn">{m.mrn}</span>
  const tags = m.tags.map((t) => (
    <span key={t.label} className={`pl-tag pl-tag--${t.color}`}><MemberTagIcon label={t.label} />{t.label}</span>
  ))
  const cardTags = tags.slice(0, 3)
  const compactTags = tags.slice(0, 2)
  const additionalTagCount = Math.max(0, m.more || 0)
  const cardHiddenTagCount = Math.max(0, tags.length - cardTags.length) + additionalTagCount
  const compactHiddenTagCount = Math.max(0, tags.length - compactTags.length) + additionalTagCount
  return (
    <>
      <span className="pl-row__top">
        {m.photo
          ? <img className="pl-avatar" src={m.photo} alt="" />
          : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>}
        <span className="pl-row__id">
          <strong>{m.name}</strong>
          {compact ? (
            <span className="pl-row__meta">
              {mrn}
              {off
                ? <span className={`pl-tag pl-tag--${m.status === 'Inactive' ? 'inactive' : 'slate'}`}>{m.status}</span>
                : <>{compactTags}{compactHiddenTagCount > 0 && <span className="pl-tag pl-tag--more">{compactHiddenTagCount}+</span>}</>}
            </span>
          ) : (
            <span className={`pl-row__demo pl-row__demo--${female ? 'female' : 'male'}`}>
              <Icon name={female ? 'female' : 'male'} size={16} />
              <b>{m.sex}</b>
              <span className="pl-num">· {m.age} y/o</span>
            </span>
          )}
        </span>
        {trailing}
      </span>

      {!compact && m.status === 'Active' && (
        <span className="pl-row__tags">
          {mrn}{cardTags}
          {cardHiddenTagCount > 0 && <span className="pl-tag pl-tag--more">+{cardHiddenTagCount}</span>}
        </span>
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
    </>
  )
}

function MembersTab({ onOpen, onSay, members, onStatus, highlight, onHighlightDone, locked }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('Active')
  const [view, setView] = useState('cards') // 'cards' | 'compact'
  const [menu, setMenu] = useState(null) // member whose action sheet is open
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(MEMBER_PAGE)
  const root = useRef(null)
  const sentinel = useRef(null)
  const compact = view === 'compact'

  // Sa labas ng scroller i-render ang sheets para sakop ang buong screen
  const layer = (node) => {
    const host = root.current?.closest('.pd-screen')
    return host ? createPortal(node, host) : null
  }

  // Counts follow the search text, like the Household list
  const base = useMemo(() => members.filter((m) =>
    m.name.toLowerCase().includes(q.trim().toLowerCase())).sort(byRole), [members, q])
  const list = base.filter((m) => m.status === filter)
  const shown = list.slice(0, visible)
  const hasMore = list.length > shown.length

  /* ----- lazy loading (kapareho ng Household list) ----- */
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1100)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    if (loading || !hasMore || !sentinel.current) return undefined
    let timeout
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !timeout) timeout = setTimeout(() => setVisible((n) => n + MEMBER_PAGE), 900)
    }, { root: root.current.closest('.pd-content') })
    observer.observe(sentinel.current)
    return () => { observer.disconnect(); clearTimeout(timeout) }
  }, [loading, hasMore, visible, filter, view, q])

  /* ----- bagong member: ipakita, i-scroll, i-highlight ----- */
  useEffect(() => {
    if (!highlight) return undefined
    const target = highlight[highlight.length - 1]
    const status = members.find((m) => m.id === target)?.status || 'Active' // tab kung nasaan siya
    const index = members.filter((m) => m.status === status).sort(byRole).findIndex((m) => m.id === target)
    setLoading(false)
    setQ('')
    setFilter(status)
    setVisible((n) => Math.max(n, Math.ceil((index + 1) / MEMBER_PAGE) * MEMBER_PAGE))
    const scroll = setTimeout(() => {
      const box = root.current?.closest('.pd-content')
      const row = box?.querySelector(`[data-member="${target}"]`)
      if (!row) return
      const offset = row.getBoundingClientRect().top - box.getBoundingClientRect().top
      box.scrollTo({
        top: box.scrollTop + offset - (box.clientHeight - row.offsetHeight) / 2,
        behavior: motionWait(1) ? 'smooth' : 'auto',
      })
    }, 500) // hintayin matapos ang rise animation para eksakto ang scroll
    const done = setTimeout(onHighlightDone, 4000)
    return () => { clearTimeout(scroll); clearTimeout(done) }
  }, [highlight])

  const act = (key, m) => {
    if (key === 'view') return onOpen(m)
    onStatus({ kind: key, member: m })
  }

  return (
    <div className="hs" ref={root}>
      <div className="pl-searchrow">
        <label className="pl-search">
          <MagnifierIcon size={20} aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setVisible(MEMBER_PAGE) }} placeholder="Search household member..." aria-label="Search household member" />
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
          <button key={f} type="button" aria-pressed={filter === f} className={`pl-chip${filter === f ? ' is-on' : ''}`} onClick={() => { setFilter(f); setVisible(MEMBER_PAGE) }}>
            {f}<span>{base.filter((m) => m.status === f).length}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <ul className="pl-list hm-list" aria-busy="true" aria-label="Loading members">{[0, 1, 2, 3].map((i) => <ListRowSkeleton key={i} />)}</ul>
      ) : list.length ? (
        <>
        <ul key={`${view}-${filter}`} className={`pl-list hm-list${compact ? ' pl-list--compact' : ''}`}>
          {shown.map((m, i) => {
            const off = locked || m.status !== 'Active'
            return (
              <li key={m.id} data-member={m.id} style={{ '--i': i % MEMBER_PAGE }}
                className={`hm-item${off ? ' is-off' : ''}${locked ? ' is-locked' : ''}${highlight?.includes(m.id) ? ' is-new' : ''}`}>
                <button type="button" className={`pl-row hm-row${off ? ' is-off' : ''}`} onClick={() => setMenu(m)}>
                  <MemberBody m={m} compact={compact} trailing={<span className="hm-more-gap" aria-hidden="true" />} />
                </button>
                <button type="button" className="hm-more" aria-label={`Actions for ${m.name}`} aria-haspopup="dialog" onClick={() => setMenu(m)}>
                  <Icon name="more" size={18} />
                </button>
              </li>
            )
          })}
        </ul>
        {hasMore && (
          <ul className="pl-list hm-list" ref={sentinel} aria-busy="true" aria-label="Loading more"><ListRowSkeleton /><ListRowSkeleton /></ul>
        )}
        </>
      ) : (() => {
        const text = q.trim()
        if (!text) return <EmptyState title={MEMBER_EMPTY[filter][0]} text={locked && filter === 'Active' ? 'Restore this household to add members.' : MEMBER_EMPTY[filter][1]} />
        const other = MEMBER_FILTERS.find((f) => f !== filter && base.some((m) => m.status === f))
        return other
          ? <EmptyState title={`No “${text}” in ${filter}`} text="This member is under a different status."
              action={`Show matches in ${other}`} onAction={() => setFilter(other)} />
          : <EmptyState title={`No results for “${text}”`} text="Check the spelling or try a different name."
              action="Clear search" onAction={() => setQ('')} />
      })()}

      {menu && layer(
        <MemberActionSheet member={menu} viewOnly={locked} onClose={() => setMenu(null)} onAction={act} />
      )}

    </div>
  )
}

export default function HouseholdDetails() {
  const navigate = useNavigate()
  const route = useLocation()
    const { updateHousehold, households = [] } = useOutletContext() || {}
  const [savedHousehold, setSavedHousehold] = useState(null)
  const merged = { ...FALLBACK, ...(route.state?.household || {}), ...(savedHousehold || {}) }
  const hh = { ...mockHistory(merged.status), ...merged }
  const scroller = useRef(null)
  const timer = useRef(null)
  const [tab, setTab] = useState('Details')
  const [roster, setRoster] = useState(() => {
  // ang HH-00027 na may mock head lang: gamitin ang buong MEMBERS
  const saved = hh.memberList?.some((m) => m.id === 'm-0-head') ? null : hh.memberList
  return (saved || MEMBERS).filter((m) => !/^m(1[5-9]|2[0-5])$/.test(m.id))
})
  const [viewing, setViewing] = useState(null)
  const { bar, stuck, onScroll } = useScrollBar()
  const [toast, setToast] = useState(null)
  const [leaving, setLeaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [highlight, setHighlight] = useState(null) // ids ng kakadagdag lang
  const addedIds = useRef([])
  const [statusFlow, setStatusFlow] = useState(null) // { kind, member }
  // i-save ang members para hindi mawala paglabas ng household
  useEffect(() => { updateHousehold?.({ id: hh.id, memberList: roster }) }, [roster])
  const getRoster = (h) => h.memberList || (h.id === hh.id ? roster : []) 
  const transferIn = (moved, dest) => updateHousehold?.({
    id: dest.id,
    memberList: [...getRoster(dest).filter((m) => m.id !== moved.id), withStaff(moved)],
  })
  useEffect(() => () => clearTimeout(timer.current), [])

  const unresolved = roster.filter((m) => m.status === 'Active' && m.needsRole).length
  const head = roster.find((m) => m.status === 'Active' && m.tags.some((t) => t.label === 'Household Head'))
  const say = (message) => {
    clearTimeout(timer.current)
    setToast({ message, id: Date.now() })
    timer.current = setTimeout(() => setToast(null), 3500)
  }
  const goBack = () => {
    if (leaving) return
    setLeaving(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 340
    const from = route.state?.from
    setTimeout(() => navigate(from?.path || versionPath('/households'), { replace: true, state: from?.state }), wait)
  }

  const logEntry = (type, extra) => {
    const now = new Date()
    return {
      type,
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      by: CURRENT_STAFF,
      ...extra,
    }
  }
  const saveEdit = (updated) => {
    const next = { ...updated, log: [logEntry('updated'), ...(hh.log || [])] }
    setSavedHousehold(next)
    updateHousehold?.(next)
  }
  const toggleStatus = (deactivation) => {
    const status = hh.status === 'Active' ? 'Inactive' : 'Active'
    const reason = deactivation?.reason === 'Other (specify)' ? deactivation.specify : deactivation?.reason
    const entry = status === 'Inactive' ? logEntry('deactivated', { reason }) : logEntry('restored')
    const updated = { id: hh.id, status, log: [entry, ...(hh.log || [])] }
    if (status === 'Inactive' && deactivation) updated.deactivation = deactivation
    setSavedHousehold((current) => ({ ...current, ...updated }))
    updateHousehold?.(updated)
  }

  // Ang MembersTab na ang nag-aayos ayon sa role
  const addMember = (member) => {
    addedIds.current.push(member.id)
    setRoster((list) => [...list, withStaff(member)])
  }
  const closeAdd = (message) => {
    setAdding(false)
    if (addedIds.current.length) setHighlight(addedIds.current)
    addedIds.current = []
    if (message) say(message)
  }

  const closeStatus = (result) => {
    setStatusFlow(null)
    if (!result) return
        setViewing(null) // balik sa listahan para makita ang pagbabago
    say(result.message)
    if (result.highlight) setHighlight([result.highlight])
  }

  // Parehong logic ng Patient Details
  const goTab = (next) => {
    setTab(next)
    setHighlight(null)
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
      <div className={`pd-screen pd-screen--layer${active ? '' : ' is-inactive'}`} inert={editing || adding || Boolean(statusFlow)}>
        <TopBar name={hh.name} stuck={stuck} barRef={bar} onBack={goBack} />

        <main className="pd-content" ref={scroller} onScroll={onScroll}>
          <section className="pd-hero" aria-label="Household profile">
                        <LiquidBg muted={!active} />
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

          <Tabs tab={tab} stuck={stuck} count={roster.length} onTab={goTab} />

          <div className="pd-body" key={tab}>
            {active && !editing && (tab === 'Details' || tab === 'Members') && unresolved > 0 && head && (
              <button type="button" className="hd-resolve" onClick={() => setStatusFlow({ kind: 'resolve', member: head })}>
                <span><b>Set {unresolved} {unresolved === 1 ? 'relationship' : 'relationships'}</b>
                  <small>Choose how they’re related to the new head.</small></span>
                <Icon name="right" size={16} />
              </button>
            )}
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
                        {tab === 'History' && (
              <section className="pd-block">
                <div className="pd-block__head"><h2>Household  history</h2></div>
                <Activity m={{ log: hh.log }} subject="household" />
              </section>
            )}
            {tab === 'Surveys' && <HouseholdSurveyList household={hh} members={roster} />}
            {tab === 'Members' && <MembersTab locked={!active} members={roster} onStatus={setStatusFlow} onSay={say}
              onOpen={setViewing} highlight={highlight} onHighlightDone={() => setHighlight(null)} />}
          </div>
        </main>

        <HouseholdFab active={active} tab={tab} onEdit={() => setEditing(true)} onToggleStatus={toggleStatus} />
        {active && tab === 'Members' && (
          <button type="button" className="pl-fab hd-fab" aria-label="Add member" onClick={() => setAdding(true)}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          </button>
        )}

        {toast && <DetailToast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
      </div>

      {viewing && <MemberDetails key={viewing.id} member={roster.find((x) => x.id === viewing.id) || viewing}
        household={{ name: hh.name, id: hh.id, active }}
        address={[hh.region, hh.province, hh.city, hh.barangay, hh.purok, hh.street, hh.zip]}
                tagIcon={MemberTagIcon} onSay={say} paused={Boolean(statusFlow)}
        toast={toast && <DetailToast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
        onAction={active ? (kind) => {
          const member = roster.find((x) => x.id === viewing.id) || viewing
          setStatusFlow({ kind, member })
        } : undefined}
        renderSurveys={(m) => <MemberSurveyList member={m} />} onClose={() => setViewing(null)} />}
      {adding && <HouseholdAddMember members={roster} onAdd={addMember} onClose={closeAdd} />}
            {statusFlow && <MemberStatusFlow {...statusFlow} members={roster} household={{ id: hh.id, name: hh.name }}
        households={households} getRoster={getRoster} onTransfer={transferIn} onApply={(update) => setRoster((list) => update(list).map(withStaff))} onClose={closeStatus} />}
      {editing && <HouseholdEdit household={hh} fallbackPhoto={hhProfile} onSave={saveEdit} onClose={() => setEditing(false)} />}
    </div>
  )
}