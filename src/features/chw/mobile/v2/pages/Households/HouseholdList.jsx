import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import OrbLoader from '@/features/chw/_shared/components/OrbLoader/OrbLoader'
import { versionPath } from '@/registry'
import { Widget6Icon } from '@solar-icons/react/linear/widget-6'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutListIcon, FilterHorizontalIcon } from '@hugeicons/core-free-icons'
import HouseholdSearch from './HouseholdSearch'
import HouseholdFilter, { EMPTY_FILTER, matchesFilter } from './HouseholdFilter'
import { MapIcon } from '@solar-icons/react/bold/map'
import { LayoutListIcon as ListBoldIcon } from '@solar-icons/react/bold/layout-list'
import { withGeo } from './householdGeo'
import BottomNav from '@/features/chw/mobile/v2/components/BottomNav/BottomNav'
import '../CHW/PatientList.css'
import '../CHW/AddPatient.css'
import './HouseholdList.css'
const hhProfile = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/hhprofile.svg', { eager: true, query: '?url', import: 'default' }))[0]
const emptyArt = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]
/* mapa: lazy, hindi ito dina-download hangga't hindi binubuksan */
/* hinahanap ang file kahit anong folder, kaya walang hardcoded na path */
const loadMap = Object.values(import.meta.glob('@/features/chw/**/BusinessAnalyticsMap.jsx'))[0]
const BusinessAnalyticsMap = lazy(loadMap)
/* ==================== DATA (mock) ==================== */
const PLACES = [
  'Addition Hills, Mandaluyong City, NCR',
  'Poblacion, Makati City, NCR',
  'Fort Bonifacio, Taguig City, NCR',
  'Santisima, Malolos, Bulacan',
  'Bagong Silang, Caloocan City, NCR',
]
export const HOUSEHOLDS = Array.from({ length: 34 }, (_, i) => ({
  id: `HH-${String(27 + i).padStart(5, '0')}`,
  name: `${['Dela Cruz', 'Santos', 'Reyes', 'Garcia', 'Mendoza', 'Ramos', 'Aquino'][i % 7]} Household`,
  place: PLACES[i % PLACES.length],
  status: i % 6 === 5 ? 'Inactive' : 'Active',
  memberList: i === 0 ? undefined : [{
    id: `m-${i}-head`, name: `Head, Mock ${i}`, sex: 'Male', age: 40, mrn: `MR-9${String(i).padStart(4, '0')}`, status: 'Active',
    tags: [{ label: 'Household Head', color: 'teal' }], more: 0,
    log: [{ type: 'added', date: 'Mar 4, 2024', role: 'Household Head', by: 'CHW Reyes' }],
  }],
}))
const CHIPS = ['All', 'Active', 'Inactive']
export const PAGE = 8
const HOUSEHOLD_MAP_PADDING = { top: 100, bottom: 210, left: 100, right: 80 }


export function ListRowSkeleton() {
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

const searchIcon = <MagnifierIcon size={20} aria-hidden="true" />
const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
    <path d="M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z" />
  </svg>
)

export function Row({ h, index, compact, onOpen }) {
  const tone = h.status === 'Active' ? 'active' : 'inactive'
  const photo = h.photo || (h.id === HOUSEHOLDS[0].id ? hhProfile : null)
  return (
    <li style={{ '--i': index % PAGE }}>
      <button className={`pl-row hl-row${h.status === 'Inactive' ? ' is-inactive' : ''}`} onClick={() => onOpen(h)}>
        <span className="pl-row__top">
          <span className="pl-avatar pl-avatar--user hl-avatar" aria-hidden="true">
  {photo ? <img className="hl-avatar__img" src={photo} alt="" /> : <HomeGlyph />}
</span>
          <span className="pl-row__id">
            <strong>{h.name}</strong>
            <span className="pl-row__meta">
              <span className="pl-tag pl-tag--mrn">{h.id}</span>
              {compact && <span className={`pl-tag pl-tag--${tone}`}>{h.status}</span>}
            </span>
          </span>
          <Icon name="right" size={16} className="pl-row__chev" />
        </span>
        {!compact && (
          <span className="hl-addr"><Icon name="pin" size={16} />{h.place}</span>
        )}
      </button>
    </li>
  )
}

function ListEmpty({ filter, status, total, onClear, onChange, onShowAll }) {
  const place = [filter.street, filter.barangay, filter.city, filter.province, filter.region].filter(Boolean).join(', ')
  const otherStatus = total > 0 // may laman sa ibang status tab

  const [title, text] = otherStatus
    ? [`No ${status.toLowerCase()} households`, `${total} ${total === 1 ? 'household is' : 'households are'} under a different status.`]
    : place
      ? ['No households here', <>Nothing found in <b>{place}</b>.</>]
      : ['No households yet', 'Tap the + button to add your first household.']

  return (
    <div className="ps-empty hl-empty" role="status">
      {emptyArt && <img src={emptyArt} alt="" />}
      <strong>{title}</strong>
      <p>{text}</p>
      {otherStatus ? (
        <button type="button" className="hl-empty__btn" onClick={onShowAll}>Show all households</button>
      ) : place && (
        <div className="hl-empty__actions">
          <button type="button" className="hl-empty__btn" onClick={onChange}>Change filter</button>
          <button type="button" className="hl-empty__btn hl-empty__btn--text" onClick={onClear}>Clear filter</button>
        </div>
      )}
    </div>
  )
}
export default function HouseholdList() {
  const navigate = useNavigate()
  const sentinel = useRef(null)
  const scroller = useRef(null)
  const startY = useRef(null)
  const refreshTimer = useRef(null)
  const leaveTimer = useRef(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [filter, setFilter] = useState(EMPTY_FILTER)
  const [sheet, setSheet] = useState(false)
  const [view, setView] = useState('cards')
  const [visible, setVisible] = useState(PAGE)
  const [leaving, setLeaving] = useState(false)
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [ready, setReady] = useState(false)
  const [searchHidden, setSearchHidden] = useState(false)
  const [searching, setSearching] = useState(false)
  const [recent, setRecent] = useState([])
  const [households, setHouseholds] = useState(HOUSEHOLDS)
  const [mode, setMode] = useState('list') // 'list' | 'map'. List muna ang default
  const [mapSeen, setMapSeen] = useState(false)
  const [mapFitKey, setMapFitKey] = useState(0)
  const holding = pull >= 40

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1100)
    return () => { clearTimeout(t); clearTimeout(refreshTimer.current); clearTimeout(leaveTimer.current) }
  }, [])
  useEffect(() => {
    if (!holding) return undefined
    const t = setTimeout(() => setReady(true), 900)
    return () => clearTimeout(t)
  }, [holding])

  const openHousehold = (h) =>
    navigate(versionPath('/households/details'), { state: { household: { ...h, photo: h.photo || (h.id === HOUSEHOLDS[0].id ? hhProfile : null) } } })
  const addHousehold = (h) => {
    const next = Math.max(0, ...households.map((x) => Number(x.id.replace(/\D/g, '')) || 0)) + 1
    const saved = { ...h, id: `HH-${String(next).padStart(5, '0')}` }
    setHouseholds((list) => [saved, ...list])
    setStatus('All'); setQuery(''); setFilter(EMPTY_FILTER); setVisible(PAGE)
    return saved
  }
  const updateHousehold = (updated) => {
    setHouseholds((list) => list.map((household) => household.id === updated.id
      ? {
          ...household,
          ...updated,
          place: [updated.barangay, updated.city, updated.region].filter(Boolean).join(', ') || household.place,
        }
      : household))
  }
  const goHome = () => {
    if (leaving) return
    setLeaving(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 340
    leaveTimer.current = setTimeout(() => navigate(versionPath('/home'), { replace: true }), wait)
  }
  const navigateFromBottomNav = (label) => {
    if (label === 'Home') return goHome()
    const routes = { Patients: '/patients', Surveys: '/surveys' }
    if (routes[label]) navigate(versionPath(routes[label]))
  }
  const base = useMemo(() => {
    const q = query.trim().toLowerCase()
    return households.filter((h) =>
      (!q || h.name.toLowerCase().includes(q) || h.id.toLowerCase().includes(q) || h.place.toLowerCase().includes(q)) &&
      matchesFilter(h, filter))
  }, [households, query, filter])
  const results = useMemo(() => base.filter((h) => status === 'All' || h.status === status), [base, status])
  const shown = results.slice(0, visible)
  const hasMore = results.length > shown.length

  /* mapa: parehong filter ng list (search, status, location) */
  const geo = useMemo(() => withGeo(households), [households])
  const mapList = useMemo(() => {
    const ids = new Set(results.map((h) => h.id))
    return geo.filter((h) => ids.has(h.id))
  }, [geo, results])
  const mapCommunities = useMemo(() => {
    const grouped = new Map()
    mapList.forEach((h) => {
      let group = grouped.get(h.place)
      if (!group) {
        const [name, ...city] = h.place.split(', ')
        group = { id: h.place, name, city: city.join(', '), lng: 0, lat: 0, count: 0, items: [] }
        grouped.set(h.place, group)
      }
      group.lng += h.lng
      group.lat += h.lat
      group.count += 1
      group.items.push(h)
    })
    return [...grouped.values()].map((group) => ({
      ...group,
      lng: group.lng / group.count,
      lat: group.lat / group.count,
    }))
  }, [mapList])
  const switchMode = () => {
    setMapSeen(true)
    const nextMode = mode === 'list' ? 'map' : 'list'
    if (nextMode === 'map') setMapFitKey((key) => key + 1)
    setMode(nextMode)
  }

  useEffect(() => {
    if (loading || refreshing || !hasMore || !sentinel.current) return undefined
    let timeout
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !timeout) timeout = setTimeout(() => setVisible((n) => n + PAGE), 900)
    }, { root: scroller.current })
    observer.observe(sentinel.current)
    return () => { observer.disconnect(); clearTimeout(timeout) }
  }, [loading, refreshing, hasMore, visible, status, view, query, filter])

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

  return (
    <div className={`v2-page${leaving ? ' is-leaving' : ''}`}>
      <div className="v2-page__scrim" aria-hidden="true" />
      <div className="v2-page__screen">
        <div className="pl-screen chw-v2 hl-screen">
          <header className="pl-topbar">
            <button className="pl-round" aria-label="Back to Home" onClick={goHome}><Icon name="back" size={18} className="pl-chev" /></button>
            <h1>My Households</h1>
            <button type="button" className={`pl-round pl-topsearch${searchHidden && mode === 'list' ? ' is-shown' : ''}`} aria-label="Search"
              onClick={() => setSearching(true)}>{searchIcon}</button>
          </header>

          <main className={`pl-content${mode === 'map' ? ' hl-onmap' : ''}`} ref={scroller}
            onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}
            onScroll={(e) => setSearchHidden(e.currentTarget.scrollTop > 60)}>
            <div className={`pl-ptr${pull ? ' is-pulling' : ''}`} style={{ height: refreshing ? 56 : pull }} role="status">
              {(pull > 0 || refreshing) && <OrbLoader mode={refreshing ? 'loading' : holding ? 'hold' : 'idle'} />}
            </div>

            <div className="pl-tools">
              <div className="pl-searchrow">
                <label className="pl-search">
                  {searchIcon}
                  <input id="hl-search" type="search" readOnly value="" placeholder="Search household name or ID..." aria-label="Search households"
                    onClick={() => setSearching(true)} />
                </label>
                <button type="button" className={`pl-filterbtn${filter.region ? ' has-filter' : ''}`} aria-label="Filter" aria-haspopup="dialog" onClick={() => setSheet(true)}>
                  <HugeiconsIcon icon={FilterHorizontalIcon} size={22} aria-hidden="true" />
                </button>
              </div>

              <div className="pl-filters">
                <div className="pl-chips" role="group" aria-label="Status filter">
                  {CHIPS.map((c) => (
                    <button key={c} type="button" aria-pressed={status === c} className={`pl-chip${status === c ? ' is-on' : ''}`}
                      onClick={() => { setStatus(c); setVisible(PAGE) }}>
                      {c}<span>{base.filter((h) => c === 'All' || h.status === c).length}</span>
                    </button>
                  ))}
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
              <>
                <ul className="pl-list" aria-busy="true">{[0, 1, 2, 3, 4].map((i) => <ListRowSkeleton key={i} />)}</ul>
              </>
            ) : results.length ? (
              <>
                <ul key={`${view}-${status}-${Object.values(filter).join()}`} className={`pl-list${view === 'compact' ? ' pl-list--compact' : ''}`}>
                  {shown.map((h, i) => <Row key={h.id} h={h} index={i} compact={view === 'compact'} onOpen={openHousehold} />)}
                </ul>
                {hasMore && (
                  <ul className="pl-list" ref={sentinel} aria-busy="true" aria-label="Loading more"><ListRowSkeleton /><ListRowSkeleton /></ul>
                )}
              </>
            ) : (
              <ListEmpty filter={filter} status={status} total={base.length}
  onShowAll={() => { setStatus('All'); setVisible(PAGE) }}
  onChange={() => setSheet(true)}
  onClear={() => { setFilter(EMPTY_FILTER); setVisible(PAGE) }} />
            )}
          </main>

          {mapSeen && (
            <div className="hl-map" hidden={mode !== 'map'}>
              <Suspense fallback={<div className="hl-map__wait" role="status"><OrbLoader mode="loading" /></div>}>
                <BusinessAnalyticsMap households={mapList} communities={mapCommunities} view="households" focus={null}
                  mapPadding={HOUSEHOLD_MAP_PADDING} fitKey={mapFitKey}
                  onOpen={openHousehold} onPickCommunity={() => {}} />
              </Suspense>
            </div>
          )}

          <div className={`hl-fabs${mode === 'list' ? ' hl-fabs--nav' : ''}`}>
            <button type="button" className="hl-fab-mode" data-mode={mode}
              aria-label={mode === 'list' ? 'Show map view' : 'Show list view'} onClick={switchMode}>
              <span className="hl-fab-mode__icon hl-fab-mode__icon--list"><ListBoldIcon size={26} aria-hidden="true" /></span>
              <span className="hl-fab-mode__icon hl-fab-mode__icon--map"><MapIcon size={26} aria-hidden="true" /></span>
            </button>
            <button className="pl-fab" aria-label="Add household" onClick={() => navigate(versionPath('/households/new'))}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>
          {mode === 'list' && (
            <BottomNav active="Households" onPress={navigateFromBottomNav} />
          )}
          {searching && (
            <HouseholdSearch pool={households} initialScope={status} recent={recent}
              onRecentChange={setRecent}
              onPick={openHousehold}
              onClose={() => setSearching(false)} />
          )}

          {sheet && (
            <HouseholdFilter value={filter} onClose={() => setSheet(false)}
              onApply={(next) => { setFilter(next); setVisible(PAGE) }} />
          )}
<Outlet context={{ addHousehold, updateHousehold, households }} />
        </div>
      </div>
    </div>
  )
}