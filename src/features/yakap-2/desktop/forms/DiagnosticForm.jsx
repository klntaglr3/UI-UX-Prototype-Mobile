import { useState } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'
import { PlusIcon } from '@heroicons/react/20/solid'
import Dropdown from '../components/Dropdown'
import { Radios } from '../components/NoteFields'
import './OptometryForm.css'
import './DiagnosticForm.css'

// Galing sa screenshots. Palitan ng totoong listahan.
const LAB = ['Hematology: HEMOGLOBIN', 'Hematology: HEMATOCRIT', 'Hematology: DIFFERENTIAL COUNT']
const IMAGING = ['EMG-NCV: Initial 2 Segments', 'Skeletal X-Ray']

function Row({ name, options, onRemove }) {
  const [type, setType] = useState('')
  return (
    <div className="dg-row">
      <div className="nm-field">
        <span>Type of Service</span>
        <Dropdown label="Type of Service" name={`${name} type`} value={type} options={options} onChange={setType} />
      </div>
      <Radios label="Doctor Recommendation" name={`${name} recommendation`} options={['Yes', 'No']} stacked />
      <Radios label="Client Refused" name={`${name} refused`} options={['Yes', 'No']} stacked />
      {onRemove ? <button type="button" className="or-del" aria-label="Remove service" onClick={onRemove}><TrashIcon /></button> : <span />}
    </div>
  )
}

function Service({ title, addLabel, options }) {
  const [others, setOthers] = useState([])
  return (
    <div className="nm-group">
      <h3>{title} Service</h3>
      <Row name={`${title} primary`} options={options} />
      {others.length > 0 && <h3>Other {title} Service</h3>}
      {others.map((id) => (
        <Row key={id} name={`${title} other-${id}`} options={options} onRemove={() => setOthers(others.filter((x) => x !== id))} />
      ))}
      <button type="button" className="nm-btn or-add" onClick={() => setOthers([...others, Date.now()])}><PlusIcon />{addLabel}</button>
    </div>
  )
}

export default function DiagnosticForm() {
  return (
    <div className="or">
      <Service title="Laboratory" addLabel="Add Other Lab Services" options={LAB} />
      <Service title="Imaging" addLabel="Add Other Imaging Services" options={IMAGING} />
    </div>
  )
}