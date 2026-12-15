import { Navigate, Outlet, Route, Routes, useMatch } from 'react-router-dom'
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
import { versionPath } from '@/registry'

// Laging nasa ilalim ang Home; ang ibang page ay dumudulas sa ibabaw nito
function HomeShell() {
  const coveredPatients = useMatch(versionPath('/patients/*'))
  const coveredHouseholds = useMatch(versionPath('/households/*'))
  const coveredSurveys = useMatch(versionPath('/surveys'))
  const coveredAnalytics = useMatch(versionPath('/analytics'))
  const covered = coveredPatients || coveredHouseholds || coveredSurveys || coveredAnalytics
  return (
    <div className="v2-stack">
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