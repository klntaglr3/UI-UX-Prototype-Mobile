import { useContext, useState } from 'react'
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { PrinterIcon, InformationCircleIcon } from '@heroicons/react/20/solid'
import { MinimalisticMagnifierIcon } from '@solar-icons/react/linear/minimalistic-magnifier'
import { Radios, Text, RadioChip, Blank } from './NoteFields'
import Dropdown from './Dropdown'

const LABS = ['CBC with platelet', 'Urinalysis', 'Chest X-ray', 'Sputum microscopy', 'OGTT', 'ECG']

// [label, value shown in the sample record]
const URINALYSIS = [
  ['Specific Gravity of Urine', '1.020'], ['Appearance of Urine', 'Clear'], ['Color of Urine', 'Pale Yellow'],
  ['Count of Glucose in Urine', 'Negative'], ['Count of Proteins in Urine', 'Negative'], ['Count of Ketones in Urine', 'Negative'],
  ['Count of PH in Urine', '6.0'],
  ...[['Red Blood Cells', '0–1'], ['White Blood Cells', '0–2'], ['Bacteria', '0–1'], ['Crystals', '0'], ['Bladder Cells', '0'], ['Squamous Cells', '0–2'], ['Tubular Cells', '0']].map(([n, v]) => [`Count of ${n} in Urine (/hpf)`, v]),
  ['Count of Broad Cast in Urine (/hpf)', '0'],
  ...[['Epithelial Cell', '0'], ['Granular', '0'], ['Hyaline', '0–1'], ['RBC', '0'], ['Waxy', '0'], ['WC', '0']].map(([n, v]) => [`Count of ${n} Casts in Urine (/hpf)`, v]),
  ['Count of Albumin in Urine (/mg/dl)', '0'], ['Count of PUS Cell', '0'],
]

function Status({ initial, name }) {
  const [value, setValue] = useState(initial)
  return (
    <div className="nm-field">
      <span>Status</span>
      <div className="nm-clearable">
        <Dropdown label="Status" name={name} value={value} options={['Done', 'Pending']} onChange={setValue} />
        {value && <button type="button" aria-label="Clear status" onClick={() => setValue('')}><XMarkIcon /></button>}
      </div>
    </div>
  )
}

export function LabCard({ name, onRemove }) {
  const blank = useContext(Blank)
  const sample = !blank && name === 'Urinalysis'
  const [open, setOpen] = useState(false)
  return (
    <article className="nm-card">
      <header>
        <h4><button type="button" className="nm-card__toggle" onClick={() => setOpen(!open)}>{name}</button></h4>
        <button type="button" className="nm-card__arrow" aria-label={`${open ? 'Collapse' : 'Expand'} ${name}`} aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDownIcon aria-hidden="true" /></button>
        <button type="button" aria-label={`Remove ${name}`} onClick={onRemove}><XMarkIcon /></button>
      </header>
      <div className="nm-card__body" hidden={!open}>
      <Text label="Name of Referral Facility (if referred)" value={sample ? 'Taguig-Pateros District Hospital' : ''} />
      <Text label={`Date of Laboratory for ${name}`} type="date" value={sample ? '2026-10-30' : ''} />
      {sample && URINALYSIS.map(([label, value]) => <Text key={label} label={label} value={value} />)}
      <Status name={`${name} Status`} initial={sample ? 'Done' : ''} />
      <Text label="Diagnostic Lab Fee" />
      <Text label="Date the recorded was added" type="date" value={sample ? '2026-11-03' : ''} />
      </div>
    </article>
  )
}

function Labs() {
  const blank = useContext(Blank)
  const [picked, setPicked] = useState(blank ? [] : ['Urinalysis'])

  return (
    <div>
      <p className="nm-strong">Please select the laboratory and diagnostic tests to be administered to the patient from the dropdown menu</p>
      <div className="nm-field">
        <Dropdown searchable label="Search laboratory tests" placeholder="Search laboratory tests..."
          options={LABS.filter((l) => !picked.includes(l))} onChange={(l) => setPicked([...picked, l])} />
      </div>
   
      {picked.map((name) => (
        <LabCard key={name} name={name} onRemove={() => setPicked(picked.filter((x) => x !== name))} />
      ))}
    </div>
  )
}

export default function PhysicalExam() {
  const blank = useContext(Blank)
  const [weight, setWeight] = useState(blank ? '' : '68')
  const [height, setHeight] = useState(blank ? '' : '172')
  const bmi = weight > 0 && height > 0 ? (weight / (height / 100) ** 2).toFixed(2) : ''
  const number = (label, value, set) => (
    <label className="nm-field"><span>{label}</span><input type="number" min="0" name={label} value={value} onChange={(e) => set(e.target.value)} /></label>
  )

  return (
    <>
<div className="nm-group">
      <Text label="Blood Pressure (mmHg)" value="128/82" />
      <Text label="Heart Rate (bpm)" value="76" />
      <Text label="Respiratory Rate (bpm)" value="18" />
      <Text label="Temperature (C)" value="36.8" />
      {number('Weight (kg)', weight, setWeight)}
      {number('Height (cm)', height, setHeight)}
      <label className="nm-field"><span>BMI</span><input className="nm-readonly" name="BMI" value={bmi} readOnly /></label>
</div>
<div className="nm-group">
      <h3 className="nm-hint">Laboratory and Diagnostics</h3>
      <button type="button" className="nm-btn"><PrinterIcon />Request eKAS</button>
      <div className="nm-info">
        <InformationCircleIcon />
        <div>
          <p>Based on the patient's age and sex, the following laboratory and diagnostic services are recommended:</p>
          <ul>{LABS.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      </div>
      <Labs />
      <Text label="Left Vision" />
      <Text label="Right Vision" />
</div>
<div className="nm-group">
      <h3>Pediatric Client aged 0-24 months</h3>
      {['Length', 'Head Circumference', 'Skinfold Thickness', 'Waist', 'Hip', 'Limbs', 'Middle and Uper Arm Circumference'].map((l) => <Text key={l} label={`${l} (cm)`} />)}
      <Radios label="Blood Type" name="blood" options={['A+', 'B+', 'AB+', 'O+', 'A-', 'B-', 'AB-', 'O-']} value="O+" />
      <fieldset className="nm-field">
        <legend>General Survey</legend>
        <div className="nm-inline">
          <label className="nm-opt"><input type="radio" name="survey" value="Awake and alert" defaultChecked={!blank} />Awake and alert</label>
          <RadioChip name="survey" value="Altered Sensorium" hint="Remarks" />
        </div>
      </fieldset>
</div>
    </>
  )
}