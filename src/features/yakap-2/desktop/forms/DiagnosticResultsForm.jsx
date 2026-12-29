import { useState } from 'react'
import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { MinimalisticMagnifierIcon } from '@solar-icons/react/linear/minimalistic-magnifier'
import { Condition, Radios, Text, useForSex } from '../components/NoteFields'
import './OptometryForm.css'
import '../components/Dropdown.css'
import './DiagnosticResultsForm.css'

const STATUS = ['Done', 'Not yet done', 'Deferred', 'Waived']
const WHERE = ['Done within the facility', 'Done outside the facility']
const AVAILABLE = ['Yes, with results', 'No Available Results / Not Applicable']
const POS_NEG = ['Positive', 'Negative', 'Invalid']
const REACTIVE = ['Non-Reactive / Negative', 'Reactive / Positive', 'Invalid or indeterminate']

// Field types: string = text | [label, [units]] = may unit | { pick, options } | { area } | { checks }
const pick = (label, options) => ({ pick: label, options })
const area = (label) => ({ area: label })
const head = (title) => ({ head: title })
// lapad sa desktop: dr-half = kalahati, dr-two / dr-three = columns, dr-row = buong linya
const size = (cls, field) => ({ cls, field })
const half = (field) => size('dr-half', field)
const trio = (items) => ({ trio: items })
const IMPRESSION = [head('Imaging Results'), area('Impression')]

// { title, required, fields }
const LAB = [
  { title: 'Complete Blood Count (with Platelet Count and/or Blood Typing)', fields: [
    head('Results'),
    ['Hemoglobin', ['g/dL', 'g/L']], 'Hematocrit (%)', 'MCH (pg)', ['MCHC', ['g/dL', 'g/L']], half(['MCV', ['fL', 'μm³']]),
    half(['WBC', ['x10⁹/L', 'cells/μL']]),
    head('Leukocyte Differential'),
    'Granulocytes (%)', 'Neutrophils, bands (%)', 'Neutrophils, segmenters (%)', 'Lymphocytes (%)', 'Monocytes (%)', 'Eosinophils (%)', 'Basophils (%)',
    head('Platelet Count and RBC'),
    half('Platelet Count (x10⁹/L)'), half('RBC (x10¹²/L)'),
    pick('Blood Type (if applicable)', ['A+', 'B+', 'AB+', 'O+', 'A-', 'B-', 'AB-', 'O-']),
  ] },
  { title: 'Urine HCG Pregnancy Test', fields: [pick('Result', POS_NEG), area('Remarks')] },
  { title: 'Urinalysis', fields: [
    'Color', 'Appearance', 'Specific gravity', 'pH', 'Protein/albumin', 'Glucose', 'Bilirubin', 'Blood', 'Leukocytes', 'Nitrite', 'Urobilinogen', 'Ketones',
    'Epithelial Cells', 'Mucus Threads', 'Bacteria', 'Pus Cells', 'Red Blood Cells (/hpf)', 'White Blood Cells (/hpf)',
  ] },
  { title: 'Urinary Albumin-Creatinine Ratio via Dipstick Test', fields: ['Urinary albumin (mg/dL)', 'Urinary Creatinine (mmol/L)', 'Albumin Creatinine Ratio (mg/g)', area('Interpretation')] },
  { title: 'Hepatitis B Surface Antigen (HBsAg) Test', fields: [pick('Result', REACTIVE), area('Remarks')] },
  { title: 'HIV Rapid Diagnostic Test', fields: [pick('Result', REACTIVE), area('Remarks')] },
  { title: 'Rapid Plasma Reagin (RPR)', fields: [pick('Result', REACTIVE)] },
  { title: 'VDRL (Venereal Disease Research Laboratory)', fields: [pick('Result', REACTIVE)] },
  { title: 'Blood Smear Microscopy for Malaria', fields: [pick('Result', ['No Malarial parasites detected', 'Positive for Plasmodium Falciparum parasites', 'Positive for Plasmodium Vivax parasites', 'Positive for other Plasmodium sp. parasites'])] },
  { title: 'Rapid Diagnostic Test (RDT) for Malaria', fields: [pick('Result', ['Negative', 'Positive', 'Invalid or indeterminate'])] },
  { title: 'Rapid Blood Test using Filariasis Test Strip', fields: [pick('Result', ['Negative', 'Positive', 'Invalid Test Result'])] },
  { title: 'Blood Smear Microscopy for Filariasis', fields: [pick('Result', ['Filarial parasites not detected', 'With Findings']), area('Findings')] },
  { title: 'Fasting Blood Sugar (FBS)', required: true, fields: [['Result', ['mg/dL', 'mmol/L']], area('Interpretation')] },
  { title: 'HbA1c', required: true, fields: ['Result (%)', area('Interpretation')] },
  { title: 'Oral Glucose Tolerance Test (OGTT)', required: true, fields: [['Fasting', ['mg/dL', 'mmol/L']], ['OGTT (1 hour)', ['mg/dL', 'mmol/L']], ['OGTT (2 hours)', ['mg/dL', 'mmol/L']], area('Interpretation')] },
  { title: 'Fecalysis', fields: ['Color', 'Consistency', 'RBC (/hpf)', 'Pus Cells (/hpf)', 'Ova/Parasite', 'Fat Globules (/lpf)', 'Bacteria (/hpf)', 'Others'] },
  { title: 'Fecalysis using Kato-Katz Technique', fields: [
    pick('Intensity', ['Light', 'Moderate', 'Heavy', 'Not Applicable']),
    { checks: 'Test Results', items: [['Normal Test Result / No Parasites Seen'], ['Ascaris lumbricoides', 'EPG'], ['Schistosoma mansoni', 'EPG'], ['Hookworm', 'EPG'], ['Trichuris trichiura', 'EPG']] },
  ] },
  { title: 'Fecal Occult Blood Test (gFOBT)', fields: [pick('Result', POS_NEG)] },
  { title: 'Fecal Immunochemical Test (FIT)', fields: [pick('Result', POS_NEG)] },
  { title: 'Lipid Profile', fields: [pick('Unit', ['mg/dL', 'mmol/L']), 'Total Cholesterol', 'Triglycerides', 'HDL', 'LDL', 'VLDL'] },
  { title: 'Alpha Fetoprotein (AFP)', fields: ['Result (ng/mL)'] },
  { title: 'Alanine Aminotransferase (ALT) / SGPT', fields: ['Result (U/L)'] },
  { title: 'Aspartate Aminotransferase (AST) / SGOT', fields: ['Result (U/L)'] },
  { title: 'Serum Creatinine', fields: [['Result', ['mg/dL', 'µmol/L']]] },
  { title: 'Pap Smear Cytology (Cervical)', fields: [area('Findings')] },
  { title: 'Visual Inspection with Acetic Acid (VIA)', fields: [pick('Impression', ['VIA negative', 'VIA positive']), area('Findings'), area('Recommendation')] },
  { title: 'Sputum Smear Microscopy', required: true, fields: [pick('Result', ['Negative', 'With Findings']), area('Findings')] },
  { title: 'Alkaline Phosphatase (ALP)', fields: [['Result', ['U/L', 'IU/L']]] },
  { title: 'Serum Albumin', fields: [['Result', ['g/dL', 'g/L']]] },
  { title: 'Serum Electrolytes (Sodium, Potassium, Chloride, Calcium, Phosphorus)', fields: [trio([
    ['Sodium (Na+)', ['mEq/L', 'mmol/L']], ['Potassium (K+)', ['mEq/L', 'mmol/L']], ['Chloride (Cl-)', ['mEq/L', 'mmol/L']],
    ['Calcium (Ca2+)', ['mg/dL', 'mmol/L']], ['Phosphorus (PO4)', ['mg/dL', 'mmol/L']],
  ])] },
]

const IMAGING = [
  { title: 'Chest X-Ray (PA/AP/L/APL)', required: true, fields: IMPRESSION },
  { title: 'Low Dose Chest CT Scan', fields: IMPRESSION },
  { title: 'Breast Ultrasound', fields: IMPRESSION },
  { title: 'Liver Ultrasound', fields: IMPRESSION },
  { title: 'Ultrasound (Others)', fields: [...IMPRESSION, area('Please specify')] },
  { title: 'Mammography', fields: ['BIRADS (0-6)', area('Imaging Results'), area('Impression')] },
  { title: '12-Lead ECG', fields: ['Atrial (R/min)', 'Ventricular (R/min)', 'PR interval (sec)', 'QRS interval (sec)', 'QTC (sec)', 'QTA (sec)', 'Axis'] },
  { title: 'Colonoscopy', fields: [area('Findings'), area('Recommendations')] },
  { title: 'Spirometry', fields: [area('Findings'), area('Interpretation/Recommendations')] },
  { title: 'Others', fields: ['Name of Laboratory/Image Examination', area('Results'), area('Findings')] },
]

function Field({ test, field }) {
  if (field.trio) return <div className="dr-trio">{field.trio.map((f) => <Field key={f[0]} test={test} field={f} />)}</div>
  if (field.cls) return <div className={field.cls}><Field test={test} field={field.field} /></div>
  if (typeof field === 'string') return <Text label={field} name={`${test} ${field}`} />
  if (Array.isArray(field)) {
    const [label, units] = field
    return (
      <div className="dr-unit">
        <Text label={label} name={`${test} ${label}`} />
        <Radios label="Unit" name={`${test} ${label} unit`} options={units} stacked />
      </div>
    )
  }
  if (field.head) return <h4 className="dr-head">{field.head}</h4>
  if (field.area) return <div className="dr-full"><Text label={field.area} name={`${test} ${field.area}`} area /></div>
  if (field.checks) {
    return (
      <fieldset className="nm-field dr-full">
        <legend>{field.checks}</legend>
        <div className="nm-two">
          {field.items.map(([label, hint]) => <Condition key={label} group={`${test} ${field.checks}`} label={label} hint={hint} />)}
        </div>
      </fieldset>
    )
  }
  // hanggang 4 na choices: katabi ng date at puno ang natitirang lapad
  return <div className={field.options.length > 4 ? 'dr-full' : 'dr-three'}><Radios label={field.pick} name={`${test} ${field.pick}`} options={field.options} stacked /></div>
}

export function Test({ title, required, fields, hidden }) {
  const [status, setStatus] = useState('')
  // onClick din, para mabura kapag in-unselect
  const sync = ({ target: t }) => {
    if (t.name === `${title} status`) setStatus(t.checked ? t.value : '')
  }
  return (
    <div className="nm-group dr-card" hidden={hidden}>
    <details className="dr-test">
      <summary>
        <span>{title}{required && <b aria-label="required"> *</b>}</span>
        {status && <em data-done={status === 'Done' || undefined}>{status}</em>}
        <ChevronDownIcon aria-hidden="true" />
      </summary>
      <div className="dr-body">
        <div onChange={sync} onClick={sync}>
          <Radios label="Status" name={`${title} status`} options={STATUS} stacked />
        </div>
        {/* hidden, not removed, so answers stay */}
        <div className="dr-grid" hidden={status !== 'Done'}>
          <div className="dr-full"><Radios label="Laboratory/Image Done" name={`${title} where`} options={WHERE} stacked /></div>
          <Text label="Date of Examination" name={`${title} date`} type="date" />
          {fields.map((f, i) => <Field key={i} test={title} field={f} />)}
        </div>
      </div>
    </details>
    </div>
  )
}

// hidden, not removed, so answers stay
function SearchList({ title, tests }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const match = (t) => t.title.toLowerCase().includes(q)
  return (
    <>
      <h3>{title}</h3>
      <span className="dd">
        <input type="search" className="dd__field" aria-label={`Search ${title}`} placeholder={`Search ${title.toLowerCase()}...`}
          value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} />
        <MinimalisticMagnifierIcon className="dd__chevron" aria-hidden="true" />
      </span>
      {!tests.some(match) && <p className="nm-hint" role="status">No results. Try another name.</p>}
      <div className="dr-list">{tests.map((t) => <Test key={t.title} {...t} hidden={!match(t)} />)}</div>
    </>
  )
}

export default function DiagnosticResultsForm() {
  const { only } = useForSex()
  const [available, setAvailable] = useState('')
  const sync = ({ target: t }) => {
    if (t.name === 'results-available') setAvailable(t.checked ? t.value : '')
  }
  return (
    <div className="or">
      <div className="nm-group" onChange={sync} onClick={sync}>
        <Radios label="Laboratory Results *" name="results-available" options={AVAILABLE} stacked />
      </div>

      <div className="or" hidden={available !== AVAILABLE[0]}>
        <SearchList title="Laboratory Results" tests={LAB.filter((t) => only([t.title]).length)} />
        <SearchList title="Imaging Results" tests={IMAGING} />

      
      </div>
    </div>
  )
}