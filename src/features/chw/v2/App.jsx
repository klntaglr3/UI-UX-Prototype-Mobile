import { Navigate, Route, Routes } from 'react-router-dom'
import PatientDetailsPage from './pages/PatientDetailsPage'
import PatientListPage from './pages/PatientListPage'
import AddPatientPage from './pages/AddPatientPage'
import ReferToProvider from './features/ReferToProvider'

export default function Version2App() {
  return (
    <Routes>
      <Route index element={<Navigate to="/v2/patients" replace />} />
      <Route path="patients" element={<PatientListPage />}>
        <Route path="new" element={<AddPatientPage />} />
        <Route path="refer" element={<ReferToProvider />} />
        <Route path="details" element={<PatientDetailsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/v2/patients" replace />} />
    </Routes>
  )
}
