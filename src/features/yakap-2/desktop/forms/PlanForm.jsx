import { useState } from 'react'
import Dropdown from '../components/Dropdown'
import { Condition, Radios, Text } from '../components/NoteFields'
import './OptometryForm.css'
import './PlanForm.css'

const COUNSELING = ['Healthy diet and proper nutrition', 'Weight management', 'Injury prevention measures', 'Reducing screen time', 'Personal hygiene and dental care', 'Appropriate health seeking behaviors', 'Healthy sleeping habits', 'Self-care and mental health advice', 'Routine vaccination', 'Safe sexual practices and reproductive health', 'Adherence to maintenance medications', 'Adequate physical activity and exercise', 'Avoiding/cessation of harmful use of alcohol, tobacco smoking, vaping, and illicit substances']

// Galing sa screenshot. Palitan ng kumpletong listahan.
const VACCINES = ['COVID-19: Comirnaty (Pfizer–BioNTech)', 'COVID-19: mNexspike (Moderna)']

const TRIMESTERS = {
  'First Trimester': ['CBC/Hgb, Blood Typing', 'Urine HCG Pregnancy Test', 'TB screening', 'Urinalysis', 'Fecalysis', 'Acetic Acid Wash', 'Test for Syphilis', 'HIV test', 'Hep B and/or C', 'Other STI as advised', 'Vaccine as advised'],
  'Second Trimester': ['BP measurement, monitoring', 'Routine retinal assessment', 'HIV if status still unknown', 'STI, as advised', 'Pap smear', 'CBC/Hgb', 'Urinalysis', 'Ultrasound (prenatal)', '75-g OGTT test', 'FBS test and/or HbA1c test'],
  'Third Trimester': ['CBC/Hgb', 'Urinalysis', 'Blood typing', 'Ultrasound (prenatal)'],
}

// form: pangalan ng form na bubuksan. Walang form = wala pang gawa.
const ASKS = [
  { label: 'For Diagnostic Services', link: 'Open Diagnostic Request Form', form: 'Diagnostic Request Form' },
  { label: 'Add Diagnostic Results', link: 'Open Diagnostic Results Form for uploading of results and/or review' },
  { label: 'Medication Prescription', link: 'Open Medication Prescription Form' },
  { label: 'Referral', link: 'Open Referral Form', form: 'Referral Request Form' },
]

const Checks = ({ group, items }) => (
  <div className="nm-two pl-checks">
    {items.map((item) => <Condition key={item} group={group} label={item} />)}
  </div>
)

function Ask({ label, link, form, onOpen }) {
  const [value, setValue] = useState('')
  return (
    <div className="pl-ask">
      <div className="nm-group">
        <div onChange={(e) => setValue(e.target.value)}>
          <Radios label={label} name={`plan ${label}`} options={['Yes', 'No']} stacked />
        </div>
      </div>
      {value === 'Yes' && (
        <button type="button" className="pl-link" disabled={!form} title={form ? undefined : 'Wala pa ang form na ito'} onClick={() => onOpen(form)}>{link}</button>
      )}
    </div>
  )
}

export default function PlanForm({ onOpen }) {
  const [vaccine, setVaccine] = useState('')
  const [picked, setPicked] = useState({})

  return (
    <div className="or">
      <div className="nm-group">
        <h3>Counseling And Health Education</h3>
        <Checks group="plan-counseling" items={COUNSELING} />
        <div className="or-two">
          <div className="nm-field">
            <span>Vaccine Name</span>
            <Dropdown searchable label="Vaccine Name" name="vaccine-name" placeholder="Select or Search..." options={VACCINES} value={vaccine} onChange={setVaccine} />
          </div>
          <Text label="Date Given" name="vaccine-date" type="date" />
        </div>
      </div>

      <div className="or-two">
        {ASKS.map((ask) => <Ask key={ask.label} {...ask} onOpen={onOpen} />)}
      </div>

      <div className="nm-group">
        <div><Text label="Other Medical Advice:" name="other-advice" area /></div>
      </div>

      <div className="nm-group">
        <h3>Prenatal/Antenatal Screening Services</h3>
        <div onChange={(e) => setPicked({ ...picked, [e.target.value]: e.target.checked })}>
          <Checks group="plan-trimester" items={Object.keys(TRIMESTERS)} />
        </div>
        {Object.entries(TRIMESTERS).map(([title, items]) => (
          <div key={title} hidden={!picked[title]}>
            <p className="nm-hint pl-hint">Choose {title} Services (Select at least one)</p>
            <Checks group={`plan ${title}`} items={items} />
          </div>
        ))}
      </div>
    </div>
  )
}