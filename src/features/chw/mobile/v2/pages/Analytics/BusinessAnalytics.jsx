import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import { MapIcon } from '@solar-icons/react/bold/map'
import { LayoutListIcon } from '@solar-icons/react/bold/layout-list'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { versionPath } from '@/registry'
import { HOUSEHOLDS } from '@/features/chw/mobile/v2/pages/Households/HouseholdList'
import { MEMBERS } from '@/features/chw/mobile/v2/pages/Households/HouseholdDetails'
import HouseholdSearch from '@/features/chw/mobile/v2/pages/Households/HouseholdSearch'
import BusinessAnalyticsMap from './BusinessAnalyticsMap'
import BusinessAnalyticsList, { LocationSheet } from './BusinessAnalyticsList'
import CommunityInsights from './CommunityInsights'
import BottomNav from '@/features/chw/mobile/v2/components/BottomNav/BottomNav'
import { USE_SEED_DATA, SEED_PLACE_GEO, makeSeedHouseholds } from './seedHouseholds'
import { PLACE_GEO, withGeo } from '../Households/householdGeo'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import './BusinessAnalytics.css'

const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

const GEO = USE_SEED_DATA ? { ...PLACE_GEO, ...SEED_PLACE_GEO } : PLACE_GEO
/* parehong roster ng Household Details, para pareho ang bilang ng tao sa mapa at sa Members tab */
const ROSTER = MEMBERS.filter((m) => !/^m(1[5-9]|2[0-5])$/.test(m.id))
const BASE_HOUSEHOLDS = HOUSEHOLDS.map((h) => (h.memberList ? h : { ...h, memberList: ROSTER }))
const ALL_HOUSEHOLDS = USE_SEED_DATA ? [...BASE_HOUSEHOLDS, ...makeSeedHouseholds(HOUSEHOLDS[0])] : BASE_HOUSEHOLDS
const MAP_HOUSEHOLDS = withGeo(ALL_HOUSEHOLDS, GEO)
const COMMUNITIES = Object.entries(GEO)
  .map(([place, [lng, lat]]) => {
    const items = MAP_HOUSEHOLDS.filter((h) => h.place === place)
    const [name, ...rest] = place.split(', ')
    return { id: place, name, city: rest.join(', '), lng, lat, count: items.length, items }
  })
  .filter((c) => c.count)

const VIEWS = [['households', 'Household'], ['communities', 'Community']]


export default function BusinessAnalytics() {
  const navigate = useNavigate()
  const { pathname, state: back } = useLocation()
  const [leaving, setLeaving] = useState(false)
  const [mode, setMode] = useState(back?.mode || 'list') // 'map' | 'list'. List muna ang default
  const [mapSeen, setMapSeen] = useState(back?.mode === 'map') // ginagawa lang ang mapa kapag unang binuksan
  useEffect(() => { if (mode === 'map') setMapSeen(true) }, [mode])
  const [view, setView] = useState(back?.view || 'households') // 'households' | 'communities'
  const [focus, setFocus] = useState(back?.mode === 'map' && back.id ? { kind: 'household', id: back.id, n: 0 } : null)
  const [searching, setSearching] = useState(false)
  const [places, setPlaces] = useState([]) // location filter (list view)
  const [filterOpen, setFilterOpen] = useState(false)
  const [searchHidden, setSearchHidden] = useState(false) // lumalabas ang search icon sa topbar kapag na-scroll ang list

  const [recent, setRecent] = useState([])
  const timer = useRef(null)
  const [insightId, setInsightId] = useState(back?.insight || null)
  const insight = COMMUNITIES.find((c) => c.id === insightId)
  const openInsights = (c) => setInsightId(c.id)

  useEffect(() => () => clearTimeout(timer.current), [])
  const goHome = () => {
    if (leaving) return
    setLeaving(true)
    timer.current = setTimeout(() => navigate(versionPath('/home'), { replace: true }), wait(340))
  }
  const navigateFromBottomNav = (label) => {
    if (label === 'Home') return goHome()
    const routes = { Households: '/households', Patients: '/patients', Surveys: '/surveys' }
    if (routes[label]) navigate(versionPath(routes[label]))
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !searching && (insightId ? setInsightId(null) : goHome())
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const openHousehold = (h) => navigate(versionPath('/households/details'), {
    state: { household: h, from: { path: pathname, state: { mode, view, id: h.id, insight: insightId } } },
  })
  const showHousehold = (h) => {
    setMode('map'); setView('households')
    setFocus({ kind: 'household', id: h.id, n: Date.now() })
  }
  const showCommunity = (c) => {
    setMode('map'); setView('households')
    setFocus({ kind: 'community', id: c.id, n: Date.now() })
  }

  const viewToggle = (
    <div className="ps-scope ba-scope ba-top__seg">
      <div className="pl-seg" role="tablist" aria-label="View" data-active={view === 'households' ? 0 : 1}>
        <span className="pl-seg__thumb" aria-hidden="true" />
        {VIEWS.map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={view === key}
            className={`pl-seg__btn${view === key ? ' is-on' : ''}`} onClick={() => setView(key)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div className={`v2-page${leaving ? ' is-leaving' : ''}`}>
      <div className="v2-page__scrim" aria-hidden="true" />
      <div className="v2-page__screen">
        <div className="pl-screen chw-v2 ba">
          <header className="pl-topbar">
            <button type="button" className="pl-round" aria-label="Back to Home" onClick={goHome}>
              <Icon name="back" size={18} className="pl-chev" />
            </button>
            <h1>Community Insights</h1>
            {mode === 'list' ? (
              <button type="button" className={`pl-round pl-topsearch${searchHidden ? ' is-shown' : ''}`} aria-label="Search" onClick={() => setSearching(true)}>
                <MagnifierIcon size={20} aria-hidden="true" />
              </button>
            ) : <span className="pl-topbar__spacer" aria-hidden="true" />}
          </header>

          <main className={`pl-content ba-body is-${mode}`}>
            {mode === 'map' && (
              <div className="ba-top">
                <div className="ba-top__bar">
                  <button type="button" className="ba-top__icon" aria-label="Search households" onClick={() => setSearching(true)}>
                    <MagnifierIcon size={18} aria-hidden="true" />
                  </button>
                  {viewToggle}
                </div>
              </div>
            )}

            {mapSeen && (
              <div className="ba-mapwrap" hidden={mode !== 'map'}>
                <BusinessAnalyticsMap households={MAP_HOUSEHOLDS} communities={COMMUNITIES} view={view} focus={focus}
                  onOpen={openHousehold} onPickCommunity={openInsights} />
              </div>
            )}

            {mode === 'list' && (
              <BusinessAnalyticsList households={MAP_HOUSEHOLDS} communities={COMMUNITIES} view={view} toggle={viewToggle}
                places={places} onFilter={() => setFilterOpen(true)} onSearch={() => setSearching(true)}
                onOpenHousehold={openHousehold} onOpenCommunity={openInsights} onScrolled={setSearchHidden} />
            )}
          </main>

          {mode === 'list' && (
            <BottomNav active="Home" onPress={navigateFromBottomNav} />
          )}

          <button type="button" className="pl-fab ba-fab" data-mode={mode}
            aria-label={mode === 'map' ? 'Show list view' : 'Show map view'}
            onClick={() => { setSearchHidden(false); setMode((m) => (m === 'map' ? 'list' : 'map')) }}>
            <span className="ba-fab__icon ba-fab__icon--list"><LayoutListIcon size={26} aria-hidden="true" /></span>
            <span className="ba-fab__icon ba-fab__icon--map"><MapIcon size={26} aria-hidden="true" /></span>
          </button>

          {insight && (
            <CommunityInsights community={insight} onBack={() => setInsightId(null)} onOpen={openHousehold}
              onMap={(c) => { setInsightId(null); showCommunity(c) }} />
          )}


          {filterOpen && (
            <LocationSheet allPlaces={COMMUNITIES.map((c) => c.id)} places={places}
              onToggle={(p) => setPlaces((l) => (l.includes(p) ? l.filter((x) => x !== p) : [...l, p]))}
              onClear={() => setPlaces([])} onClose={() => setFilterOpen(false)} />
          )}

          {searching && (
            <HouseholdSearch pool={MAP_HOUSEHOLDS} initialScope="All" recent={recent}
              onRecentChange={setRecent} onPick={showHousehold} onClose={() => setSearching(false)} />
          )}
        </div>
      </div>
    </div>
  )
}