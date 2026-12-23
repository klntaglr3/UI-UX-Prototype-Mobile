import { useState } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'
import { PlusIcon } from '@heroicons/react/20/solid'
import Dropdown from '../components/Dropdown'
import { Condition, Text } from '../components/NoteFields'
import './OptometryForm.css'
import './DiagnosisForm.css'

// Galing sa screenshot. Palitan ng totoong ICD-10 list.
const ICD = {
  'C22.3': 'HEPATOBLASTOMA',
  'C22.0': 'LIVER CELL CARCINOMA; HEPATOCELLULAR CARCINOMA HEPATOMA',
}
const TESTS = ['Mammogram', 'Breast Ultrasound', 'Low Dose Chest CT Scan', 'Colonoscopy', 'Alpha Fetoprotein', 'Liver Ultrasound']
const FACILITIES = [
  ['From', 'Name of Referring Facility'],
  ['To', 'Name of Cancer Screening Facility'],
]

function Row({ name, onRemove }) {
  const [code, setCode] = useState('')
  return (
    <div className="dx-row">
      <div className="nm-field">
        <span>ICD-10 Code</span>
        <Dropdown searchable label="ICD-10 Code" name={`${name} code`} value={code} options={Object.keys(ICD)} onChange={setCode} />
      </div>
      <label className="nm-field">
        <span>Diagnosis/Assessment</span>
        <input name={`${name} description`} value={ICD[code] || ''} readOnly />
      </label>
      <label className="nm-field dx-full">
        <span>Indications</span>
        <textarea name={`${name} indications`} />
      </label>
      {onRemove && <button type="button" className="dx-del" aria-label="Remove diagnosis" onClick={onRemove}><TrashIcon /></button>}
    </div>
  )
}

export default function CancerScreeningForm() {
  const [others, setOthers] = useState([])
  return (
    <div className="or">
      <div className="nm-group">
        <h3>Request Details</h3>
        <div className="or-two">
          <Text label="Date of Request" name="cancer request date" type="date" />
        </div>
      </div>

      <div className="or-two">
        {FACILITIES.map(([title, label]) => (
          <div className="nm-group" key={title}>
            <h3>{title}</h3>
            <div><Text label={label} name={`cancer ${title} facility`} /></div>
            <div><Text label="PhilHealth Accreditation Number" name={`cancer ${title} accreditation`} /></div>
          </div>
        ))}
      </div>

      <div className="nm-group">
        <h3>Primary Diagnosis</h3>
        <Row name="cancer-primary" />
        {others.length > 0 && <h3>Other Diagnosis</h3>}
        {others.map((id) => <Row key={id} name={`cancer-other-${id}`} onRemove={() => setOthers(others.filter((x) => x !== id))} />)}
        <button type="button" className="nm-btn dx-add" onClick={() => setOthers([...others, Date.now()])}><PlusIcon />Add Other Diagnosis</button>
      </div>

      <div className="nm-group">
        <h3>Screening Test Requested</h3>
        <div className="nm-two dx-picks">
          {TESTS.map((test) => <Condition key={test} group="screening-test" label={test} />)}
        </div>
      </div>
    </div>
  )
}