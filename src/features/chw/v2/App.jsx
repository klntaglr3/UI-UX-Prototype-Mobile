import { Navigate, Route, Routes } from 'react-router-dom'
import AddPatient from './pages/AddPatient'
import PatientDetails from './pages/PatientDetails'
import PatientList from './pages/PatientList'
import ReferToProvider from './pages/ReferToProvider'

export default function Version2App() {
  return (
    <Routes>
      <Route index element={<Navigate to="/v2/patients" replace />} />
      <Route path="patients" element={<PatientList />}>
        <Route path="new" element={<AddPatient />} />
        <Route path="refer" element={<ReferToProvider />} />
        <Route path="details" element={<PatientDetails />} />
      </Route>
      <Route path="*" element={<Navigate to="/v2/patients" replace />} />
    </Routes>
  )
}
