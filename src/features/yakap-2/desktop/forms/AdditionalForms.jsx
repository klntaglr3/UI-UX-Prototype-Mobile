import { useEffect, useRef, useState } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import Dropdown from '../components/Dropdown'
import HeadsssForm from './HeadsssForm'
import DiagnosisForm from './DiagnosisForm'
import FormToast from '../components/FormToast'
import OptometryForm from './OptometryForm'
import CancerScreeningForm from './CancerScreeningForm'
import BloodPressureForm from './BloodPressureForm'
import ReferralForm from './ReferralForm'
import DiagnosticForm from './DiagnosticForm'
import PlanForm from './PlanForm' 
import PediatricForm from './PediatricForm'
import './AdditionalForms.css'
import AdolescentForm from './AdolescentForm'
const HEADSSS = 'HEEADSSS Assessment Form'
// Other names are placeholders
const DIAGNOSIS = 'Assessment/Diagnosis'
const OPTOMETRY = 'Optometry Referral Request Form'
const BLOODPRESSURE = 'Blood Pressure Monitoring Form'
const CANCER = 'Cancer Screening Test Request Form'
const REFERRAL = 'Referral Request Form'
const DIAGNOSTIC = 'Diagnostic Request Form'
const PLAN = 'Plan/Management'
const PEDIATRIC = 'Assessment Form for Pediatric Patients'
const ADOLESCENT = 'Assessment Form for Adolescent Patients'
const FORMS = [HEADSSS, DIAGNOSIS, OPTOMETRY, BLOODPRESSURE, CANCER, REFERRAL, DIAGNOSTIC, PLAN, PEDIATRIC, ADOLESCENT]
function AddedForm({ name, active, onOpen }) {
  return (
    // hidden, not removed, so answers stay
    <div className="af-card" role="tabpanel" aria-label={name} hidden={!active}>
      <input type="hidden" name="forms" value={name} />
      <div className="af-body">
        {name === HEADSSS ? <HeadsssForm /> : name === DIAGNOSIS ? <DiagnosisForm /> : name === OPTOMETRY ? <OptometryForm /> : name === BLOODPRESSURE ? <BloodPressureForm /> : name === CANCER ? <CancerScreeningForm /> : name === REFERRAL ? <ReferralForm /> : name === DIAGNOSTIC ? <DiagnosticForm /> : name === PLAN ? <PlanForm onOpen={onOpen} /> : name === PEDIATRIC ? <PediatricForm /> : name === ADOLESCENT ? <AdolescentForm onOpen={onOpen} /> : <p className="nm-hint">No fields yet.</p>}
      </div>
    </div>
  )
}

export default function AdditionalForms() {
  const [picked, setPicked] = useState([])
  const [toast, setToast] = useState(null)
  const [stuck, setStuck] = useState(false)
  const mark = useRef(null)
  const [active, setActive] = useState('')
  const tabs = useRef(null)

  // keep the active tab in view inside the scrollable strip
  useEffect(() => {
    const strip = tabs.current
    const tab = strip?.querySelector('.af-tab.is-active')
    if (tab) strip.scrollTo({ left: tab.offsetLeft - 16, behavior: 'smooth' })
  }, [active])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) =>
      setStuck(!e.isIntersecting && e.boundingClientRect.top < window.innerHeight / 2))
    io.observe(mark.current)
    return () => io.disconnect()
  }, [])
  const add = (form) => {
    setPicked((list) => [...list, form])
    setActive(form)
    setToast({ form, id: Date.now() })
  }
  const drop = (form) => {
    const rest = picked.filter((x) => x !== form)
    if (active === form) setActive(rest[Math.max(picked.indexOf(form) - 1, 0)] || '')
    setPicked(rest)
    setToast(null)
  }
  const remove = (form) => {
    if (window.confirm(`Remove ${form}? Its answers will be cleared.`)) drop(form)
  }

  return (
    <>
      <div ref={mark} style={{ height: 1, marginBottom: -1 }} />
      <div className={`af-search ${stuck ? 'is-stuck' : ''}`}>
        <Dropdown searchable label="Search forms" placeholder="Search forms..."
          options={FORMS.filter((f) => !picked.includes(f))} onChange={add} />
        {picked.length > 0 && (
          <div className="af-tabs" role="tablist" aria-label="Added forms" ref={tabs}>
            {picked.map((f) => (
              <span className={`af-tab ${f === active ? 'is-active' : ''}`} key={f}>
                <button type="button" role="tab" aria-selected={f === active} onClick={() => setActive(f)}>{f}</button>
                <button type="button" className="af-x" aria-label={`Remove ${f}`} title="Remove" onClick={() => remove(f)}><XMarkIcon aria-hidden="true" /></button>
              </span>
            ))}
          </div>
        )}
      </div>
      {picked.map((f) => <AddedForm key={f} name={f} active={f === active}
        onOpen={(form) => (picked.includes(form) ? setActive(form) : add(form))} />)}
      {toast && <FormToast key={toast.id} message={`${toast.form} added`} onUndo={() => drop(toast.form)} onClose={() => setToast(null)} />}
    </>
  )
}