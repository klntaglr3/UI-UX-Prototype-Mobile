import { Navigate, Outlet, Route, Routes, useLocation, useMatch, useNavigate } from 'react-router-dom'
import AddPatient from './pages/CHW/AddPatient'
import Home from './pages/Home'
import HouseholdCreate from './pages/Households/HouseholdCreate'
import HouseholdDetails from './pages/Households/HouseholdDetails'
import HouseholdList from './pages/Households/HouseholdList'
import PatientDetails from './pages/CHW/PatientDetails'
import PatientList from './pages/CHW/PatientList'
import ReferToProvider from './pages/CHW/ReferToProvider'
import Surveys from './pages/Surveys/Surveys'
import BusinessAnalytics from './pages/Analytics/BusinessAnalytics'
import BusinessAnalyticsMap2 from './pages/Analytics2/BusinessAnalyticsMap'
import { HOUSEHOLDS } from './pages/Households/HouseholdList'
import { MEMBERS } from './pages/Households/HouseholdDetails'
import { PLACE_GEO, withGeo } from './pages/Households/householdGeo'
import { USE_SEED_DATA, SEED_PLACE_GEO, makeSeedHouseholds } from './pages/Analytics/seedHouseholds'
import { versionPath } from '@/registry'

const GEO = USE_SEED_DATA ? { ...PLACE_GEO, ...SEED_PLACE_GEO } : PLACE_GEO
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
  .filter((community) => community.count)

function Analytics2Route() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const openHousehold = (household) => navigate(versionPath('/households/details'), {
    state: { household, from: { path: pathname, state: { mode: 'map', view: 'households', id: household.id } } },
  })

  return (
    <BusinessAnalyticsMap2
      households={MAP_HOUSEHOLDS}
      communities={COMMUNITIES}
      view="households"
      focus={null}
      onOpen={openHousehold}
      onPickCommunity={() => {}}
    />
  )
}

// Laging nasa ilalim ang Home; ang ibang page ay dumudulas sa ibabaw nito
function HomeShell() {
  const coveredPatients = useMatch(versionPath('/patients/*'))
  const coveredHouseholds = useMatch(versionPath('/households/*'))
  const coveredSurveys = useMatch(versionPath('/surveys'))
  const coveredAnalytics = useMatch(versionPath('/analytics'))
  const coveredAnalytics2 = useMatch(versionPath('/analytics-2'))
  const covered = coveredPatients || coveredHouseholds || coveredSurveys || coveredAnalytics || coveredAnalytics2
  return (
    <div className={`v2-stack${coveredAnalytics2 ? ' is-analytics2' : ''}`}>
      <div className="v2-base" inert={Boolean(covered)} aria-hidden={covered ? 'true' : undefined}>
        <Home />
      </div>
      <Outlet />
    </div>
  )
}

export default function Version2App() {
  return (
    <div className="chw-v2-root">
      <Routes>
        <Route index element={<Navigate to={versionPath('/home')} replace />} />
        <Route element={<HomeShell />}>
          <Route path="home" element={null} />
          <Route path="surveys" element={<Surveys />} />
          <Route path="analytics" element={<BusinessAnalytics />} />
          <Route path="analytics-2" element={<Analytics2Route />} />
          <Route path="patients" element={<PatientList />}>
            <Route path="new" element={<AddPatient />} />
            <Route path="refer" element={<ReferToProvider />} />
            <Route path="details" element={<PatientDetails />} />
          </Route>
          <Route path="households" element={<HouseholdList />}>
  <Route path="new" element={<HouseholdCreate />} />
  <Route path="details" element={<HouseholdDetails />} />
</Route>
        </Route>
        <Route path="*" element={<Navigate to={versionPath('/home')} replace />} />
      </Routes>
    </div>
  )
}