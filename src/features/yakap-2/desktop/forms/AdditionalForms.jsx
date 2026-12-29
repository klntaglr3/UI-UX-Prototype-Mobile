import { useEffect, useRef, useState } from 'react'
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { PlusIcon } from '@heroicons/react/20/solid'
import Dropdown from '../components/Dropdown'
import { useForSex } from '../components/NoteFields'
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
import searchArt from '../assets/search.svg'
import AdolescentForm from './AdolescentForm'
import DiagnosticResultsForm from './DiagnosticResultsForm'
import DentalForm from './DentalForm'
import SamForm from './SamForm'
import ObGyneForm from './ObGyneForm'
import EyeHealthForm from './EyeHealthForm'
import MedicationForm from './MedicationForm'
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
const DIAGRESULTS = 'Diagnostic Results Form'
const DENTAL = 'Dental Record Form'
const SAM = 'Severe Acute Malnutrition Form (Pediatric)'
const OBGYNE = 'OB-Gyne Form'
const EYE = 'Eye Health Record Form'
const MEDICATION = 'Medication Prescription Form'
const DENTALREF = 'Dental Referral Request Form'
const FORMS = [HEADSSS, DIAGNOSIS, OPTOMETRY, BLOODPRESSURE, CANCER, REFERRAL, DIAGNOSTIC, DIAGRESULTS, PLAN, PEDIATRIC, ADOLESCENT, DENTAL, SAM, OBGYNE, EYE, MEDICATION, DENTALREF]
const MAX_TABS = 4 // palitan kung gusto ng mas marami o kaunti

function AddedForm({ name, active, onOpen }) {
  return (
    // hidden, not removed, so answers stay
    <div className="af-card" role="tabpanel" aria-label={name} hidden={!active}>
      <input type="hidden" name="forms" value={name} />
      <h3 className="af-title">{name}</h3>
      <div className="af-body">
        {name === DENTALREF ? <OptometryForm dental /> : name === MEDICATION ? <MedicationForm /> : name === EYE ? <EyeHealthForm /> : name === OBGYNE ? <ObGyneForm /> : name === SAM ? <SamForm /> : name === DENTAL ? <DentalForm /> : name === DIAGRESULTS ? <DiagnosticResultsForm /> : name === HEADSSS ? <HeadsssForm /> : name === DIAGNOSIS ? <DiagnosisForm /> : name === OPTOMETRY ? <OptometryForm /> : name === BLOODPRESSURE ? <BloodPressureForm /> : name === CANCER ? <CancerScreeningForm /> : name === REFERRAL ? <ReferralForm /> : name === DIAGNOSTIC ? <DiagnosticForm /> : name === PLAN ? <PlanForm onOpen={onOpen} /> : name === PEDIATRIC ? <PediatricForm /> : name === ADOLESCENT ? <AdolescentForm onOpen={onOpen} /> : <p className="nm-hint">No fields yet.</p>}
      </div>
    </div>
  )
}

export default function AdditionalForms() {
  const { only } = useForSex()
  const [picked, setPicked] = useState([])
  const [toast, setToast] = useState(null)
  const [stuck, setStuck] = useState(false)
  const mark = useRef(null)
  const [active, setActive] = useState('')
  const [more, setMore] = useState(false)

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

  // ang piniling form mula sa dropdown ay lumilipat sa huling tab
  const shown = picked.slice(0, MAX_TABS)
  if (picked.indexOf(active) >= MAX_TABS) shown[MAX_TABS - 1] = active
  const rest = picked.filter((f) => !shown.includes(f))

  const tab = (f) => (
    <span className={`af-tab ${f === active ? 'is-active' : ''}`} key={f}>
      <button type="button" role="tab" aria-selected={f === active} title={f} onClick={() => { setActive(f); setMore(false) }}>{f}</button>
      <button type="button" className="af-x" aria-label={`Remove ${f}`} title="Remove" onClick={() => remove(f)}><XMarkIcon aria-hidden="true" /></button>
    </span>
  )

  return (
    <>
      <div ref={mark} style={{ height: 1, marginBottom: -1 }} />
      <div className={`af-search ${stuck ? 'is-stuck' : ''}`}>
        <Dropdown searchable label="Search forms" placeholder="Search forms..."
          options={only(FORMS).filter((f) => !picked.includes(f)).sort((a, b) => a.localeCompare(b))} onChange={add} />
        {picked.length > 0 && (
          <div className="af-tabs" role="tablist" aria-label="Added forms">
            {shown.map(tab)}
            {rest.length > 0 && (
              <div className="af-more"
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMore(false)}
                onKeyDown={(e) => { if (e.key === 'Escape' && more) { e.preventDefault(); setMore(false) } }}>
                <button type="button" className="af-more__btn" aria-expanded={more} onClick={(e) => { e.currentTarget.focus(); setMore(!more) }}>+{rest.length} more<ChevronDownIcon aria-hidden="true" /></button>
                {more && <div className="af-more__menu" onMouseDown={(e) => e.preventDefault()}>{rest.map(tab)}</div>}
              </div>
            )}
          </div>
        )}
      </div>
      {picked.length === 0 && (
        <div className="af-empty">
          <img src={searchArt} alt="" />
          <h3>Need an extra form?</h3>
          <p>Search for a form above, or quickly add one of these commonly used forms to get started.</p>
          <div className="af-quick">
            {[DIAGNOSIS, REFERRAL].map((f) => (
              <button type="button" className="nm-btn" key={f} onClick={() => add(f)}><PlusIcon aria-hidden="true" />{f}</button>
            ))}
          </div>
        </div>
      )}
      {picked.map((f) => <AddedForm key={f} name={f} active={f === active}
        onOpen={(form) => (picked.includes(form) ? setActive(form) : add(form))} />)}
      {toast && <FormToast key={toast.id} message={`${toast.form} added`} onUndo={() => drop(toast.form)} onClose={() => setToast(null)} />}
    </>
  )
}