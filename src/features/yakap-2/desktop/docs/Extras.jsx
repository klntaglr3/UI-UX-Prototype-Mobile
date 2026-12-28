import { useState } from 'react'
import { ChevronDownIcon, CloudArrowUpIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import sam from '../forms/SamForm.module.css'
import HeadsssForm from '../forms/HeadsssForm'
import DiagnosisForm from '../forms/DiagnosisForm'
import OptometryForm from '../forms/OptometryForm'
import BloodPressureForm from '../forms/BloodPressureForm'
import CancerScreeningForm from '../forms/CancerScreeningForm'
import ReferralForm from '../forms/ReferralForm'
import DiagnosticForm from '../forms/DiagnosticForm'
import DiagnosticResultsForm from '../forms/DiagnosticResultsForm'
import PlanForm from '../forms/PlanForm'
import PediatricForm from '../forms/PediatricForm'
import AdolescentForm from '../forms/AdolescentForm'
import DentalForm from '../forms/DentalForm'
import SamForm from '../forms/SamForm'
import ObGyneForm from '../forms/ObGyneForm'
import EyeHealthForm from '../forms/EyeHealthForm'
import MedicationForm from '../forms/MedicationForm'
import '../forms/OptometryForm.css'
import '../forms/PediatricForm.css'
import '../forms/EyeHealthForm.css'
import '../forms/AdditionalForms.css'

const FORMS = {
  'HEEADSSS Assessment Form': HeadsssForm,
  'Assessment/Diagnosis': DiagnosisForm,
  'Optometry Referral Request Form': OptometryForm,
  'Blood Pressure Monitoring Form': BloodPressureForm,
  'Cancer Screening Test Request Form': CancerScreeningForm,
  'Referral Request Form': ReferralForm,
  'Diagnostic Request Form': DiagnosticForm,
  'Diagnostic Results Form': DiagnosticResultsForm,
  'Plan/Management': PlanForm,
  'Assessment Form for Pediatric Patients': PediatricForm,
  'Assessment Form for Adolescent Patients': AdolescentForm,
  'Dental Record Form': DentalForm,
  'Severe Acute Malnutrition Form (Pediatric)': SamForm,
  'OB-Gyne Form': ObGyneForm,
  'Eye Health Record Form': EyeHealthForm,
  'Medication Prescription Form': MedicationForm,
  'Dental Referral Request Form': (props) => <OptometryForm {...props} dental />,
}
const NAMES = Object.keys(FORMS).sort((a, b) => a.localeCompare(b))

// only the selected form is mounted, so the page stays fast
export function FormGallery() {
  const [name, setName] = useState(NAMES[0])
  const Selected = FORMS[name]
  return (
    <>
      <label className="cd-picker">Form
        <select value={name} onChange={(e) => setName(e.target.value)}>
          {NAMES.map((n) => <option key={n}>{n}</option>)}
        </select>
      </label>
      {/* a form element keeps radio names separate from the other demos */}
      <form className="af-card" key={name} onSubmit={(e) => e.preventDefault()}>
        <div className="af-body"><Selected onOpen={(n) => FORMS[n] && setName(n)} /></div>
      </form>
    </>
  )
}

export function FormPatterns() {
  const [mode, setMode] = useState('Upload')
  const [file, setFile] = useState('')
  const [age, setAge] = useState('4-month')
  const [rows, setRows] = useState([1])
  return (
    <div className="or">
      <div className="nm-group">
        <h3>Free text or upload</h3>
        <div className="or-toggle">
          {['Free Text', 'Upload'].map((m) => <button type="button" key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>{m}</button>)}
        </div>
        {mode === 'Upload' ? (
          <label className="or-drop">
            <CloudArrowUpIcon aria-hidden="true" />
            <span>{file || <><b>Browse files</b> or drag and drop them here.</>}</span>
            <input type="file" onChange={(e) => setFile(e.target.files[0]?.name || '')} />
          </label>
        ) : <textarea aria-label="Details" placeholder="Enter details..." />}
      </div>
      <div className="nm-group">
        <h3>Pill selector</h3>
        <div className="or-toggle pe-ages">
          {['4-month', '6-month', '9-month', '12-month', '15-month'].map((a) => <button type="button" key={a} aria-pressed={a === age} onClick={() => setAge(a)}>{a}</button>)}
        </div>
      </div>
      <div className="nm-group">
        <h3>Repeatable rows</h3>
        {rows.map((id, i) => (
          <div className="or-row" key={id}>
            <label className="nm-field"><span>Item {i + 1}</span><input /></label>
            <label className="nm-field"><span>Date done</span><input type="date" /></label>
            <button type="button" className="or-del" aria-label={`Remove item ${i + 1}`} onClick={() => setRows(rows.filter((x) => x !== id))}><TrashIcon width="20" /></button>
          </div>
        ))}
        <button type="button" className="nm-btn or-add" onClick={() => setRows([...rows, Date.now()])}><PlusIcon />Add item</button>
      </div>
      <div className="nm-group">
        <h3>Input table</h3>
        <div className="eh-scroll">
          <table className="eh-table" aria-label="Visual acuity">
            <thead><tr><th>Eye</th><th>No Correction</th><th>With Correction</th></tr></thead>
            <tbody>{['OD', 'OS', 'OU'].map((eye) => <tr key={eye}><th scope="row">{eye}</th><td><input aria-label={`${eye} without correction`} /></td><td><input aria-label={`${eye} with correction`} /></td></tr>)}</tbody>
          </table>
        </div>
      </div>
      <details className={sam.ref}>
        <summary>Reference panel<ChevronDownIcon aria-hidden="true" /></summary>
        <div className={sam.body}>Supporting information that stays closed until needed.</div>
      </details>
    </div>
  )
}