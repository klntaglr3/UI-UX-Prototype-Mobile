import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Version1App from './v1/App'
import Version2App from './v2/App'
import './responsive.css'

function LegacyPatientsRedirect() {
  const { pathname, search, hash } = useLocation()
  const target = pathname.replace(/^\/patients(?=\/|$)/, '/v1/patients')
  return <Navigate to={`${target}${search}${hash}`} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/v1" replace />} />
        <Route path="/v1/*" element={<Version1App />} />
        <Route path="/v2/*" element={<Version2App />} />
        <Route path="/patients/*" element={<LegacyPatientsRedirect />} />
        <Route path="/patient-details" element={<Navigate to="/v1/patients/details" replace />} />
        <Route path="*" element={<Navigate to="/v1" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
