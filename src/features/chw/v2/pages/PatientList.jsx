import { useEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import photo from '../../../../assets/patient-photo.jpg'
import { FaWheelchair, FaPersonCane, FaPersonPregnant } from 'react-icons/fa6'
import SOLAR from '../components/solarIcons'
import BottomNav from '../components/BottomNav'
import { versionPath } from '../../../../versionPath'
import { Widget6Icon } from '@solar-icons/react/linear/widget-6'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutListIcon } from '@hugeicons/core-free-icons'
import '@flaticon/flaticon-uicons/css/regular/straight.css'
import './PatientList.css'

// Ilagay ang PhilHealth icon sa src/assets/ph.svg (pareho sa Patient Details)
const phIcon = Object.values(import.meta.glob('../../../../assets/ph.svg', { eager: true, query: '?url', import: 'default' }))[0]

/* ==================== DATA ==================== */
// Si Dizon lang ang may totoong detail screen. Mock data ang iba (galing sa Figma).
const PATIENTS = [
  { mrn: 'MR-00128', name: 'Dizon, Ryza Mae', sex: 'Female', age: 43, status: 'Active', photo, detail: true, more: 0,
    tags: [{ label: 'Philhealth', color: 'lime' }, { label: 'PWD', color: 'sky' }, { label: 'Admitted', color: 'emerald' }, { label: 'Dengue', color: 'yellow' }, { label: 'Braces', color: 'purple' }, { label: "Jam's Patient", color: 'red' }] },
  { mrn: 'MR-00443', name: 'Santos, Maria', sex: 'Female', age: 21, status: 'Active', more: 0, tags: [{ label: 'Philhealth', color: 'lime' }] },
  { mrn: 'MR-00532', name: 'Villanueva-Dela Cruz y Fernandez, Maria Anastasia', sex: 'Female', age: 63, status: 'Active', more: 4, tags: [{ label: 'Senior', color: 'slate' }] },
  { mrn: 'MR-00066', name: 'Lim, Rafael', sex: 'Male', age: 32, status: 'Active', more: 1, tags: [{ label: 'PWD', color: 'sky' }] },
  { mrn: 'MR-00089', name: 'Garcia, Paolo', sex: 'Male', age: 65, status: 'Active', more: 11, tags: [{ label: 'Senior', color: 'slate' }] },
  { mrn: 'MR-00123', name: 'Paloma, Angela', sex: 'Female', age: 28, status: 'Inactive', more: 2, tags: [{ label: 'Pregnant', color: 'purple' }] },
]

const FILTERS = ['All', 'Active', 'Inactive']
const PAGE = 4


/* ==================== SMALL PIECES ==================== */
const Icon = ({ name, size = 18, className }) => (
  <svg className={className} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOLAR[name] }} />
)

function TagIcon({ label }) {
  if (label === 'Philhealth') return phIcon ? <img className="pl-tagicon" src={phIcon} alt="" /> : null
  if (label === 'PWD') return <FaWheelchair className="pl-tagicon" aria-hidden="true" />
  if (label === 'Senior') return <FaPersonCane className="pl-tagicon" aria-hidden="true" />
  if (label === 'Pregnant') return <FaPersonPregnant className="pl-tagicon" aria-hidden="true" />
  return null
}
const QrIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" />
    <path d="M14 14h3v3h-3zM20 14v1M14 20h1M18 20h3v-1" />
  </svg>
)
function Avatar({ patient }) {
  return patient.photo
    ? <img className="pl-avatar" src={patient.photo} alt="" />
    : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>
}

function Row({ patient, index, compact, onOpen }) {
  const female = patient.sex === 'Female'
  const extra = patient.tags.length - 1 + patient.more
  const total = patient.tags.length + patient.more
  const [tag] = patient.tags
  const mrn = <span className="pl-tag pl-tag--mrn">{patient.mrn}</span>
  const status = <span className={`pl-tag pl-tag--${patient.status.toLowerCase()}`}>{patient.status}</span>

  return (
    <li style={{ '--i': index }}>
      <button className="pl-row" onClick={() => onOpen(patient)}>
        <span className="pl-row__top">
          <Avatar patient={patient} />
          <span className="pl-row__id">
            <strong>{patient.name}</strong>
            {compact ? (
              <span className="pl-row__meta">{mrn}{status}{total > 0 && <span className="pl-tag pl-tag--more">+{total}</span>}</span>
            ) : (
              <span className={`pl-row__demo pl-row__demo--${female ? 'female' : 'male'}`}>
                <Icon name={female ? 'female' : 'male'} size={16} />
                <b>{patient.sex}</b>
                <span className="pl-num">· {patient.age} y/o</span>
              </span>
            )}
          </span>
          <Icon name="right" size={16} className="pl-row__chev" />
        </span>
        {!compact && (
          <span className="pl-row__tags">
            {mrn}
            {tag && <span className={`pl-tag pl-tag--${tag.color}`}><TagIcon label={tag.label} />{tag.label}</span>}
            {status}
            {extra > 0 && <span className="pl-tag pl-tag--more">+{extra}</span>}
          </span>
        )}
      </button>
    </li>
  )
}
function RowSkeleton() {
  return (
    <li className="pl-skel" aria-hidden="true">
      <i className="sk pl-skel__avatar" />
      <div className="pl-skel__lines">
        <i className="sk" style={{ width: '100%', height: 20 }} />
        <div className="pl-skel__pills"><i className="sk" style={{ width: 54, height: 14 }} /><i className="sk" style={{ width: 54, height: 14 }} /></div>
        <i className="sk" style={{ width: 96, height: 14 }} />
      </div>
    </li>
  )
}

/* ==================== SCREEN ==================== */
export default function PatientList() {
  const navigate = useNavigate()
  const timer = useRef(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [view, setView] = useState('cards') // 'cards' | 'compact'
  const [visible, setVisible] = useState(PAGE)
  const [scrolled, setScrolled] = useState(false)
  const [toast, setToast] = useState(null)
  const [patients, setPatients] = useState(PATIENTS)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1100)
    return () => { clearTimeout(t); clearTimeout(timer.current) }
  }, [])

  const say = (message) => {
    clearTimeout(timer.current)
    setToast({ message, id: Date.now() })
    timer.current = setTimeout(() => setToast(null), 3000)
  }



  const addPatient = (p) => {
    const next = Math.max(0, ...patients.map((x) => Number(x.mrn.replace(/\D/g, '')) || 0)) + 1
    const saved = { ...p, mrn: `MR-${String(next).padStart(5, '0')}`, detail: true }
    setPatients((list) => [saved, ...list])
    setQuery(''); setFilter('All'); setVisible(PAGE)
    say(`${p.name.split(',')[0]} added to patients`)
    return saved
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return patients.filter((p) =>
      (filter === 'All' || p.status === filter) &&
      (!q || p.name.toLowerCase().includes(q) || p.mrn.toLowerCase().includes(q) || p.tags.some((t) => t.label.toLowerCase().includes(q))))
  }, [patients, query, filter])

  const shown = results.slice(0, visible)
  const remaining = results.length - shown.length

  const open = (p) => {
    if (!p.detail) return say(`${p.name.split(',')[0]}: details not connected yet`)
    navigate(versionPath('/patients/details'), p.profile ? { state: { patient: p } } : undefined)
  }

  return (
    <div className="pl-screen">
      <header className="pl-topbar">
        <button className="pl-round" aria-label="Back" onClick={() => say('Returns to Household Profile')}><Icon name="back" size={18} className="pl-chev" /></button>
        <h1>Patients</h1>
        <span className="pl-topbar__spacer" />
      </header>

      <main className="pl-content" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}>
        <div className={`pl-tools${scrolled ? ' is-stuck' : ''}`}>
          <label className="pl-search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <input type="search" value={query} placeholder="Search patient, MRN, or tag..." aria-label="Search patients"
              onChange={(e) => { setQuery(e.target.value); setVisible(PAGE) }} />
            <button type="button" className="pl-qr" aria-label="Scan QR code" onClick={() => say('QR scan: not connected yet')}><QrIcon /></button>
          </label>
          {!loading && (
            <div className="pl-filters">
              <div className="pl-chips" role="tablist" aria-label="Status filter">
                {FILTERS.map((f) => (
                  <button key={f} role="tab" aria-selected={filter === f} className={`pl-chip${filter === f ? ' is-on' : ''}`}
                    onClick={() => { setFilter(f); setVisible(PAGE) }}>
                    {f}
                    <span>{f === 'All' ? patients.length : patients.filter((p) => p.status === f).length}</span>
                  </button>
                ))}
              </div>
<button
  type="button"
  className="pl-switch"
  data-view={view}
  aria-label={view === 'cards' ? 'Switch to list view' : 'Switch to card view'}
  title={view === 'cards' ? 'List view' : 'Card view'}
  onClick={() => setView((v) => (v === 'cards' ? 'compact' : 'cards'))}
>
  <span className="pl-switch__icon pl-switch__list"><HugeiconsIcon icon={LayoutListIcon} size={20} aria-hidden="true" /></span>
  <span className="pl-switch__icon pl-switch__grid"><Widget6Icon size={20} aria-hidden="true" /></span>
</button>
            </div>
          )}
        </div>

        {loading ? (
          <div aria-busy="true">
            <p className="pl-loading"><i className="pl-spinner" />Loading patients...</p>
            <ul className="pl-list">{[0, 1, 2, 3, 4].map((i) => <RowSkeleton key={i} />)}</ul>
          </div>
        ) : results.length ? (
          <>
            <ul key={view} className={`pl-list${view === 'compact' ? ' pl-list--compact' : ''}`}>{shown.map((p, i) => <Row key={p.mrn} patient={p} index={i} compact={view === 'compact'} onOpen={open} />)}</ul>
            {remaining > 0 && (
              <button className="pl-more" onClick={() => setVisible(results.length)}>
                Show more ({remaining})<Icon name="down" size={16} className="pl-chev" />
              </button>
            )}
          </>
        ) : (
          <p className="pl-empty">No patients match your search.</p>
        )}
      </main>

      <button className="pl-fab" aria-label="Add patient" onClick={() => navigate(versionPath('/patients/new'))}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
      <BottomNav onPress={(label) => say(`${label}: not connected yet`)} />

      <Outlet context={{ addPatient }} />

      {toast && <div className="pl-toast" role="status" key={toast.id}>{toast.message}</div>}
    </div>
  )
}