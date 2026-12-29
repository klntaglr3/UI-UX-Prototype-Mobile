import { useState } from 'react'
import Dropdown from './Dropdown'
import { Radios, Text, Condition } from './NoteFields'
import './FpeSections.css'

const DISEASES = ['None', 'Diabetes Mellitus', 'Hypertension', 'Heart disease', 'Stroke', 'Vision Problems', 'Hearing Problems', 'Thyroid disorders', 'Skin Diseases', 'Bleeding Disorders', 'Autoimmune Disorders', 'Congenital Disorders', 'Bronchial asthma', 'COPD/emphysema/bronchitis', 'Tuberculosis', 'Liver Diseases', 'Kidney disorders', 'Sexually Transmitted Infections', 'Mental, Neurological, and Substance abuse condition', 'Cancer']
const CANCERS = ['Breast Cancer', 'Liver Cancer', 'Lung Cancer', 'Colorectal Cancer', 'Others']
const CONTRACEPTIVES = ['Condoms', 'Implants', 'Injectables', 'Pills: Combined Oral Contraceptive (COC)', 'Pills: Progestogen-only (POP)', 'IUD: Interval', 'IUD: Post-partum', 'Male Sterilization (MSTR/NSV)', 'Female Sterilization (FSTR/BTL)', 'Basal Body Temperature (BBT)', 'Cervical Mucus Method (CMM)', 'Lactational Amenorrhea Method (LAM)', 'Standard Days Method (SDM)', 'Symptothermal Method (STM)']
// Mock data lang. Palitan ng totoong listahan ng facilities
const FACILITIES = [
  'Pasig City General Hospital', 'San Antonio Health Center', 'Kapitolyo Primary Care Clinic', 'Ortigas Family Medical Clinic',
  'Marikina Valley Medical Center', 'Taguig Community Health Center', 'Mandaluyong Wellness Polyclinic', 'Cainta Rural Health Unit', 'Others',
]
// Ilagay dito ang totoong listahan
const MEDICINES = []
// Mock data lang. Palitan ng totoong listahan
const SUBSTANCES = ['Methamphetamine (shabu)', 'Cannabis (marijuana)', 'MDMA (ecstasy)', 'Cocaine', 'Inhalants / solvents (e.g. rugby)', 'Opioids (misused)', 'Sedatives / sleeping pills (misused)', 'Cough syrup (misused)', 'Others']

// sinusundan ang mga sagot para lumabas ang follow-up fields
function useAnswers() {
  const [a, set] = useState({})
  const track = ({ target: t }) => {
    if (t.type === 'radio') set((p) => ({ ...p, [t.name]: t.checked ? t.value : '' }))  
    if (t.type === 'checkbox') set((p) => ({ ...p, [`${t.name}:${t.value}`]: t.checked }))
  }
  return [a, track]
}

const Checks = ({ group, items, hints = {} }) => (
  <div className="nm-two">
    {items.map((i) => <Condition key={i} group={group} label={i} hint={hints[i]} />)}
  </div>
)

function Pick({ label, name, options }) {
  const [value, setValue] = useState('')
  return (
    <div className="nm-field">
      <span>{label}</span>
      <Dropdown searchable label={label} name={name} placeholder="Select or Search..." options={options} value={value} onChange={setValue} />
    </div>
  )
}

// lalabas lang ang specify kapag Others ang pinili
function FromFacility() {
  const [facility, setFacility] = useState('')
  return (
    <div className="fpe-from">
      <div className="nm-field">
        <span>From facility</span>
        <Dropdown searchable label="From facility" name="fpe-from" placeholder="Select or Search..." options={FACILITIES} value={facility} onChange={setFacility} />
      </div>
      {facility === 'Others' && <Text label="Specify facility" name="fpe-from-other" />}
    </div>
  )
}

function Substance() {
  const [substance, setSubstance] = useState('')
  return (
    <div className="fpe-from">
      <div className="nm-field">
        <span>Specify substance</span>
        <Dropdown searchable label="Specify substance" name="substance-name" placeholder="Select or Search..." options={SUBSTANCES} value={substance} onChange={setSubstance} />
      </div>
      {substance === 'Others' && <Text label="Other substance" name="substance-other" />}
    </div>
  )
}

export function MedicalHistory() {
  const [a, track] = useAnswers()
  return (
    <div onChange={track} onClick={track}>
      <div className="nm-group">
        <h3>First Patient Encounter (FPE) Classification *</h3>
        <Radios label="Select one" name="fpe-class" options={['New: First Primary Care Provider Registration', 'New: Transfer from previous Provider', 'Repeat FPE (update health profile)']} />
        {a['fpe-class'] === 'New: Transfer from previous Provider' && <FromFacility />}
      </div>

      <div className="nm-group">
        <h3>Past Medical History (Medical and Surgical) *</h3>
        <p className="nm-hint">Check all that apply, select at least one.</p>
        <Checks group="pmh" items={[...DISEASES, 'Previous Hospitalization/s', 'Previous Surgery/s', 'Previous Accident/s or Injury/s', 'Others']}
          hints={{ 'Previous Hospitalization/s': 'Specify and date', 'Previous Surgery/s': 'Specify and date', 'Previous Accident/s or Injury/s': 'Specify and date', Others: 'Specify and date' }} />
        {a['pmh:Kidney disorders'] && <Radios label="On dialysis?" name="dialysis" options={['No', 'Yes']} />}
        {a['pmh:Kidney disorders'] && a.dialysis === 'Yes' && <><Text label="Type of dialysis" name="dialysis-type" /><Text label="Year started" name="dialysis-year" type="number" /></>}
        {a['pmh:Cancer'] && <><h4>Type of cancer</h4><Checks group="pmh-cancer" items={CANCERS} hints={{ Others: 'Specify' }} /></>}
      </div>

      <div className="nm-group">
        <h3>Allergies *</h3>
        <Radios label="Food" name="allergy-food" options={['No', 'Yes']} />
        <Radios label="Medication" name="allergy-med" options={['No', 'Yes']} />
        {a['allergy-food'] === 'Yes' && <Text label="Specify food allergy" name="allergy-food-specify" />}
        {a['allergy-med'] === 'Yes' && <Text label="Specify medication allergy" name="allergy-med-specify" />}
        <Text label="Other allergies" name="allergy-other" />
      </div>

      <div className="nm-group">
        <h3>Current Medications and Immunization</h3>
        <Radios label="Current medications taken? *" name="medications" options={['No', 'Yes']} />
        {a.medications === 'Yes' && <><Pick label="Medications under PNDF" name="med-pndf" options={MEDICINES} /><Text label="Others (non-PNDF)" name="med-other" /></>}
        <Radios label="Immunization history *" name="immunization" options={['None', 'Unrecalled', 'Complete with Booster (DOH-EPI)', 'Incomplete and/or no Booster in childhood']} />
      </div>

      <div className="nm-group">
        <h3>Family Medical History *</h3>
        <p className="nm-hint">Check if present among first-degree relatives, select at least one.</p>
        <Checks group="fmh" items={[...DISEASES, 'Allergies (Food and/or Medication)']} hints={{ 'Allergies (Food and/or Medication)': 'Specify' }} />
        {a['fmh:Cancer'] && <><h4>Type of cancer</h4><Checks group="fmh-cancer" items={CANCERS} hints={{ Others: 'Specify' }} /></>}
      </div>
    </div>
  )
}

export function SocialHistory() {
  const [a, track] = useAnswers()
  const [smoke, setSmoke] = useState({ sticks: '', years: '' })
  const packYears = smoke.sticks && smoke.years ? ((smoke.sticks / 20) * smoke.years).toFixed(1) : ''
  const input = (key, label) => (
    <label className="nm-field"><span>{label}</span><input type="number" min="0" name={`smoke-${key}`} value={smoke[key]} onChange={(e) => setSmoke({ ...smoke, [key]: e.target.value })} /></label>
  )
  return (
    <div onChange={track} onClick={track}>
      <div className="nm-group">
        <h3>Smoking History *</h3>
        <Checks group="smoking" items={['Never used (tobacco/vape)', 'Personal secondhand smoke exposure (e.g. home)', 'Work-related smoke exposure', 'Former tobacco user (stopped > 1 yr.)', 'Current tobacco smoker', 'Current Vape User', 'Former Vape User']}
          hints={{ 'Current Vape User': 'Years used', 'Former Vape User': 'Years used' }} />
        {(a['smoking:Current tobacco smoker'] || a['smoking:Former tobacco user (stopped > 1 yr.)']) && <>
          {input('sticks', 'Sticks a day')}
          {input('years', 'Years smoking')}
          <label className="nm-field"><span>Pack years (auto)</span><input name="pack-years" value={packYears} readOnly /></label>
        </>}
      </div>

      <div className="nm-group">
        <h3>Alcohol Consumption *</h3>
        <Radios label="Status" name="alcohol" options={['Never consumed', 'Current drinker', 'Former drinker (none for > 1 yr.)']} />
        {a.alcohol === 'Current drinker' && <Radios label="Pattern" name="alcohol-pattern" options={['Occasional/Light (12 drinks or fewer in past year)', 'Binge (M > 5, F > 4 per occasion, past 30 days)']} />}
        {a.alcohol && a.alcohol !== 'Never consumed' && <>
          <h4>Types of alcohol</h4>
          <Checks group="alcohol-type" items={['Spirits (40%+ ABV)', 'Wines (5–17% ABV)', 'Beers (3–10% ABV)']} />
          <Text label="Years of alcohol intake" name="alcohol-years" type="number" />
          <Text label="Glasses per day" name="alcohol-glasses" type="number" />
          <Text label="Times per week" name="alcohol-frequency" type="number" />
        </>}
      </div>

      <div className="nm-group">
        <h3>Substance Abuse *</h3>
        <Radios label="Status" name="substance" options={['Never consumed', 'History of use (stopped > 1 yr.)', 'Current user', 'Non-user, family/housemate uses']} />
        {a.substance && a.substance !== 'Never consumed' && <Substance />}
      </div>

      <div className="nm-group">
        <h3>Diet, Activity and Oral Health</h3>
        <p className="nm-hint">Dietary intake (most days of the week, age 6 months and above) *</p>
        <div className="fpe-checks">
          <Checks group="diet" items={['Well-balanced diet (Pinggang Pinoy)', 'High sugar intake', 'High fat/high salt intake', 'Low fiber diet', 'Breastfeeding (0 month to 1 year)']} />
        </div>
        {a['diet:Breastfeeding (0 month to 1 year)'] && (
          <div className="fpe-side">
            <Radios label="Breastfeeding" name="breastfeeding" options={['No, milk formula', 'Exclusive', 'Mixed feeding']} />
          </div>
        )}
        <div className="fpe-side">
          <Radios label="Physical activity: 30 min × 5 days or 25 min × 3 days weekly? *" name="activity" options={['No', 'Yes']} />
          <Radios label="Uses fluoride toothpaste? *" name="fluoride" options={['No', 'Yes']} />
        </div>
        <div className="fpe-side fpe-pair">
          <div className="fpe-col">
            <Radios label="Communicable disease prevalent in neighborhood?" name="neighborhood" options={['No', 'Yes']} />
            {a.neighborhood === 'Yes' && <Text label="Specify disease" name="neighborhood-disease" />}
          </div>
          <div className="fpe-col">
            <Radios label="Dental check-up" name="dental" options={['None', 'Unrecalled', 'Yes, had check-up']} />
            {a.dental === 'Yes, had check-up' && <Text label="Year of last check-up" name="dental-year" type="number" />}
          </div>
        </div>
      </div>

      <div className="nm-group">
        <h3>Mental Health or Traumatic Life Events *</h3>
        <Checks group="mental" items={['None', 'Intimate partner or gender-based violence', 'Maltreatment/Neglect', 'Bullying', 'Depression', 'Anxiety', 'History of Suicide Attempt/Self-Harm', 'Others']} hints={{ Others: 'Specify' }} />
        {a['mental:History of Suicide Attempt/Self-Harm'] && <p className="nm-warn" role="alert"><span>Assess current safety and suicide risk before continuing.</span></p>}
      </div>
    </div>
  )
}

export function ObGyne() {
  const [a, track] = useAnswers()
  return (
    <div onChange={track} onClick={track}>
      <div className="nm-group">
        <h3>Gynecological History (females only)</h3>
        <p className="nm-hint">Ask without the parent or guardian. Get assent and consent and assure confidentiality.</p>
        <Radios label="Menarche" name="menarche" options={['No', 'Yes']} />
        <Radios label="Menopause" name="menopause" options={['No', 'Yes']} />
        <Radios label="Last menstrual period applicable?" name="lmp-applicable" options={['No', 'Yes']} />
        {a.menarche === 'Yes' && <Text label="Age at menarche" name="menarche-age" type="number" />}
        {a.menopause === 'Yes' && <Text label="Age at menopause" name="menopause-age" type="number" />}
        {a['lmp-applicable'] === 'Yes' && <Text label="Last menstrual period" name="lmp" type="date" />}
        <div className="fpe-side fpe-pair">
          <div className="fpe-col">
            <Radios label="Gynecological diseases" name="gyne-disease" options={['No', 'Yes']} />
            {a['gyne-disease'] === 'Yes' && <Text label="Specify gynecological disease" name="gyne-disease-specify" />}
          </div>
          <div className="fpe-col">
            <Radios label="Sexually transmitted diseases" name="std" options={['No', 'Yes']} />
            {a.std === 'Yes' && <Text label="Specify STD" name="std-specify" />}
          </div>
        </div>
        <Radios label="Contraceptive use" name="contraceptive" options={['Not applicable', 'Without', 'Without, wants to start', 'With contraceptive']} />
        {(a.contraceptive === 'Without, wants to start' || a.contraceptive === 'With contraceptive') && <Pick label="Contraceptive method" name="contraceptive-method" options={CONTRACEPTIVES} />}
      </div>

      <div className="nm-group">
        <h3>Obstetrics History</h3>
        <Radios label="Ever been pregnant? *" name="ever-pregnant" options={['No', 'Yes']} />
        {a['ever-pregnant'] === 'Yes' && <>
          <Radios label="Currently pregnant?" name="pregnant" options={['No', 'Yes']} />
          <h4>OB Score</h4>
          {[['G', 'Gravida'], ['P', 'Para'], ['T', 'Term'], ['Pre', 'Preterm'], ['A', 'Abortion'], ['L', 'Living']].map(([k, l]) => <Text key={k} label={l} name={`ob-${k}`} type="number" />)}
          {a.pregnant === 'Yes' && <>
            <div className="fpe-side fpe-trio">
              <Text label="Age of gestation" name="aog" />
              <Text label="Expected date of delivery" name="edd" type="date" />
              <Radios label="Prenatal check-ups" name="prenatal" options={['Fewer than 8 visits', '8 or more visits']} />
            </div>
          </>}
        </>}
      </div>
    </div>
  )
}

export function Vitals() {
  const [group, setGroup] = useState('Adult')
  const [body, setBody] = useState({ weight: '', height: '' })
  const child = group === 'Pediatric'
  const kg = child ? body.weight / 1000 : Number(body.weight)
  const bmi = kg && body.height ? (kg / (body.height / 100) ** 2).toFixed(1) : ''
  const num = (name, label) => <label className="nm-field" key={name}><span>{label}</span><input type="number" min="0" step="any" name={name} /></label>
  const measure = (key, label) => (
    <label className="nm-field"><span>{label}</span><input type="number" min="0" step="any" name={key} value={body[key]} onChange={(e) => setBody({ ...body, [key]: e.target.value })} /></label>
  )
  return (
    <>
      <div className="nm-group">
        <h3>General Survey *</h3>
        <Checks group="general-survey" items={['Conscious', 'Coherent', 'Not in cardiorespiratory distress', 'Oriented to date, place, time', 'Others']} hints={{ Others: 'Specify' }} />
      </div>
      <div className="nm-group">
        <h3>Vital Signs *</h3>
        {num('bp-systolic', 'Systolic (mmHg) *')}
        {num('bp-diastolic', 'Diastolic (mmHg) *')}
        {num('heart-rate', 'Heart rate (per min) *')}
        {num('resp-rate', 'Respiratory rate (per min) *')}
        {num('temperature', 'Temperature (°C) *')}
      </div>
      <div className="nm-group">
        <h3>Anthropometric Measurements</h3>
        <div onChange={(e) => { setGroup(e.target.value); setBody({ weight: '', height: '' }) }}>
          <Radios label="Patient group" name="anthro-group" options={['Adult', 'Pediatric']} value="Adult" keep />
        </div>
        {measure('weight', child ? 'Weight (grams) *' : 'Weight (kg) *')}
        {measure('height', child ? 'Length/Height (cm) *' : 'Height (cm) *')}
        <label className="nm-field"><span>BMI (kg/m²), auto</span><input name="bmi" value={bmi} readOnly /></label>
        {num('muac', 'Mid-upper arm circumference (cm)')}
        {num('waist', 'Waist circumference (cm)')}
        {child && <>{num('head', 'Head circumference (cm, 0–2 y/o)')}{num('skinfold', 'Skinfold thickness (mm)')}{num('hip', 'Hip (cm, 3–18 y/o)')}</>}
      </div>
      <div className="nm-group">
        <h3>Facilitated by *</h3>
        <HealthcareProvider />
      </div>
    </>
  )
}

const PROVIDER_TYPES = ['Physician', 'Nurse', 'Midwife', 'Dentist', 'Pharmacist', 'Medical Technologist', 'Nutritionist-Dietitian', 'Physical Therapist', 'Barangay Health Worker', 'Others']

// Halimbawa lang. Palitan ng lookup mula sa records
const PROVIDERS = {
  Physician: ['Dr. Andrea M. Villanueva', 'Dr. Paolo R. Mendoza'],
  Nurse: ['Kristine Joy D. Ramos', 'Mark Anthony S. Cruz'],
  Midwife: ['Maricel T. Bautista', 'Rowena L. Garcia'],
  Dentist: ['Dr. Camille A. Navarro'],
  Pharmacist: ['Jerome P. Aquino'],
  'Medical Technologist': ['Liezl C. Fernandez'],
  'Nutritionist-Dietitian': ['Patricia Mae V. Soriano'],
  'Physical Therapist': ['John Carlo B. Dizon'],
  'Barangay Health Worker': ['Lorna G. Pascual'],
}

function HealthcareProvider() {
  const [type, setType] = useState('')
  const [name, setName] = useState('')
  const pickType = (t) => {
    if (t !== type) setName('') // para hindi maiwan ang pangalan ng ibang type
    setType(t)
  }
  return (
    <>
      <div className="nm-field nm-provider">
        <span>Healthcare Provider</span>
        <Dropdown label="Healthcare Provider" name="facilitator-role" options={PROVIDER_TYPES} value={type} onChange={pickType} />
      </div>
      {type && (
        <div className="nm-field nm-provider">
          <span>Name of FPE facilitator</span>
          <Dropdown searchable key={type} label="Name of FPE facilitator" name="facilitator" placeholder="Search name..." options={PROVIDERS[type] || []} value={name} onChange={setName} />
        </div>
      )}
    </>
  )
}
export function Transaction() {
  const [a, track] = useAnswers()
  return (
    <div onChange={track} onClick={track}>
      <div className="nm-group">
        <h3>Transaction Details</h3>
        <Text label="PCU Transaction Code" name="pcu-code" />
        <Radios label="Method of service delivery *" name="service-method" options={['Facility-based (face to face)', 'Out-of-facility (mobile health units)', 'Settings-based (workplace, school)']} />
        <Radios label="Co-payment *" name="copayment" options={['With co-payment (max. PHP 900/year, private)', 'No co-payment (government)']} />
        {a.copayment?.startsWith('With') && <>
          <Text label="Date of payment" name="payment-date" type="date" />
          <Text label="Payment (PHP)" name="payment-amount" type="number" />
          <Text label="Balance (PHP)" name="payment-balance" type="number" />
        </>}
      </div>
    </div>
  )
}

export function SexualHistory() {
  const [a, track] = useAnswers()
  return (
    <div onChange={track} onClick={track}>
      <div className="nm-group">
        <h3>Sexual History</h3>
        <p className="nm-hint">Ask in private and assure confidentiality.</p>
        <Radios label="Applicable to the patient, with consent?" name="sexual-applicable" options={['Applicable, with consent', 'Applicable, without consent', 'Not applicable']} />
        {a['sexual-applicable'] === 'Applicable, with consent' && <>
          <Radios label="History of sexual activity" name="sexual-activity" options={['No', 'Yes']} />
          <Radios label="History of sexually transmitted infections" name="sti-history" options={['No', 'Yes']} />
          {a['sti-history'] === 'Yes' && <Text label="Specify infection" name="sti-specify" />}
        </>}
      </div>
    </div>
  )
}

// Galing sa reference. Idagdag ang iba pang body systems dito.
const SYSTEMS = [
  ['General', 'ros-general', ['None', 'Unexplained fever > 1 week', 'Chills or night sweats', 'Unintentional weight loss', 'Easy bruisability/bleeding', 'Fatigue', 'Enlarged lymph nodes/mass', 'Others']],
  ['Skin', 'ros-skin', ['None', 'Changes in hair/nails/skin', 'Itching', 'Change in color', 'Rash', 'Dryness', 'Others']],
  ['HEENT', 'ros-heent', ['None', 'Blurring of vision', 'Eye itchiness', 'Floaters/glare', 'Tearing/eye discharge', 'Eye redness/pain', 'Ear discharge or pain', 'Hearing changes', 'Nasal discharge', 'Nosebleed', 'Gum bleeding', 'Difficulty swallowing', 'Others']],
]

export function ReviewOfSystems() {
  return SYSTEMS.map(([title, group, items]) => (
    <div className="nm-group" key={group}>
      <h3>{title}</h3>
      <p className="nm-hint">Check all that apply, select at least one.</p>
      <Checks group={group} items={items} hints={{ Others: 'Specify' }} />
    </div>
  ))
}