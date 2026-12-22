import { useEffect, useRef, useState } from 'react'
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline'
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
function AddedForm({ name, onRemove, onOpen }) {
  const [open, setOpen] = useState(true)
  const card = useRef(null)

  // bring a newly added form into view
  useEffect(() => { card.current.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [])

  return (
    <div className="af-card" ref={card} id={name}>
      <div className="af-head">
        <h3>
          <button type="button" className="af-toggle" onClick={() => setOpen(!open)}>{name}</button>
        </h3>
        <button type="button" className="af-btn af-arrow" aria-label={`${open ? 'Collapse' : 'Expand'} ${name}`} aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDownIcon aria-hidden="true" /></button>
        <button type="button" className="af-btn" aria-label={`Remove ${name}`} title="Remove" onClick={onRemove}><XMarkIcon aria-hidden="true" /></button>
      </div>
      <input type="hidden" name="forms" value={name} />
      {/* hidden, not removed, so answers stay */}
      <div className={`af-wrap ${open ? 'is-open' : ''}`}>
        <div className="af-clip">
          <div className="af-body">
            {name === HEADSSS ? <HeadsssForm /> : name === DIAGNOSIS ? <DiagnosisForm /> : name === OPTOMETRY ? <OptometryForm /> : name === BLOODPRESSURE ? <BloodPressureForm /> : name === CANCER ? <CancerScreeningForm /> : name === REFERRAL ? <ReferralForm /> : name === DIAGNOSTIC ? <DiagnosticForm /> : name === PLAN ? <PlanForm onOpen={onOpen} /> : name === PEDIATRIC ? <PediatricForm /> : name === ADOLESCENT ? <AdolescentForm onOpen={onOpen} /> : <p className="nm-hint">No fields yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
export default function AdditionalForms() {
  const [picked, setPicked] = useState([])
  const [toast, setToast] = useState(null)
  const [stuck, setStuck] = useState(false)
  const mark = useRef(null)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) =>
      setStuck(!e.isIntersecting && e.boundingClientRect.top < window.innerHeight / 2))
    io.observe(mark.current)
    return () => io.disconnect()
  }, [])
  const add = (form) => {
    setPicked((list) => [...list, form])
    setToast({ form, id: Date.now() })
  }
  const drop = (form) => {
    setPicked((list) => list.filter((x) => x !== form))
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
      </div>
      {picked.map((f) => <AddedForm key={f} name={f} onRemove={() => remove(f)}
        onOpen={(form) => (picked.includes(form) ? document.getElementById(form)?.scrollIntoView({ behavior: 'smooth' }) : add(form))} />)}
      {toast && <FormToast key={toast.id} message={`${toast.form} added`} onUndo={() => drop(toast.form)} onClose={() => setToast(null)} />}
    </>
  )
}