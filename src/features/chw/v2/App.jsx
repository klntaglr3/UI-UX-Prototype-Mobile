import { Navigate, Outlet, Route, Routes, useMatch } from 'react-router-dom'
import AddPatient from './pages/AddPatient'
import Home from './pages/Home'
import PatientDetails from './pages/PatientDetails'
import PatientList from './pages/PatientList'
import ReferToProvider from './pages/ReferToProvider'

// Laging nasa ilalim ang Home; ang ibang page ay dumudulas sa ibabaw nito
function HomeShell() {
  const covered = useMatch('/v2/patients/*')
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
        </Route>
        <Route path="*" element={<Navigate to="/v2/home" replace />} />
      </Routes>
    </div>
  )
}