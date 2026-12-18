import { useEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import photo from '@/features/chw/_shared/assets/patient-photo.jpg'
import shinPhoto from '@/features/chw/mobile/v2/assets/Shin.jpg'
import { FaWheelchair, FaPersonCane, FaPersonPregnant } from 'react-icons/fa6'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import BottomNav from '@/features/chw/mobile/v2/components/BottomNav/BottomNav'
import OrbLoader from '@/features/chw/_shared/components/OrbLoader/OrbLoader'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { versionPath } from '@/registry'
import { Widget6Icon } from '@solar-icons/react/linear/widget-6'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutListIcon } from '@hugeicons/core-free-icons'
import PatientSearch from './PatientSearch'
import '@flaticon/flaticon-uicons/css/regular/straight.css'
import './PatientList.css'
import { FilterHorizontalIcon } from '@hugeicons/core-free-icons'

function Toast({ message }) {
  return <div className="pl-toast" role="status">{message}</div>
}

function Avatar({ patient }) {
  return patient.photo
    ? <img className="pl-avatar" src={patient.photo} alt="" />
    : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>
}

function ListRowSkeleton() {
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

function CheckMark({ small }) {
  return (
    <svg className={`ap-checkmark${small ? ' ap-checkmark--sm' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

function FilterSheet({ groups, value, countFor, onApply, onClose }) {
  const [draft, setDraft] = useState(value)
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const total = countFor(draft)

  const close = (after = onClose) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(after, 220)
  }
  const drag = useSheetDrag(close)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const toggle = (key, option) => setDraft((d) => ({
    ...d,
    [key]: d[key].includes(option) ? d[key].filter((x) => x !== option) : [...d[key], option],
  }))
  const clear = () => setDraft({ status: [], sex: [], tags: [] })

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet${drag.cls}`} style={{ ...drag.sheetStyle, maxHeight: '85%', gridTemplateRows: 'auto auto minmax(0, 1fr) auto auto' }} role="dialog" aria-modal="true" aria-labelledby="fs-title">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <h2 id="fs-title">Filters</h2>
        <div className="ap-fields" style={{ overflowY: 'auto', alignContent: 'start', padding: '8px 2px' }}>
          {groups.map((g) => (
            <fieldset className="ap-fieldset" key={g.key}>
              <legend className="ap-label">{g.label}</legend>
              <div className="ap-chips">
                {g.options.map((o) => {
                  const on = draft[g.key].includes(o)
                  return (
                    <button key={o} type="button" className="ap-chip" aria-pressed={on} onClick={() => toggle(g.key, o)}>
                      {on && <CheckMark small />}{o}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </div>
        <button type="button" className="ap-btn ap-btn--primary" onClick={() => close(() => onApply(draft))}>
          Show {total} result{total === 1 ? '' : 's'}
        </button>
        <button type="button" className="ap-btn ap-btn--ghost" onClick={clear}>Clear all</button>
      </div>
    </div>
  )
}

// Ilagay ang PhilHealth icon sa features/chw/_shared/assets/ph.svg (pareho sa Patient Details)
const phIcon = Object.values(import.meta.glob('@/features/chw/_shared/assets/ph.svg', { eager: true, query: '?url', import: 'default' }))[0]
// Pulso ng Masa icon (same as Home widget)
const pulsoIcon = Object.values(import.meta.glob('@/features/chw/_shared/assets/surveys.svg', { eager: true, query: '?url', import: 'default' }))[0]

/* ==================== DATA ==================== */
// Si Dizon lang ang may totoong detail screen. Mock data ang iba (galing sa Figma).
export const PATIENTS = [
  { mrn: 'MR-00128', name: 'Dizon, Ryza Mae', sex: 'Female', age: 43, status: 'Active', photo, detail: true, more: 0, pulso: true,
    tags: [{ label: 'Philhealth', color: 'lime' }, { label: 'PWD', color: 'sky' }, { label: 'Admitted', color: 'emerald' }, { label: 'Dengue', color: 'yellow' }, { label: 'Braces', color: 'purple' }, { label: "Jam's Patient", color: 'red' }] },
  { mrn: 'MR-00443', name: 'Nagaki, Shin', sex: 'Male', age: 24, status: 'Active', photo: shinPhoto, detail: true, more: 0, pulso: true,
    tags: [{ label: 'Philhealth', color: 'lime' }, { label: 'Admitted', color: 'emerald' }],
    allergies: ['Aspirin'],
    profile: {
      dob: '2002-03-14',
      ethnicity: 'Unknown',
      languages: ['English (spoken & written)', 'Tagalog (spoken)'],
      region: 'NCR',
      province: 'Metro Manila',
      city: 'Taguig',
      barangay: 'Fort Bonifacio',
      purok: '',
      address: '5th Avenue',
      zip: '1634',
      phone: '(+63) 917 123 4567',
    } },
  { mrn: 'MR-00532', name: 'Villanueva-Dela Cruz y Fernandez, Maria Anastasia', sex: 'Female', age: 63, status: 'Active', more: 4, tags: [{ label: 'Senior', color: 'slate' }] },
  { mrn: 'MR-00066', name: 'Lim, Rafael', sex: 'Male', age: 32, status: 'Active', more: 1, pulso: true, tags: [{ label: 'PWD', color: 'sky' }] },
  { mrn: 'MR-00089', name: 'Garcia, Paolo', sex: 'Male', age: 65, status: 'Active', more: 11, tags: [{ label: 'Senior', color: 'slate' }] },
  { mrn: 'MR-00123', name: 'Paloma, Angela', sex: 'Female', age: 28, status: 'Inactive', more: 2, tags: [{ label: 'Pregnant', color: 'purple' }] },
]

const TAG = {
  ph: { label: 'Philhealth', color: 'lime' },
  sr: { label: 'Senior', color: 'slate' },
  pwd: { label: 'PWD', color: 'sky' },
  preg: { label: 'Pregnant', color: 'purple' },
}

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
].map(([name, sex, age, tag, more, status = 'Active'], i) => ({
  mrn: `MR-${String(600 + i).padStart(5, '0')}`,
  name,
  sex,
  age,
  status,
  more,
  pulso: i % 3 === 1,
  tags: [TAG[tag]],
})))
const FILTERS = { patients: ['All', 'Active', 'Inactive'], intake: ['In Progress', 'Completed', 'Incomplete'] }
const TABS = [{ value: 'patients', label: 'Patients' }, { value: 'intake', label: 'Intake' }]
const NO_FILTERS = { status: [], sex: [], tags: [] }
const TAG_OPTIONS = ['Philhealth', 'PWD', 'Senior', 'Pregnant', 'Admitted', 'Dengue', 'Braces']
const GROUPS = {
  patients: [
    { key: 'sex', label: 'Sex', options: ['Female', 'Male'] },
    { key: 'tags', label: 'Tags', options: TAG_OPTIONS },
  ],
  intake: [
    { key: 'sex', label: 'Sex', options: ['Female', 'Male'] },
  ],
}
const matchFilters = (p, f) =>
  (!f.status.length || f.status.includes(p.stage || p.status)) &&
  (!f.sex.length || f.sex.includes(p.sex)) &&
  (!f.tags.length || p.tags.some((t) => f.tags.includes(t.label)))
const PAGE = 8

const INTAKES = [
  ['Carrell, Catherine', 'Female', 62], ['Greene, Petra', 'Female', 75], ['Khan, Jennifer', 'Female', 47, true],
  ['Wagner, Scott', 'Male', 40, true], ['Reyes, Liza', 'Female', 36], ['Abad, Marites', 'Female', 52],
  ['Beltran, Oscar', 'Male', 63, true], ['Cabrera, Joy', 'Female', 28], ['Dimaculangan, Pedro', 'Male', 71, true],
  ['Espino, Camille', 'Female', 25], ['Fajardo, Luis', 'Male', 39], ['Galang, Susana', 'Female', 67, true],
  ['Hizon, Adrian', 'Male', 21], ['Ilagan, Monica', 'Female', 34, true], ['Javier, Rodel', 'Male', 56],
  ['Lacson, Hannah', 'Female', 18, true], ['Macaraeg, Tomas', 'Male', 74], ['Natividad, Elena', 'Female', 59],
  ['Ordoñez, Vincent', 'Male', 32, true], ['Panganiban, Aira', 'Female', 23], ['Quizon, Rolando', 'Male', 48, true],
  ['Rivera, Shiela', 'Female', 41], ['Sison, Gabriel', 'Male', 29], ['Tan, Michelle', 'Female', 37, true],
  ['Umali, Crispin', 'Male', 65], ['Valdez, Karen', 'Female', 44, true], ['Yap, Jonathan', 'Male', 35],
].map(([name, sex, age, done], i) => ({
  mrn: `IN-${String(i + 1).padStart(3, '0')}`, name, sex, age,
  status: 'Intake', stage: done ? 'Completed' : i % 4 === 0 ? 'Incomplete' : 'In Progress', more: 0, tags: [],
}))

const matchStatus = (p, f) => f === 'All' || (p.stage || p.status) === f

/* ==================== SMALL PIECES ==================== */
export function TagIcon({ label }) {
  if (label === 'Philhealth') return phIcon ? <img className="pl-tagicon" src={phIcon} alt="" /> : null
  if (label === 'PWD') return <FaWheelchair className="pl-tagicon" aria-hidden="true" />
  if (label === 'Senior') return <FaPersonCane className="pl-tagicon" aria-hidden="true" />
  if (label === 'Pregnant') return <FaPersonPregnant className="pl-tagicon" aria-hidden="true" />
  return null
}

function PulsoTag() {
  return (
    <span className="pl-tag pl-tag--pulso" title="Pulso ng Masa" aria-label="Pulso ng Masa survey answered">
      {pulsoIcon && <img className="pl-tagicon" src={pulsoIcon} alt="" />}
    </span>
  )
}

function Row({ patient, index, compact, onOpen }) {
  const female = patient.sex === 'Female'
  const [tag] = patient.tags
  const total = patient.tags.length + patient.more
  const extra = total - (tag ? 1 : 0)
  const label = patient.stage || patient.status
  const color = { Active: 'active', Inactive: 'inactive', Completed: 'emerald', 'In Progress': 'yellow', Incomplete: 'inactive' }[label]
  const mrn = <span className="pl-tag pl-tag--mrn">{patient.mrn}</span>
  const status = <span className={`pl-tag pl-tag--${color}`}>{label}</span>

  return (
    <li style={{ '--i': index % PAGE }}>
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
          {patient.pulso && <PulsoTag />}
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

/* ==================== SCREEN ==================== */
export default function PatientList() {
  const navigate = useNavigate()
  const route = useLocation()
  const timer = useRef(null)
  const sentinel = useRef(null)
  const scroller = useRef(null)
  const startY = useRef(null)
  const refreshTimer = useRef(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('patients')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [sheet, setSheet] = useState(false)
  const [view, setView] = useState('cards') // 'cards' | 'compact'
  const [visible, setVisible] = useState(PAGE)
  const [leaving, setLeaving] = useState(false)
  const leaveTimer = useRef(null)
  useEffect(() => () => clearTimeout(leaveTimer.current), [])
  const goHome = () => {
    if (leaving) return
    setLeaving(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 340
    leaveTimer.current = setTimeout(() => navigate(versionPath('/home'), { replace: true }), wait)
  }
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [ready, setReady] = useState(false)
  const [searchHidden, setSearchHidden] = useState(false)
  const [searching, setSearching] = useState(() => Boolean(route.state?.search))
  const searchFromHome = useRef(Boolean(route.state?.search))
  const [recent, setRecent] = useState([])
  const [toast, setToast] = useState(null)
  const [patients, setPatients] = useState(PATIENTS)
  const holding = pull >= 40

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1100)
    return () => { clearTimeout(t); clearTimeout(timer.current); clearTimeout(refreshTimer.current) }
  }, [])

  useEffect(() => {
    if (!holding) return undefined
    const t = setTimeout(() => setReady(true), 900)
    return () => clearTimeout(t)
  }, [holding])

  const say = (message) => {
    clearTimeout(timer.current)
    setToast({ message, id: Date.now() })
    timer.current = setTimeout(() => setToast(null), 3000)
  }

  const addPatient = (p) => {
    const next = Math.max(0, ...patients.map((x) => Number(x.mrn.replace(/\D/g, '')) || 0)) + 1
    const saved = { ...p, mrn: `MR-${String(next).padStart(5, '0')}`, detail: true }
    setPatients((list) => [saved, ...list])
    setTab('patients'); setFilters(NO_FILTERS); setVisible(PAGE)
    say(`${p.name.split(',')[0]} added to patients`)
    return saved
  }

  const source = tab === 'intake' ? INTAKES : patients
  const base = useMemo(() => source.filter((p) => matchFilters(p, { ...filters, status: [] })), [source, filters])
  const results = source.filter((p) => matchFilters(p, filters))
  const shown = results.slice(0, visible)
  const hasMore = results.length > shown.length

  useEffect(() => {
    if (loading || refreshing || !hasMore || !sentinel.current) return undefined
    let timeout
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !timeout) timeout = setTimeout(() => setVisible((n) => n + PAGE), 900)
    }, { root: scroller.current })
    observer.observe(sentinel.current)
    return () => { observer.disconnect(); clearTimeout(timeout) }
  }, [loading, refreshing, hasMore, visible, tab, filters, view])

  const onTouchStart = (e) => {
    startY.current = !loading && !refreshing && scroller.current.scrollTop <= 0 ? e.touches[0].clientY : null
  }
  const onTouchMove = (e) => {
    if (startY.current === null) return
    const next = Math.min(80, Math.max(0, (e.touches[0].clientY - startY.current) / 2))
    setPull(next)
    if (ready && next < 40) setReady(false)
  }
  const onTouchEnd = () => {
    if (startY.current === null) return
    startY.current = null
    const go = ready
    setReady(false)
    setPull(0)
    if (!go) return
    setRefreshing(true)
    refreshTimer.current = setTimeout(() => { setVisible(PAGE); setRefreshing(false) }, 1200)
  }

  const open = (p) => {
    if (!p.detail) return say(`${p.name.split(',')[0]}: details not connected yet`)
    navigate(versionPath('/patients/details'), p.profile ? { state: { patient: p } } : undefined)
  }

  const changeTab = (value) => {
    setTab(value)
    setFilters({ ...NO_FILTERS, status: value === 'intake' ? ['In Progress'] : [] })
    setVisible(PAGE)
  }
  const searchIcon = <MagnifierIcon size={20} aria-hidden="true" />

  return (
    <div className={`v2-page${leaving ? ' is-leaving' : ''}`}>
    <div className="v2-page__scrim" aria-hidden="true" />
    <div className="v2-page__screen">
    <div className="pl-screen chw-v2">
      <header className="pl-topbar">
        <button className="pl-round" aria-label="Back to Home" onClick={goHome}><Icon name="back" size={18} className="pl-chev" /></button>
        <h1>Patients & Intake</h1>
        <button type="button" className={`pl-round pl-topsearch${searchHidden ? ' is-shown' : ''}`}
          aria-label="Search" onClick={() => setSearching(true)}>{searchIcon}</button>
      </header>

      <main className="pl-content" ref={scroller}
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}
        onScroll={(e) => setSearchHidden(e.currentTarget.scrollTop > 60)}>
        <div className={`pl-ptr${pull ? ' is-pulling' : ''}`} style={{ height: refreshing ? 56 : pull }} role="status">
          {(pull > 0 || refreshing) && <OrbLoader mode={refreshing ? 'loading' : holding ? 'hold' : 'idle'} />}
        </div>

        <div className="pl-tools">
          <div className="pl-searchrow">
            <label className="pl-search">
              {searchIcon}
              <input type="search" readOnly value="" placeholder={tab === 'intake' ? 'Search intake name or ID...' : 'Search patient, MRN, or tag...'}
                aria-label="Search" onClick={() => setSearching(true)} />
            </label>
            <button type="button" className={`pl-filterbtn${filters.sex.length || filters.tags.length ? ' has-filter' : ''}`} aria-label="Filter" aria-haspopup="dialog" onClick={() => setSheet(true)}>
              <HugeiconsIcon icon={FilterHorizontalIcon} size={22} aria-hidden="true" />
            </button>
          </div>

          <div className="pl-seg pl-tabs" role="tablist" aria-label="Records" data-active={tab === 'intake' ? 1 : 0}>
            <span className="pl-seg__thumb" aria-hidden="true" />
            {TABS.map((t) => (
              <button key={t.value} type="button" role="tab" aria-selected={tab === t.value}
                className={`pl-seg__btn${tab === t.value ? ' is-on' : ''}`} onClick={() => changeTab(t.value)}>{t.label}</button>
            ))}
          </div>

          <div className="pl-filters">
            <div className="pl-chips" role="group" aria-label="Status filter">
              {FILTERS[tab].map((f) => {
                const on = f === 'All' ? !filters.status.length : filters.status.includes(f)
                return (
                  <button key={f} type="button" aria-pressed={on} className={`pl-chip${on ? ' is-on' : ''}`}
                    onClick={() => { setFilters((v) => ({ ...v, status: f === 'All' ? [] : [f] })); setVisible(PAGE) }}>
                    {f}<span>{base.filter((p) => matchStatus(p, f)).length}</span>
                  </button>
                )
              })}
            </div>
            <button type="button" className="pl-switch" data-view={view}
              aria-label={view === 'cards' ? 'Switch to list view' : 'Switch to card view'}
              onClick={() => setView((v) => (v === 'cards' ? 'compact' : 'cards'))}>
              <span className="pl-switch__icon pl-switch__list"><HugeiconsIcon icon={LayoutListIcon} size={20} aria-hidden="true" /></span>
              <span className="pl-switch__icon pl-switch__grid"><Widget6Icon size={20} aria-hidden="true" /></span>
            </button>
          </div>
        </div>

        {loading ? (
          <ul className="pl-list" aria-busy="true">{[0, 1, 2, 3, 4].map((i) => <ListRowSkeleton key={i} />)}</ul>
        ) : results.length ? (
          <>
            <ul key={`${tab}-${view}-${JSON.stringify(filters)}`} className={`pl-list${view === 'compact' ? ' pl-list--compact' : ''}`}>
              {shown.map((p, i) => <Row key={p.mrn} patient={p} index={i} compact={view === 'compact'} onOpen={open} />)}
            </ul>
            {hasMore && (
              <ul className="pl-list" ref={sentinel} aria-busy="true" aria-label="Loading more"><ListRowSkeleton /><ListRowSkeleton /></ul>
            )}
          </>
        ) : (
          <p className="pl-empty">No records match this filter.</p>
        )}
      </main>

      <button className="pl-fab" aria-label="Add patient" onClick={() => navigate(versionPath('/patients/new'))}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
      <BottomNav active="Patients" onPress={(label) => {
        if (label === 'Home') return goHome()
        if (label === 'Households') return navigate(versionPath('/households'))
        if (label === 'Surveys') return navigate(versionPath('/surveys'))
        if (label !== 'Patients') say(`${label}: not connected yet`)
      }} />

      {searching && (
        <PatientSearch pool={[...patients, ...INTAKES]} initialScope={tab} recent={recent}
          onRecentChange={setRecent} onPick={open}
          onClose={(reason) => {
            setSearching(false)
            const backToHome = searchFromHome.current && reason === 'cancel'
            searchFromHome.current = false
            if (backToHome) goHome()
          }} />
      )}

      {sheet && (
        <FilterSheet groups={GROUPS[tab]} value={filters}
          countFor={(f) => source.filter((p) => matchFilters(p, f)).length}
          onClose={() => setSheet(false)}
          onApply={(f) => { setFilters(f); setVisible(PAGE); setSheet(false) }} />
      )}

      <Outlet context={{ addPatient }} />

      {toast && <Toast key={toast.id} message={toast.message} />}
    </div>
    </div>
    </div>
  )
}