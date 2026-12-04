import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import PatientDetailsPage from './pages/PatientDetailsPage'
import PatientListPage from './pages/PatientListPage'
import AddPatientPage from './pages/AddPatientPage'
import ReferToProvider from './features/ReferToProvider'
import './responsive.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/patients" replace />} />
        <Route path="/patients" element={<PatientListPage />}>
          <Route path="new" element={<AddPatientPage />} />
          <Route path="refer" element={<ReferToProvider />} />
          <Route path="details" element={<PatientDetailsPage />} />
        </Route>
        <Route path="/patient-details" element={<Navigate to="/patients/details" replace />} />
        <Route path="*" element={<Navigate to="/patients" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
