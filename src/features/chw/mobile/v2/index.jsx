import { Navigate, Outlet, Route, Routes, useMatch } from 'react-router-dom'
import AddPatient from './pages/AddPatient'
import Home from './pages/Home'
import HouseholdCreate from './pages/HouseholdCreate'
import HouseholdDetails from './pages/HouseholdDetails'
import HouseholdList from './pages/HouseholdList'
import PatientDetails from './pages/PatientDetails'
import PatientList from './pages/PatientList'
import ReferToProvider from './pages/ReferToProvider'

// Laging nasa ilalim ang Home; ang ibang page ay dumudulas sa ibabaw nito
function HomeShell() {
  const coveredPatients = useMatch('/v2/patients/*')
  const coveredHouseholds = useMatch('/v2/households/*')
  const covered = coveredPatients || coveredHouseholds
  return (
    <div className="v2-stack">
      <div className="v2-base" {...(covered && { inert: '', 'aria-hidden': true })}>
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
        <Route index element={<Navigate to="/v2/home" replace />} />
        <Route element={<HomeShell />}>
          <Route path="home" element={null} />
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
        <Route path="*" element={<Navigate to="/v2/home" replace />} />
      </Routes>
    </div>
  )
}