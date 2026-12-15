import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import { MapIcon } from '@solar-icons/react/bold/map'
import { LayoutListIcon } from '@solar-icons/react/bold/layout-list'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { versionPath } from '@/registry'
import { HOUSEHOLDS, Row } from '@/features/chw/mobile/v2/pages/Households/HouseholdList'
import HouseholdSearch from '@/features/chw/mobile/v2/pages/Households/HouseholdSearch'
import BusinessAnalyticsMap, { HomeGlyph } from './BusinessAnalyticsMap'
import CommunityInsights from './CommunityInsights'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import './BusinessAnalytics.css'

const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

/* mock: palitan ng totoong lat/lng galing backend (h.lng, h.lat). Iisang listahan ito sa My Households. */
const PLACE_GEO = {
  'Addition Hills, Mandaluyong City, NCR': [121.0335, 14.5857],
  'Poblacion, Makati City, NCR': [121.0305, 14.5648],
  'Fort Bonifacio, Taguig City, NCR': [121.0497, 14.5503],
  'Santisima, Malolos, Bulacan': [120.811, 14.843],
  'Bagong Silang, Caloocan City, NCR': [121.0457, 14.7578],
}
/* hiwa-hiwalay: bawat household sa parehong lugar ay may sariling pwesto (spiral, ~150 m ang pagitan) */
const seen = {}
const MAP_HOUSEHOLDS = HOUSEHOLDS.flatMap((h) => {
  const base = h.lng && h.lat ? [h.lng, h.lat] : PLACE_GEO[h.place]
  if (!base) return []
  if (h.lng && h.lat) return [h]
  const k = (seen[h.place] = (seen[h.place] ?? -1) + 1)
  const angle = k * 2.399963
  const radius = 0.0016 * Math.sqrt(k + 0.7)
  return [{ ...h, lng: base[0] + Math.cos(angle) * radius, lat: base[1] + Math.sin(angle) * radius }]
})
const COMMUNITIES = Object.entries(PLACE_GEO)
  .map(([place, [lng, lat]]) => {
    const items = MAP_HOUSEHOLDS.filter((h) => h.place === place)
    const [name, ...rest] = place.split(', ')
    return { id: place, name, city: rest.join(', '), lng, lat, count: items.length, items }
  })
  .filter((c) => c.count)

const VIEWS = [['households', 'Household View'], ['communities', 'Community View']]

function CommunityRow({ c, index, onOpen }) {
  return (
    <li style={{ '--i': index }}>
      <button type="button" className="pl-row hl-row" onClick={() => onOpen(c)}>
        <span className="pl-row__top">
          <span className="pl-avatar pl-avatar--user hl-avatar" aria-hidden="true"><HomeGlyph /></span>
          <span className="pl-row__id">
            <strong>{c.name}</strong>
            <span className="pl-row__meta"><span className="pl-tag pl-tag--mrn">{c.count} {c.count === 1 ? 'household' : 'households'}</span></span>
          </span>
          <Icon name="right" size={16} className="pl-row__chev" />
        </span>
        <span className="hl-addr"><Icon name="pin" size={16} />{c.city}</span>
      </button>
    </li>
  )
}

export default function BusinessAnalytics() {
  const navigate = useNavigate()
  const { pathname, state: back } = useLocation()
  const [leaving, setLeaving] = useState(false)
  const [mode, setMode] = useState(back?.mode || 'map') // 'map' | 'list'
  const [view, setView] = useState(back?.view || 'households') // 'households' | 'communities'
  const [focus, setFocus] = useState(back?.mode === 'map' && back.id ? { kind: 'household', id: back.id, n: 0 } : null)
  const [searching, setSearching] = useState(false)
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

  return (
    <div className={`v2-page${leaving ? ' is-leaving' : ''}`}>
      <div className="v2-page__scrim" aria-hidden="true" />
      <div className="v2-page__screen">
        <div className="pl-screen chw-v2 ba">
          <header className="pl-topbar">
            <button type="button" className="pl-round" aria-label="Back to Home" onClick={goHome}>
              <Icon name="back" size={18} className="pl-chev" />
            </button>
            <h1>Community Intelligence</h1>
            <span className="pl-topbar__spacer" aria-hidden="true" />
          </header>

          <main className={`pl-content ba-body is-${mode}`}>
            <div className="ba-top">
              <label className="pl-search">
                <MagnifierIcon size={20} aria-hidden="true" />
                <input type="search" readOnly value="" placeholder="Search household name or ID..." aria-label="Search households"
                  onClick={() => setSearching(true)} />
              </label>
              <div className="ps-scope ba-scope">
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
            </div>

            <div className="ba-mapwrap" hidden={mode !== 'map'}>
              <BusinessAnalyticsMap households={MAP_HOUSEHOLDS} communities={COMMUNITIES} view={view} focus={focus}
                onOpen={openHousehold} onPickCommunity={openInsights} />
            </div>

            {mode === 'list' && (
              <div className="ba-list" key={view}>
                <ul className="pl-list">
                  {view === 'households'
                    ? MAP_HOUSEHOLDS.map((h, i) => <Row key={h.id} h={h} index={i} compact={false} onOpen={openHousehold} />)
                    : COMMUNITIES.map((c, i) => <CommunityRow key={c.id} c={c} index={i} onOpen={openInsights} />)}
                </ul>
              </div>
            )}
          </main>

          <button type="button" className="pl-fab ba-fab" data-mode={mode}
            aria-label={mode === 'map' ? 'Show list view' : 'Show map view'}
            onClick={() => setMode((m) => (m === 'map' ? 'list' : 'map'))}>
            <span className="ba-fab__icon ba-fab__icon--list"><LayoutListIcon size={26} aria-hidden="true" /></span>
            <span className="ba-fab__icon ba-fab__icon--map"><MapIcon size={26} aria-hidden="true" /></span>
          </button>

          {insight && (
            <CommunityInsights community={insight} onBack={() => setInsightId(null)} onOpen={openHousehold}
              onMap={(c) => { setInsightId(null); showCommunity(c) }} />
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