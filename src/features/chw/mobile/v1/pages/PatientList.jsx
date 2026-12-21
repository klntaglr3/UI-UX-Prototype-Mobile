import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import photo from '@/features/chw/_shared/assets/patient-photo.jpg'
import { FaWheelchair, FaPersonCane, FaPersonPregnant } from 'react-icons/fa6'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import BottomNav from '@/features/chw/mobile/v1/components/BottomNav/BottomNav'
import SyncBanner from '@/features/chw/mobile/v1/components/SyncBanner/SyncBanner'
import { versionPath } from '@/registry'
import OrbLoader from '@/features/chw/_shared/components/OrbLoader/OrbLoader'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutListIcon } from '@hugeicons/core-free-icons'
import { Widget6Icon } from '@solar-icons/react/linear/widget-6'
import { MinimalisticMagnifierIcon } from '@solar-icons/react/linear/minimalistic-magnifier'
import '@flaticon/flaticon-uicons/css/regular/straight.css'
import './PatientList.css'

function Toast({ message }) {
  return <div className="pl-toast" role="status">{message}</div>
}

function Avatar({ patient }) {
  return patient.photo
    ? <img className="pl-avatar" src={patient.photo} alt="" />
    : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>
}

export function ListRowSkeleton({ compact }) {
  if (compact) {
    return (
      <li className="pl-skel pl-skel--row" aria-hidden="true">
        <i className="sk pl-skel__avatar" />
        <div className="pl-skel__lines">
          <i className="sk" style={{ width: '60%', height: 16 }} />
          <div className="pl-skel__pills"><i className="sk" style={{ width: 64, height: 22 }} /><i className="sk" style={{ width: 54, height: 22 }} /></div>
        </div>
      </li>
    )
  }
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

// Ilagay ang PhilHealth icon sa features/chw/_shared/assets/ph.svg (pareho sa Patient Details)
const phIcon = Object.values(import.meta.glob('@/features/chw/_shared/assets/ph.svg', { eager: true, query: '?url', import: 'default' }))[0]
const searchArt = Object.values(import.meta.glob('@/features/chw/mobile/v1/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]
// Pulso ng Masa icon (same as Home widget)
const pulsoIcon = Object.values(import.meta.glob('@/features/chw/_shared/assets/surveys.svg', { eager: true, query: '?url', import: 'default' }))[0]

/* ==================== DATA ==================== */
// Si Dizon lang ang may totoong detail screen. Mock data ang iba (galing sa Figma).
export const PATIENTS = [
  { mrn: 'MR-00128', name: 'Dangca, Gehlee', sex: 'Female', age: 43, status: 'Active', photo, detail: true, more: 0, pulso: true,
    tags: [{ label: 'Philhealth', color: 'lime' }, { label: 'Admitted', color: 'emerald' }, { label: 'Dengue', color: 'yellow' }, { label: 'Braces', color: 'purple' }, { label: "Jam's Patient", color: 'red' }] },
  { mrn: 'MR-00443', name: 'Santos, Maria', sex: 'Female', age: 21, status: 'Active', more: 0, pulso: true, tags: [{ label: 'Philhealth', color: 'lime' }] },
  { mrn: 'MR-00532', name: 'Villanueva-Dela Cruz y Fernandez, Maria Anastasia', sex: 'Female', age: 63, status: 'Active', more: 4, pulso: true, tags: [{ label: 'Senior', color: 'slate' }] },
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
  { mrn: `MR-${String(600 + i).padStart(5, '0')}`, name, sex, age, status, more, pulso: i % 3 === 1, tags: [TAG[tag]] }
)))
const STATUS_OPTS = ['All', 'Active', 'Inactive']
const PAGE = 10

/* ==================== SMALL PIECES ==================== */
function TagIcon({ label }) {
  if (label === 'Philhealth') return phIcon ? <img className="pl-tagicon" src={phIcon} alt="" /> : null
  if (label === 'PWD') return <FaWheelchair className="pl-tagicon" aria-hidden="true" />
  if (label === 'Senior') return <FaPersonCane className="pl-tagicon" aria-hidden="true" />
  if (label === 'Pregnant') return <FaPersonPregnant className="pl-tagicon" aria-hidden="true" />
  return null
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

function PulsoTag() {
  return (
    <span className="pl-tag pl-tag--pulso" title="Pulso ng Masa" aria-label="Pulso ng Masa survey answered">
      {pulsoIcon && <img className="pl-tagicon" src={pulsoIcon} alt="" />}
    </span>
  )
}

export function Row({ patient, index, compact, onOpen, selectable, selected }) {
  const total = patient.tags.length + patient.more
  const shown = patient.tags.slice(0, 1)
  const extra = total - shown.length
  const mrn = <span className="pl-tag pl-tag--mrn">{patient.mrn}</span>
  const status = <span className={`pl-tag pl-tag--${patient.status.toLowerCase()}`}>{patient.status}</span>

  return (
    <li style={{ '--i': index % 10 }}>  
      <button type="button" className={`pl-row${selectable ? ' is-pickable' : ''}${selected ? ' is-on' : ''}`} aria-pressed={selectable ? selected : undefined} onClick={() => onOpen(patient)}>
        <span className="pl-row__top">
          <Avatar patient={patient} />
          <span className="pl-row__id">
            <span className="pl-row__name">
              <strong>{patient.name}</strong>
              {selectable ? (
<span className="pl-check" aria-hidden="true">
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
  </svg>
</span>
              ) : patient.pulso && <PulsoTag />}
            </span>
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
          {compact && !selectable && <Icon name="right" size={16} className="pl-row__chev" />}
        </span>
      </button>
    </li>
  )
}

/* ==================== SCREEN ==================== */
export default function PatientList({ onBack }) {
  const navigate = useNavigate()
  const timer = useRef(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [view, setView] = useState('cards') // 'cards' | 'compact'
  const chipEls = useRef({})
  const morphTimer = useRef(null)
  const [blob, setBlob] = useState(null)
  const [morphing, setMorphing] = useState(false)

  useLayoutEffect(() => {
    const el = chipEls.current[filter]
    if (!el) return
    setBlob((prev) => {
      if (prev) {
        setMorphing(true)
        clearTimeout(morphTimer.current)
        morphTimer.current = setTimeout(() => setMorphing(false), 520)
      }
      return { x: el.offsetLeft, w: el.offsetWidth }
    })
  }, [filter])
  useEffect(() => () => clearTimeout(morphTimer.current), [])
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
const searchInput = useRef(null)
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
    setQuery(''); setFilter('All'); setVisible(PAGE)
    say(`${p.name.split(',')[0]} added to patients`)
    return saved
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return patients
      .filter((p) => filter === 'All' || p.status === filter)
      .filter((p) =>
        (!q || p.name.toLowerCase().includes(q) || p.mrn.toLowerCase().includes(q) || p.tags.some((t) => t.label.toLowerCase().includes(q))))
  }, [patients, query, filter])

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
  }, [loading, refreshing, hasMore, visible, filter, view])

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

  const focusSearch = () => {
    scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })
    searchInput.current?.focus({ preventScroll: true })
  }

  const open = (p) => {
    if (!p.detail) return say(`${p.name.split(',')[0]}: details not connected yet`)
    navigate(versionPath('/patients/details'), p.profile ? { state: { patient: p } } : undefined)
  }

  return (
    <div className="pl-screen">
      <header className="pl-topbar">
        <button className="pl-round" aria-label="Back" onClick={goBack}><Icon name="back" size={18} className="pl-chev" /></button>
        <h1>Patients</h1>
        <button type="button" className={`pl-round pl-topsearch${searchHidden ? ' is-shown' : ''}`}
  aria-label="Search patients" onClick={focusSearch}>
  <MinimalisticMagnifierIcon size={20} aria-hidden="true" />
</button>
      </header>

      <SyncBanner />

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
            <MinimalisticMagnifierIcon size={20} aria-hidden="true" />
            <input ref={searchInput} type="search" value={query}
              placeholder="Search patient, MRN, or tag..."
              aria-label="Search patients"
              onChange={(e) => { setQuery(e.target.value); setVisible(PAGE) }} />
          </label>
          <button type="button" className="pl-switch" data-view={view}
            aria-label={view === 'cards' ? 'Switch to list view' : 'Switch to card view'}
            onClick={() => setView((v) => (v === 'cards' ? 'compact' : 'cards'))}>
            <span className="pl-switch__icon pl-switch__list"><HugeiconsIcon icon={LayoutListIcon} size={22} aria-hidden="true" /></span>
            <span className="pl-switch__icon pl-switch__grid"><Widget6Icon size={22} aria-hidden="true" /></span>
          </button>
          </div>

          <div className="pl-filters">
            <div className="pl-chips" role="group" aria-label="Status filter">
              {blob && (
                <span className={`pl-chips__blob${morphing ? ' is-morphing' : ''}`} aria-hidden="true"
                  style={{ transform: `translateX(${blob.x}px)`, width: blob.w }} />
              )}
              {STATUS_OPTS.map((f) => {
                const on = filter === f
                const count = patients.filter((p) => f === 'All' || p.status === f).length
                return (
                  <button key={f} type="button" ref={(el) => { chipEls.current[f] = el }} aria-pressed={on}
                    className={`pl-chip${on ? ' is-on' : ''}`}
                    onClick={() => { setFilter(f); setVisible(PAGE) }}>
                    {f}<span>{count}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {loading ? (
          <div aria-busy="true">
            
            <ul className={`pl-list${view === 'compact' ? ' pl-list--compact' : ''}`}>{[0, 1, 2, 3, 4].map((i) => <ListRowSkeleton key={i} compact={view === 'compact'} />)}</ul>
          </div>
        ) : results.length ? (
          <>
            <ul key={`${filter}-${view}`} className={`pl-list${view === 'compact' ? ' pl-list--compact' : ''}`}>
              {shown.map((p, i) => <Row key={p.mrn} patient={p} index={i} compact={view === 'compact'} onOpen={open} />)}
            </ul>
            {hasMore && (
              <ul className={`pl-list${view === 'compact' ? ' pl-list--compact pl-list--more' : ''}`} ref={sentinel} aria-busy="true" aria-label="Loading more">
                <ListRowSkeleton compact={view === 'compact'} /><ListRowSkeleton compact={view === 'compact'} />
              </ul>
            )}
          </>
        ) : (
          <div className="pl-empty" role="status">
            {searchArt && <img className="pl-empty__art" src={searchArt} alt="" />}
            <h2>{query.trim() ? `No results for “${query.trim()}”` : `No ${filter.toLowerCase()} patients`}</h2>
            <p>{query.trim() ? 'Check the spelling or try a different name, ID, or tag.' : 'Patients with this status will show up here.'}</p>
          </div>
        )}
      </main>

      <button className="pl-fab" aria-label="Add patient" onClick={() => navigate(versionPath('/patients/new'))}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
      <BottomNav active="Patients" onPress={(label) => label === 'Home' && onBack ? onBack() : label === 'Patients' ? null : say(`${label}: not connected yet`)} />


      <Outlet context={{ addPatient }} />

      {toast && <Toast key={toast.id} message={toast.message} />}
    </div>
  )
}