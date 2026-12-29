import { useState } from 'react'
import Dropdown from '../components/Dropdown'
import { Condition, Radios, Text, useForSex } from '../components/NoteFields'
import './OptometryForm.css'
import './PlanForm.css'

const COUNSELING = ['Healthy diet and proper nutrition', 'Weight management', 'Adequate physical activity and exercise', 'Healthy sleeping habits', 'Avoiding/cessation of harmful use of alcohol, tobacco smoking, vaping, and illicit substances', 'Reducing screen time', 'Personal hygiene and dental care', 'Injury prevention measures', 'Safe sexual practices and reproductive health', 'Self-care and mental health advice', 'Appropriate health seeking behaviors', 'Adherence to maintenance medications (as applicable)', 'Routine vaccination']

// Galing sa screenshot. Palitan ng kumpletong listahan.
const VACCINES = ['COVID-19: Comirnaty (Pfizer–BioNTech)', 'COVID-19: mNexspike (Moderna)']

const ADULTS = {
  'All adults': ['Chest x-ray (at least yearly)', 'CVD Risk Assessment', 'Caries Risk Assessment (Dental referral)'],
  'Over 40 years old': ['Fasting Blood Sugar (FBS), or', 'Plasma glucose 2 hours after a 75-g OGTT, or', 'HbA1c test'],
  '30 to 65 years old (female)': ['High-risk HPV testing every 5 years, or', 'Cervical cytology (Pap Smear) every 3 years', 'If Pap smear unavailable: VIA every 3 years'],
  '50 to 59 years old (female)': ['Mammography every 1-2 years', 'Biennial clinical breast exam'],
  '50 years old and above': ['Annual FOBT or FIT', 'Colonoscopy, if with positive FOBT or FIT'],
  '50 to 59 years old (male), after shared decision making': ['Biennial Digital Rectal Exam', 'Biennial Prostate Specific Antigen (PSA) Test'],
}

const PEDIATRIC = {
  'Children 5 to under 10 years old': ['Annual oral screening and caries risk assessment', 'Color testing and vision testing'],
  Adolescents: ['Annual Chest x-ray for over 15 years old', 'Biannual PHQ-9 screening tool', 'Caries Risk Assessment (Dental referral)', 'CBC with RBC Indices', 'Fasting Blood Sugar (FBS) or 75-g OGTT', 'Lipid profile (LDL, HDL, Triglycerides, Total Cholesterol)', 'HIV Rapid Diagnostic Test', 'Hepatitis B test', 'Syphilis test', 'MTB test', 'Filaria test strip', 'Malaria RDT'],
}

const TRIMESTERS = {
  'First Trimester': ['CBC/Hgb, Blood Typing', 'Urine HCG Pregnancy Test', 'TB screening', 'Urinalysis', 'Fecalysis', 'Acetic Acid Wash', 'Test for Syphilis', 'HIV test', 'Hep B and/or C', 'Other STI as advised', 'Vaccine as advised'],
  'Second Trimester': ['BP measurement, monitoring', 'Routine retinal assessment', 'HIV if status still unknown', 'STI, as advised', 'Pap smear', 'CBC/Hgb', 'Urinalysis', 'Ultrasound (prenatal)', '75-g OGTT test', 'FBS test and/or HbA1c test'],
  'Third Trimester': ['CBC/Hgb', 'Urinalysis', 'Blood typing', 'Ultrasound (prenatal)'],
}

const CANCER = ['Fecal Occult Blood Test (FOBT)', 'Fecal Immunochemical Test (FIT)', 'AFP (Alpha Fetoprotein)', 'Pap Smear Cytology', 'Breast Ultrasound', 'Liver Ultrasound', 'Mammography', 'Colonoscopy']

// form: pangalan ng form na bubuksan. Walang form = wala pang gawa.
const ASKS = [
  { label: 'F. For Diagnostic Services *', link: 'Open Diagnostic Request Form', form: 'Diagnostic Request Form' },
  { label: 'With Diagnostic Results', link: 'Open Diagnostic Results Form for uploading of results and/or review', form: 'Diagnostic Results Form' },
  { label: 'G. Medication Prescription *', link: 'Open Medication Prescription Form', form: 'Medication Prescription Form' },
  { label: 'H. Referral *', link: 'Open Referral Form', form: 'Referral Request Form' },
]

const Checks = ({ group, items }) => (
  <div className="nm-two pl-checks">
    {items.map((item) => <Condition key={item} group={group} label={item} />)}
  </div>
)

const Groups = ({ prefix, groups }) => Object.entries(groups).map(([title, items]) => (
  <div key={title}>
    <h4 className="pl-sub">{title}</h4>
    <Checks group={`${prefix} ${title}`} items={items} />
  </div>
))

// Yes/No that reports its value, also when unselected
function YesNo({ label, name, onValue }) {
  const sync = (e) => { if (e.target.type === 'radio') onValue(e.target.checked ? e.target.value : '') }
  return (
    <div onChange={sync} onClick={sync}>
      <Radios label={label} name={name} options={['Yes', 'No']} stacked />
    </div>
  )
}

function Ask({ label, link, form, onOpen }) {
  const [value, setValue] = useState('')
  return (
    <div className="pl-ask">
      <div className="nm-group">
        <YesNo label={label} name={`plan ${label}`} onValue={setValue} />
      </div>
      {value === 'Yes' && (
        <button type="button" className="pl-link" disabled={!form} title={form ? undefined : 'Wala pa ang form na ito'} onClick={() => onOpen(form)}>{link}</button>
      )}
    </div>
  )
}

export default function PlanForm({ onOpen }) {
  const { male, only } = useForSex()
  const adults = male ? Object.fromEntries(Object.entries(ADULTS).filter(([title]) => !title.includes('(female)'))) : ADULTS
  const [vaccine, setVaccine] = useState('')
  const [picked, setPicked] = useState({})
  const [cancer, setCancer] = useState('')
  const [follow, setFollow] = useState('')

  return (
    <div className="or">
      <div className="nm-group">
        <h3>A. Counseling and Health Education *</h3>
        <Checks group="plan-counseling" items={COUNSELING} />
        <div className="or-two">
          <div className="nm-field">
            <span>Vaccine Name</span>
            <Dropdown searchable label="Vaccine Name" name="vaccine-name" placeholder="Select or Search..." options={VACCINES} value={vaccine} onChange={setVaccine} />
          </div>
          <Text label="Date Given" name="vaccine-date" type="date" />
        </div>
      </div>

      <div className="nm-group">
        <h3>B. Routine Screening Plan for Adults *</h3>
        <Groups prefix="plan-adult" groups={adults} />
      </div>

      <div className="nm-group">
        <h3>C. Routine Screening Plan for Pediatric and Adolescent *</h3>
        <Groups prefix="plan-pedia" groups={PEDIATRIC} />
      </div>

      {!male && <div className="nm-group">
        <h3>D. Prenatal/Antenatal Screening Services *</h3>
        <div onChange={(e) => setPicked({ ...picked, [e.target.value]: e.target.checked })}>
          <Checks group="plan-trimester" items={Object.keys(TRIMESTERS)} />
        </div>
        {Object.entries(TRIMESTERS).map(([title, items]) => (
          <div key={title} hidden={!picked[title]}>
            <h4 className="pl-sub">{title}</h4>
            <Checks group={`plan ${title}`} items={items} />
          </div>
        ))}
      </div>}

      <div className="nm-group">
        <h3>E. Cancer Screening Tests *</h3>
        <YesNo label="For cancer screening?" name="plan-cancer" onValue={setCancer} />
        {/* hidden, not removed, so answers stay */}
        <div hidden={cancer !== 'Yes'}><Checks group="plan-cancer-test" items={only(CANCER)} /></div>
      </div>

      <div className="or-two">
        {ASKS.map((ask) => <Ask key={ask.label} {...ask} onOpen={onOpen} />)}
      </div>

      <div className="nm-group">
        <div><Text label="Other Medical Advice" name="other-advice" area /></div>
      </div>

      <div className="nm-group">
        <h3>I. Follow Up *</h3>
        <YesNo label="For follow up?" name="plan-follow" onValue={setFollow} />
        <div hidden={follow !== 'Yes'}>
          <div className="or-two">
            <Text label="Follow up on" name="follow-date" type="date" />
            <Text label="Reason for follow up" name="follow-reason" />
            <Text label="Follow-up immunization: Vaccination Name" name="follow-vaccine" />
            <Text label="Next Vaccination Schedule Date" name="follow-vaccine-date" type="date" />
          </div>
        </div>
      </div>
    </div>
  )
}