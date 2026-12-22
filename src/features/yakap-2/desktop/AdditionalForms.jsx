import { useEffect, useRef, useState } from 'react'
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Dropdown from './Dropdown'
import HeadsssForm from './HeadsssForm'
import DiagnosisForm from './DiagnosisForm'
import FormToast from './FormToast'
import OptometryForm from './OptometryForm'
import BloodPressureForm from './BloodPressureForm'
const HEADSSS = 'HEEADSSS Assessment Form'
// Other names are placeholders
const DIAGNOSIS = 'Assessment/Diagnosis'
const OPTOMETRY = 'Optometry Referral Request Form'
const BLOODPRESSURE = 'Blood Pressure Monitoring Form'  
const FORMS = [HEADSSS, DIAGNOSIS, OPTOMETRY, BLOODPRESSURE, 'Consent Form', 'Fall Risk Assessment', 'Pain Assessment']
function AddedForm({ name, onRemove }) {
  const [open, setOpen] = useState(true)
  const card = useRef(null)

  // bring a newly added form into view
  useEffect(() => { card.current.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [])

  return (
    <div className="af-card" ref={card}>
      <div className="af-head">
        <h3>
          <button type="button" className="af-toggle" onClick={() => setOpen(!open)}>{name}</button>
        </h3>
        <button type="button" className="af-btn af-arrow" aria-label={`${open ? 'Collapse' : 'Expand'} ${name}`} aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDownIcon aria-hidden="true" /></button>
        <button type="button" className="af-btn" aria-label={`Remove ${name}`} title="Remove" onClick={onRemove}><XMarkIcon aria-hidden="true" /></button>
      </div>
      <input type="hidden" name="forms" value={name} />
      {/* hidden, not removed, so answers stay */}
      <div className="af-body" hidden={!open}>
        {name === HEADSSS ? <HeadsssForm /> : name === DIAGNOSIS ? <DiagnosisForm /> : name === OPTOMETRY ? <OptometryForm /> : name === BLOODPRESSURE ? <BloodPressureForm /> : <p className="nm-hint">No fields yet.</p>}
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
      {picked.map((f) => <AddedForm key={f} name={f} onRemove={() => remove(f)} />)}
      {toast && <FormToast key={toast.id} message={`${toast.form} added`} onUndo={() => drop(toast.form)} onClose={() => setToast(null)} />}
    </>
  )
}