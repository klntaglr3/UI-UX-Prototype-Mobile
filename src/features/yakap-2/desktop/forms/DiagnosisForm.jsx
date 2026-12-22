import { useState } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'
import { PlusIcon } from '@heroicons/react/20/solid'
import Dropdown from '../components/Dropdown'
import { Condition } from '../components/NoteFields'
import './DiagnosisForm.css'

// Galing sa screenshot. Palitan ng totoong ICD-10 list.
const ICD = {
  'J02.9': 'ACUTE PHARYNGITIS, UNSPECIFIED',
  'J03.90': 'ACUTE TONSILLITIS, UNSPECIFIED',
}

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
      {onRemove && <button type="button" className="dx-del" aria-label="Remove diagnosis" onClick={onRemove}><TrashIcon /></button>}
    </div>
  )
}

export default function DiagnosisForm() {
  const [others, setOthers] = useState([])
  return (
    <>
      <div className="nm-group">
        <h3>Primary Diagnosis</h3>
        <Row name="primary" />
        {others.length > 0 && <h3>Other Diagnosis</h3>}
        {others.map((id) => <Row key={id} name={`other-${id}`} onRemove={() => setOthers(others.filter((x) => x !== id))} />)}
        <button type="button" className="nm-btn dx-add" onClick={() => setOthers([...others, Date.now()])}><PlusIcon />Add Other Diagnosis</button>
      </div>
      <div className="nm-group">
        <h3>Specific Diagnosis (Select all applicable)</h3>
        <div className="nm-two dx-picks">
          {['Hypertension', 'Diabetes Mellitus', 'Pulmonary Tuberculosis'].map((l) => <Condition key={l} group="specific-diagnosis" label={l} />)}
        </div>
      </div>
    </>
  )
}