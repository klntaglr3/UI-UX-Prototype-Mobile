import { useState } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'
import { PlusIcon } from '@heroicons/react/20/solid'
import Dropdown from '../components/Dropdown'
import { Condition } from '../components/NoteFields'
import './DiagnosisForm.css'

// Galing sa screenshot. Palitan ng totoong ICD-10 list.
const ICD = {
  'C22.3': 'HEPATOBLASTOMA',
  'C22.0': 'LIVER CELL CARCINOMA; HEPATOCELLULAR CARCINOMA HEPATOMA',
}
const TESTS = ['Mammogram', 'Breast Ultrasound', 'Low Dose Chest CT Scan', 'Colonoscopy', 'Alpha Fetoprotein', 'Liver Ultrasound']

function Row({ name, onRemove }) {
  const [code, setCode] = useState('')
  return (
    <div className="dx-row">
      <div className="nm-field">
        <span>ICD-10 Code</span>
        <Dropdown searchable label="ICD-10 Code" name={`${name} code`} value={code} options={Object.keys(ICD)} onChange={setCode} />
      </div>
      <label className="nm-field">
        <span>Description</span>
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
    <>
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
    </>
  )
}   