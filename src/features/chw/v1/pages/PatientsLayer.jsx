import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { versionPath } from '../../../../versionPath'
import Home from './Home'
import PatientList from './PatientList'
import './AddPatient.css'

export default function PatientsLayer() {
  const navigate = useNavigate()
  const timer = useRef(null)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => () => clearTimeout(timer.current), [])

  const close = () => {
    if (leaving) return
    setLeaving(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 340
    timer.current = setTimeout(() => navigate(versionPath('/home'), { replace: true }), wait)
  }

  return (
    <Home overlay={
      <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
        <div className="ap-scrim" aria-hidden="true" />
        <section className="ap-screen ap-screen--list">
          <PatientList onBack={close} />
        </section>
      </div>
    } />
  )
}