import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Version1App from './v1/App'
import Version2App from './v2/App'
import './responsive.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/v1" replace />} />
        <Route path="/v1/*" element={<Version1App />} />
        <Route path="/v2/*" element={<Version2App />} />
        <Route path="*" element={<Navigate to="/v1" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
