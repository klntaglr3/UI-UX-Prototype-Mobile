import { Navigate, Route, Routes } from 'react-router-dom'
import AddPatient from './pages/AddPatient'
import PatientDetails from './pages/PatientDetails'
import PatientList from './pages/PatientList'
import Home from './pages/Home'
import PatientsLayer from './pages/PatientsLayer'
import ReferToProvider from './pages/ReferToProvider'

export default function Version1App() {
  return (
    <div className="chw-v1">
      <Routes>
        <Route index element={<Navigate to="/v1/patients" replace />} />
        <Route path="home" element={<Home />} />
<Route path="patients" element={<PatientsLayer />}>
          <Route path="new" element={<AddPatient />} />
          <Route path="refer" element={<ReferToProvider />} />
          <Route path="details" element={<PatientDetails />} />
        </Route>
        <Route path="*" element={<Navigate to="/v1/patients" replace />} />
      </Routes>
    </div>
  )
}
