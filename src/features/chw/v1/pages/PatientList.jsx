import { useEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import photo from '../../../../assets/patient-photo.jpg'
import { FaWheelchair, FaPersonCane, FaPersonPregnant } from 'react-icons/fa6'
import SOLAR from '../components/solarIcons'
import BottomNav from '../components/BottomNav'
import { versionPath } from '../../../../versionPath'
import { CheckMark } from './AddPatient'
import PatientSearch from './PatientSearch'
import OrbLoader from '../components/OrbLoader' 
import { HugeiconsIcon } from '@hugeicons/react'
import { FilterHorizontalIcon } from '@hugeicons/core-free-icons'
import '@flaticon/flaticon-uicons/css/regular/straight.css'
import './PatientList.css'

// Ilagay ang PhilHealth icon sa src/assets/ph.svg (pareho sa Patient Details)
const phIcon = Object.values(import.meta.glob('../../../../assets/ph.svg', { eager: true, query: '?url', import: 'default' }))[0]

/* ==================== DATA ==================== */
// Si Dizon lang ang may totoong detail screen. Mock data ang iba (galing sa Figma).
const PATIENTS = [
  { mrn: 'MR-00128', name: 'Dangca, Gehlee', sex: 'Female', age: 43, status: 'Active', photo, detail: true, more: 0,
    tags: [{ label: 'Philhealth', color: 'lime' }, { label: 'Admitted', color: 'emerald' }, { label: 'Dengue', color: 'yellow' }, { label: 'Braces', color: 'purple' }, { label: "Jam's Patient", color: 'red' }] },
  { mrn: 'MR-00443', name: 'Santos, Maria', sex: 'Female', age: 21, status: 'Active', more: 0, tags: [{ label: 'Philhealth', color: 'lime' }] },
  { mrn: 'MR-00532', name: 'Villanueva-Dela Cruz y Fernandez, Maria Anastasia', sex: 'Female', age: 63, status: 'Active', more: 4, tags: [{ label: 'Senior', color: 'slate' }] },
  { mrn: 'MR-00066', name: 'Lim, Rafael', sex: 'Male', age: 32, status: 'Active', more: 1, tags: [{ label: 'PWD', color: 'sky' }] },
  { mrn: 'MR-00089', name: 'Garcia, Paolo', sex: 'Male', age: 65, status: 'Active', more: 11, tags: [{ label: 'Senior', color: 'slate' }] },
  { mrn: 'MR-00123', name: 'Paloma, Angela', sex: 'Female', age: 28, status: 'Inactive', more: 2, tags: [{ label: 'Pregnant', color: 'purple' }] },
]
const TAG = {
  ph: { label: 'Philhealth', color: 'lime' },
  sr: { label: 'Senior', color: 'slate' },
  pwd: { label: 'PWD', color: 'sky' },
  preg: { label: 'Pregnant', color: 'purple' },
}

// [name, sex, age, tag, more, status]
PATIENTS.push(...[
  ['Reyes, Juan Miguel', 'Male', 45, 'ph', 1],
  ['Cruz, Angelica', 'Female', 31, 'preg', 2],
  ['Bautista, Roberto', 'Male', 68, 'sr', 3],
  ['Ocampo, Liwayway', 'Female', 72, 'sr', 1],
  ['Mendoza, Carlo', 'Male', 27, 'ph', 0],
  ['Torres, Jasmine', 'Female', 19, 'ph', 0],
  ['Flores, Ernesto', 'Male', 54, 'pwd', 2],
  ['Ramos, Kristine', 'Female', 36, 'ph', 1],
  ['Aquino, Benjamin', 'Male', 61, 'sr', 0],
  ['Navarro, Clarisse', 'Female', 24, 'preg', 0],
  ['Domingo, Arnel', 'Male', 49, 'ph', 4],
  ['Salazar, Teresita', 'Female', 77, 'sr', 2],
  ['Castillo, Mark Anthony', 'Male', 33, 'ph', 0],
  ['Villareal, Nicole', 'Female', 29, 'ph', 1],
  ['Soriano, Danilo', 'Male', 58, 'pwd', 0],
  ['Manalo, Rowena', 'Female', 42, 'ph', 3],
  ['Pascual, Joshua', 'Male', 16, 'ph', 0],
  ['Tolentino, Grace', 'Female', 38, 'pwd', 1],
  ['Aguilar, Fernando', 'Male', 70, 'sr', 5],
  ['De Leon, Patricia', 'Female', 26, 'preg', 1],
  ['Evangelista, Ramon', 'Male', 64, 'sr', 0],
  ['Francisco, Bea', 'Female', 22, 'ph', 0],
  ['Gutierrez, Noel', 'Male', 47, 'ph', 1, 'Inactive'],
  ['Hernandez, Lourdes', 'Female', 66, 'sr', 0, 'Inactive'],
  ['Ignacio, Kevin', 'Male', 30, 'ph', 0, 'Inactive'],
].map(([name, sex, age, tag, more, status = 'Active'], i) => (
  { mrn: `MR-${String(600 + i).padStart(5, '0')}`, name, sex, age, status, more, tags: [TAG[tag]] }
)))
const VIEWS = [{ label: 'Patients', value: 'patients' }, { label: 'Intake', value: 'intake' }]
const STATUS_OPTS = ['Active', 'Inactive']
const STAGE_OPTS = ['All', 'In Progress', 'Completed']
const PAGE = 10

const INTAKES = [
  { mrn: 'IN-001', name: 'Carrell, Catherine, J', sex: 'Female', age: 62, status: 'Intake', stage: 'In Progress', more: 0, tags: [{ label: 'In Progress', color: 'yellow' }] },
  { mrn: 'IN-002', name: 'Greene, Petra, W', sex: 'Female', age: 75, status: 'Intake', stage: 'In Progress', more: 0, tags: [{ label: 'In Progress', color: 'yellow' }] },
  { mrn: 'IN-003', name: 'Khan, Jennifer, J', sex: 'Female', age: 47, status: 'Intake', stage: 'Completed', more: 0, tags: [{ label: 'Completed', color: 'emerald' }] },
  { mrn: 'IN-004', name: 'Wagner, Scott, A', sex: 'Male', age: 40, status: 'Intake', stage: 'Completed', more: 0, tags: [{ label: 'Completed', color: 'emerald' }] },
  { mrn: 'IN-005', name: 'Reyes, Liza, M', sex: 'Female', age: 36, status: 'Intake', stage: 'In Progress', more: 0, tags: [{ label: 'In Progress', color: 'yellow' }] },
]
// [name, sex, age, completed]
INTAKES.push(...[
  ['Abad, Marites', 'Female', 52], ['Beltran, Oscar', 'Male', 63, true], ['Cabrera, Joy', 'Female', 28],
  ['Dimaculangan, Pedro', 'Male', 71, true], ['Espino, Camille', 'Female', 25], ['Fajardo, Luis', 'Male', 39],
  ['Galang, Susana', 'Female', 67, true], ['Hizon, Adrian', 'Male', 21], ['Ilagan, Monica', 'Female', 34, true],
  ['Javier, Rodel', 'Male', 56], ['Lacson, Hannah', 'Female', 18, true], ['Macaraeg, Tomas', 'Male', 74],
  ['Natividad, Elena', 'Female', 59], ['Ordoñez, Vincent', 'Male', 32, true], ['Panganiban, Aira', 'Female', 23],
  ['Quizon, Rolando', 'Male', 48, true], ['Rivera, Shiela', 'Female', 41], ['Sison, Gabriel', 'Male', 29],
  ['Tan, Michelle', 'Female', 37, true], ['Umali, Crispin', 'Male', 65], ['Valdez, Karen', 'Female', 44, true],
  ['Yap, Jonathan', 'Male', 35], ['Zamora, Felicidad', 'Female', 80, true],
].map(([name, sex, age, done], i) => {
  const stage = done ? 'Completed' : 'In Progress'
  return { mrn: `IN-${String(i + 6).padStart(3, '0')}`, name, sex, age, status: 'Intake', stage, more: 0,
    tags: [{ label: stage, color: done ? 'emerald' : 'yellow' }] }
}))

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

function Avatar({ patient }) {
  return patient.photo
    ? <img className="pl-avatar" src={patient.photo} alt="" />
    : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>
}
const HOUSE_TAGS = ['Spouse', 'Household Head']

function CardTag({ tag }) {
  return (
    <span className={`pl-tag pl-tag--${tag.color}`}>
      {HOUSE_TAGS.includes(tag.label) ? <i className="fi fi-sr-home" /> : <TagIcon label={tag.label} />}
      <span className="pl-tag__txt">{tag.label}</span>
    </span>
  )
}

function Row({ patient, index, compact, onOpen }) {
  const total = patient.tags.length + patient.more
  const shown = patient.tags.slice(0, 1)
  const extra = total - shown.length
  const mrn = <span className="pl-tag pl-tag--mrn">{patient.mrn}</span>
  const status = <span className={`pl-tag pl-tag--${patient.status.toLowerCase()}`}>{patient.status}</span>

  return (
    <li style={{ '--i': index % 10 }}>  
      <button className="pl-row" onClick={() => onOpen(patient)}>
        <span className="pl-row__top">
          <Avatar patient={patient} />
          <span className="pl-row__id">
            <strong>{patient.name}</strong>
            {compact ? (
              <span className="pl-row__meta">{mrn}{status}{total > 0 && <span className="pl-tag pl-tag--more">+{total}</span>}</span>
            ) : (
              <>
                <span className="pl-row__meta">
                  {mrn}
                  {shown.map((t) => <CardTag key={t.label} tag={t} />)}
                  {extra > 0 && <span className="pl-tag pl-tag--more">+{extra}</span>}
                </span>
                <span className="pl-row__sub">{patient.sex} · <span className="pl-num">{patient.age} yrs old</span></span>
              </>
            )}
          </span>
          {compact && <Icon name="right" size={16} className="pl-row__chev" />}
        </span>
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
export default function PatientList({ onBack }) {
  const navigate = useNavigate()
  const timer = useRef(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [view, setView] = useState('patients')
  const [filter, setFilter] = useState('Active')
  const [stage, setStage] = useState('All')
  const [sheet, setSheet] = useState(false)
  const [searching, setSearching] = useState(false)
const [recent, setRecent] = useState([])
  const [visible, setVisible] = useState(PAGE)
  const [scrolled, setScrolled] = useState(false)
const [searchHidden, setSearchHidden] = useState(false)
const [pull, setPull] = useState(0)
const [refreshing, setRefreshing] = useState(false)
const [ready, setReady] = useState(false)
const holding = pull >= 40

// Puno na ang orb pagkatapos ng 0.9s na hold
useEffect(() => {
  if (!holding) return setReady(false)
  const t = setTimeout(() => setReady(true), 900)
  return () => clearTimeout(t)
}, [holding])
const sentinel = useRef(null)
const scroller = useRef(null)
const startY = useRef(null)
const refreshTimer = useRef(null)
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
    setQuery(''); setView('patients'); setFilter('Active'); setVisible(PAGE)
    say(`${p.name.split(',')[0]} added to patients`)
    return saved
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = view === 'intake'
      ? INTAKES.filter((i) => stage === 'All' || i.stage === stage)
      : patients.filter((p) => p.status === filter)
    return base.filter((p) =>
      (!q || p.name.toLowerCase().includes(q) || p.mrn.toLowerCase().includes(q) || p.tags.some((t) => t.label.toLowerCase().includes(q))))
  }, [patients, query, filter, view, stage])

  const shown = results.slice(0, visible)
  const remaining = results.length - shown.length
  const hasMore = remaining > 0

  // Lazy load: kapag nakita ang skeleton sa baba
  useEffect(() => {
    if (loading || refreshing || !hasMore) return
    let t
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !t) t = setTimeout(() => setVisible((n) => n + PAGE), 900)
    }, { root: scroller.current })
    io.observe(sentinel.current)
    return () => { io.disconnect(); clearTimeout(t) }
  }, [loading, refreshing, hasMore, visible, view, filter, stage])

  // Pull to refresh
  useEffect(() => () => clearTimeout(refreshTimer.current), [])

  const onTouchStart = (e) => {
    startY.current = !loading && !refreshing && scroller.current.scrollTop <= 0 ? e.touches[0].clientY : null
  }
  const onTouchMove = (e) => {
    if (startY.current === null) return
    setPull(Math.min(80, Math.max(0, (e.touches[0].clientY - startY.current) / 2)))
  }
  const onTouchEnd = () => {
    if (startY.current === null) return
    startY.current = null
    setPull(0)
    if (!ready) return
    setRefreshing(true)
    refreshTimer.current = setTimeout(() => {
      setVisible(PAGE)
      setRefreshing(false)
    }, 1200) // palitan ng totoong fetch kapag may API na
  }

  const goBack = () => (onBack ? onBack() : say('Returns to Household Profile'))

  const open = (p) => {
    if (!p.detail) return say(`${p.name.split(',')[0]}: details not connected yet`)
    navigate(versionPath('/patients/details'), p.profile ? { state: { patient: p } } : undefined)
  }

  return (
    <div className="pl-screen">
      <header className="pl-topbar">
        <button className="pl-round" aria-label="Back" onClick={goBack}><Icon name="back" size={18} className="pl-chev" /></button>
        <h1>Patients & Intakes</h1>
        <button type="button" className={`pl-round pl-topsearch${searchHidden ? ' is-shown' : ''}`}
  aria-label={view === 'intake' ? 'Search intake' : 'Search patients'} onClick={() => setSearching(true)}>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
</button>
      </header>

      <main className="pl-content" ref={scroller}
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}
        onScroll={(e) => {
  const top = e.currentTarget.scrollTop
  setScrolled(top > 4)
  setSearchHidden(top > 54)
}}>
        <div className={`pl-ptr${pull ? ' is-pulling' : ''}`} style={{ height: refreshing ? 56 : pull }} role="status">
          {(pull > 0 || refreshing) && <OrbLoader mode={refreshing ? 'loading' : holding ? 'hold' : 'idle'} />}
        </div>
        <div className={`pl-tools${scrolled ? ' is-stuck' : ''}`}>
          <div className="pl-searchrow">
          <label className="pl-search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <span className="pl-ph">
              <input type="search" readOnly value="" aria-label={view === 'intake' ? 'Search intake' : 'Search patients'}
                onClick={() => setSearching(true)} />
              {VIEWS.map((v) => (
                <span key={v.value} aria-hidden="true"
                  className={`pl-ph__text${view === v.value ? ' is-on' : v.value === 'patients' ? ' is-up' : ''}`}>
                  {v.value === 'intake' ? 'Search intake name or ID...' : 'Search patient, MRN, or tag...'}
                </span>
              ))}
            </span>
            
          </label>
          <button type="button" className={`pl-filterbtn${(view === 'intake' ? stage !== 'All' : filter !== 'Active') ? ' has-filter' : ''}`}
            aria-label="Filter" aria-haspopup="dialog" onClick={() => setSheet(true)}>
            <HugeiconsIcon icon={FilterHorizontalIcon} size={22} aria-hidden="true" />
          </button>
          </div>
          {!loading && (
            <>
              <div className="pl-seg" role="tablist" aria-label="View" data-active={VIEWS.findIndex((v) => v.value === view)}>
                <span className="pl-seg__thumb" aria-hidden="true" />
                {VIEWS.map((v) => (
                  <button key={v.value} role="tab" aria-selected={view === v.value}
                    className={`pl-seg__btn${view === v.value ? ' is-on' : ''}`}
                    onClick={() => { setView(v.value); setVisible(PAGE) }}>
                    {v.label}
                    <span className="pl-seg__count">
                      {v.value === 'intake'
                        ? INTAKES.filter((i) => stage === 'All' || i.stage === stage).length
                        : patients.filter((p) => p.status === filter).length}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {loading ? (
          <div aria-busy="true">
            
            <ul className="pl-list">{[0, 1, 2, 3, 4].map((i) => <RowSkeleton key={i} />)}</ul>
          </div>
        ) : results.length ? (
          <>
            <ul key={filter} className="pl-list">{shown.map((p, i) => <Row key={p.mrn} patient={p} index={i} onOpen={view === 'intake' ? (x) => say(`${x.name.split(',')[0]}: intake details not connected yet`) : open} />)}</ul>
            {hasMore && (
              <ul className="pl-list" ref={sentinel} aria-busy="true" aria-label="Loading more">
                <RowSkeleton /><RowSkeleton />
              </ul>
            )}
          </>
        ) : (
          <p className="pl-empty">{view === 'intake' ? 'No intake records match.' : 'No patients match your search.'}</p>
        )}
      </main>

      <button className="pl-fab" aria-label="Add patient" onClick={() => navigate(versionPath('/patients/new'))}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
      <BottomNav active="Patients" onPress={(label) => label === 'Home' && onBack ? onBack() : label === 'Patients' ? null : say(`${label}: not connected yet`)} />

      {searching && (
        <PatientSearch pool={[...patients, ...INTAKES]} initialScope={view} recent={recent} onRecentChange={setRecent}
  onClose={() => setSearching(false)}
          onPick={(p) => (p.status === 'Intake' ? say(`${p.name.split(',')[0]}: intake details not connected yet`) : open(p))} />
      )}

      {sheet && (
        <div className="ap-sheet-wrap">
          <div className="ap-sheet-scrim" onClick={() => setSheet(false)} />
          <div className="ap-sheet ap-sheet--pick" role="dialog" aria-modal="true" aria-labelledby="pl-filter-t">
            <span className="ap-sheet__grab" aria-hidden="true" />
            <h2 id="pl-filter-t">{view === 'intake' ? 'Filter intake' : 'Filter patients'}</h2>
            <div className="ap-pick">
              {(view === 'intake' ? STAGE_OPTS : STATUS_OPTS).map((o) => {
                const on = (view === 'intake' ? stage : filter) === o
                return (
                  <button key={o} type="button" className="ap-pick__row" aria-current={on ? 'true' : undefined}
                    onClick={() => { view === 'intake' ? setStage(o) : setFilter(o); setVisible(PAGE); setSheet(false) }}>
                    <span>{o}</span>{on && <CheckMark />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <Outlet context={{ addPatient }} />

      {toast && <div className="pl-toast" role="status" key={toast.id}>{toast.message}</div>}
    </div>
  )
}