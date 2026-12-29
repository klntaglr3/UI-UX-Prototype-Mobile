import { useState } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'
import Dropdown from '../components/Dropdown'
import { Condition, Radios, Text, useForSex } from '../components/NoteFields'
import './OptometryForm.css'
import './DiagnosticForm.css'

// Palitan ng kumpletong listahan ng services
const LAB = [
  'Complete Blood Count', 'Urine HCG Pregnancy Test', 'Urinalysis', 'Urinary Albumin-Creatinine Ratio', 'HBsAg Test', 'HIV Rapid Diagnostic Test',
  'Rapid Plasma Reagin (RPR)', 'VDRL', 'Blood Smear Microscopy for Malaria', 'Rapid Diagnostic Test for Malaria', 'Filariasis Test Strip',
  'Blood Smear Microscopy for Filariasis', 'Fasting Blood Sugar (FBS)', 'HbA1c', 'Oral Glucose Tolerance Test (OGTT)', 'Fecalysis', 'Fecalysis (Kato-Katz)',
  'Fecal Occult Blood Test (gFOBT)', 'Fecal Immunochemical Test (FIT)', 'Lipid Profile', 'Alpha Fetoprotein (AFP)', 'ALT / SGPT', 'AST / SGOT',
  'Serum Creatinine', 'Pap Smear Cytology', 'Visual Inspection with Acetic Acid (VIA)', 'Sputum Smear Microscopy', 'Alkaline Phosphatase (ALP)',
  'Serum Albumin', 'Serum Electrolytes',
]
const IMAGING = ['Chest X-Ray', 'Low Dose Chest CT Scan', 'Breast Ultrasound', 'Liver Ultrasound', 'Mammography', '12-Lead ECG', 'Colonoscopy', 'Spirometry']

const Answers = ({ name }) => (
  <>
    <Radios label="Doctor Recommendation *" name={`${name} recommendation`} options={['Yes', 'No']} stacked />
    <div className="nm-field">
      <span>Client</span>
      <Condition group={`${name} client`} label="Refuse" />
    </div>
  </>
)

function Service({ title, options }) {
  const [picked, setPicked] = useState([])
  return (
    <div className="nm-group">
      <h3>{title} *</h3>
      <p className="nm-hint">Select at least one. Only the selected tests appear below.</p>
      <div className="nm-field">
        <Dropdown searchable label={`Search ${title} services`} placeholder={`Search ${title.toLowerCase()} services...`}
          options={options.filter((o) => !picked.includes(o))} onChange={(o) => setPicked([...picked, o])} />
      </div>

      {picked.map((test) => (
        <div className="dg-row" key={test}>
          <label className="nm-field"><span>Type of Service</span><input className="nm-readonly" name={`${title} service`} value={test} readOnly /></label>
          <Answers name={`${title} ${test}`} />
          <button type="button" className="or-del" aria-label={`Remove ${test}`} onClick={() => setPicked(picked.filter((x) => x !== test))}><TrashIcon /></button>
        </div>
      ))}

      <div className="dg-row">
        <div><Text label="Not on the listed services" name={`${title} unlisted`} /></div>
        <Answers name={`${title} unlisted`} />
        <span />
      </div>
    </div>
  )
}

export default function DiagnosticForm() {
  const { only } = useForSex()
  return (
    <div className="or">
      <Service title="Laboratory" options={only(LAB)} />
      <Service title="Imaging" options={IMAGING} />
    </div>
  )
}