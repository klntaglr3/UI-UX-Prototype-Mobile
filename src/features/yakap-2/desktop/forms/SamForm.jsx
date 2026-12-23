import { useState } from 'react'
import { ChevronDownIcon, ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/20/solid'
import { Radios, Text } from '../components/NoteFields'
import styles from './SamForm.module.css'

const EDEMA = ['0', '+', '++', '+++']
const EDEMA_HINT = { 0: 'None', '+': 'Both feet', '++': 'Feet, lower legs, hands, arms', '+++': 'Generalised, with face' }
const RESULT = ['Normal', 'Moderate Acute Malnutrition', 'Severe Acute Malnutrition']
const LOW = ['Normal (-2SD to +2SD)', 'Overweight (> +2SD)', 'Underweight (-3SD to < -2SD)', 'Severely underweight (< -3SD)']
const HEIGHT_AGE = ['Normal (-2SD to +2SD)', 'Tall (> +2SD)', 'Stunted (-3SD to < -2SD)', 'Severely Stunted (< -3SD)']
const WFL = ['Normal (-2SD to +2SD)', 'Overweight (> +2SD to +3SD)', 'Obese (> +3SD)', 'Wasted (-3SD to below -2SD)', 'Severely wasted (< -3SD)']

// [z-score, length/height-for-age, weight-for-age, weight-for-length/height and BMI-for-age]
const Z_TABLE = [
  ['Above 3', 'See note 1', 'See note 2', 'Obese'],
  ['Above 2', '', 'See note 2', 'Overweight'],
  ['Above 1', '', 'See note 2', 'Possible risk of overweight (note 3)'],
  ['Below -2', 'Stunted (note 4)', 'Underweight', 'Wasted'],
  ['Below -3', 'Severely stunted (note 4)', 'Severely underweight (note 5)', 'Severely wasted'],
]
const NOTES = [
  'Very tall is rarely a problem unless excessive (e.g. endocrine disorder).',
  'May be a growth problem. Better assessed with weight-for-length/height or BMI-for-age.',
  'Above 1 shows possible risk. A trend toward 2 shows definite risk.',
  'A stunted or severely stunted child can become overweight.',
  'Called “very low weight” in IMCI training modules.',
]
const CRITERIA = [
  ['6 to 59 months', 'MUAC < 11.5 cm, or bilateral pitting edema, or WFH/WFL < -3', 'MUAC 11.5 to < 12.5 cm, or WFH/WFL -3 to < -2'],
  ['Under 6 months', 'WFL < -3, or bilateral pitting edema', 'WFL -3 to < -2'],
]

const stack = (title, sub) => <><span>{title}</span><small>{sub}</small></>
// "Normal (-2SD to +2SD)" -> name on top, range below. The saved value stays the same.
const twoLine = (option) => {
  const [name, range] = option.split(' (')
  return stack(name, range?.slice(0, -1))
}

// PIMAM criteria. Under 6 months: no MUAC. Returns a suggestion only, never selects it.
function classify({ months, muac, z, edema }) {
  if (months === '' || months > 59) return 'Enter an age of 0 to 59 months to see a suggestion.'
  const useMuac = months >= 6
  const m = useMuac && muac > 0 && muac <= 40 ? Number(muac) : null
  const s = z !== '' ? Number(z) : null
  if ((edema && edema !== '0') || (m !== null && m < 11.5) || (s !== null && s < -3)) return RESULT[2]
  const moderate = (m !== null && m < 12.5) || (s !== null && s < -2)
  const complete = edema && s !== null && (!useMuac || m !== null)
  if (complete) return moderate ? RESULT[1] : RESULT[0]
  const needed = `edema grade, Z score${useMuac ? ' and MUAC' : ''}`
  return moderate ? `At least Moderate. Complete the ${needed} to rule out Severe.` : `Complete the ${needed} to see a suggestion.`
}

const Table = ({ head, rows, className = '' }) => (
  <div className={`${styles.scroll} ${className}`}>
    <table>
      <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
)

export default function SamForm() {
  const [v, setV] = useState({ years: '', mos: '', height: '', weight: '', z: '', muac: '', edema: '', entry: '', exit: '' })
  const set = (key) => (e) => setV({ ...v, [key]: e.target.value })
  const [typed, setTyped] = useState({})
  const input = (label, key, type = 'number', props = {}) => (
    <label className="nm-field"><span>{label}</span><input type={type} name={`sam ${label}`} value={v[key]} onChange={set(key)} {...props} /></label>
  )
  // onClick too, so unselecting clears it
  const edema = (e) => { if (e.target.type === 'radio') setV({ ...v, edema: e.target.checked ? e.target.value : '' }) }

  const months = v.years === '' && v.mos === '' ? '' : Number(v.years) * 12 + Number(v.mos)
  const bmi = v.weight > 0 && v.height > 0 ? (v.weight / (v.height / 100) ** 2).toFixed(2) : ''
  const warn = (text) => <p className="nm-warn" role="alert"><ExclamationTriangleIcon /><span>{text}</span></p>

  // auto-filled from Physical Examination, but can be typed over. Clear it to get the auto value back
  const measure = (label, name, auto, options, result) => (
    <div className={styles.measure}>
      <label className="nm-field"><span>{label}</span>
        <input type="number" step="any" name={`sam ${name}`} value={typed[name] || auto}
          onChange={(e) => setTyped({ ...typed, [name]: e.target.value })} />
      </label>
      <Radios label="Interpretation" name={`sam ${result}`} options={options} format={twoLine} stacked />
    </div>
  )

  return (
    <div className={`or ${styles.sam}`}>
      <div className="nm-group">
        <h3>Assessment for Severe Acute Malnutrition (0 to 60 months)</h3>
        <div className={styles.grid}>
          {input('Age (years) *', 'years', 'number', { min: 0, max: 5 })}
          {input('Age (months) *', 'mos', 'number', { min: 0, max: 60 })}
          {input('Date of entry (start of treatment) *', 'entry', 'date')}
          {input('Date of exit (end of treatment) *', 'exit', 'date', { min: v.entry })}
        </div>
        {v.entry && v.exit && v.exit < v.entry && warn('Date of exit is earlier than date of entry.')}
      </div>

      <div className="nm-group">
        <h3>Physical Examination *</h3>
        <div className={styles.grid}>
          {input('Height (cm)', 'height', 'number', { min: 0, step: 'any' })}
          {input('Weight (kg)', 'weight', 'number', { min: 0, step: 'any' })}
          {input('Weight-for-Height/Length Z score', 'z', 'number', { step: 'any' })}
          {input('MUAC (cm)', 'muac', 'number', { min: 0, step: 'any' })}
        </div>
        {v.muac > 40 && warn('MUAC is in cm. This value looks like mm, so it is not used.')}
        <div className={styles.choices} onChange={edema} onClick={edema}>
          <Radios label="Edema grading" name="sam edema" options={EDEMA} format={(g) => stack(g, EDEMA_HINT[g])} stacked />
        </div>
        <div className={`nm-info ${styles.suggest}`} role="status">
          <InformationCircleIcon aria-hidden="true" />
          <p><b>Suggested (PIMAM):</b> {classify({ months, muac: v.muac, z: v.z, edema: v.edema })}</p>
        </div>
        <Radios label="Interpretation *" name="sam interpretation" options={RESULT} stacked />
      </div>

      <div className="nm-group">
        <h3>Anthropometrics (Children under 5)</h3>
        {measure('BMI (kg/m²) *', 'BMI', bmi, LOW, 'bmi')}
        {measure('Length/Height-for-age (cm) *', 'height-for-age', v.height, HEIGHT_AGE, 'height-for-age result')}
        {measure('Weight-for-age (kg) *', 'weight-for-age', v.weight, LOW, 'weight-for-age result')}
        {measure('Weight-for-Length/Height (Z score) *', 'weight-for-length', v.z, WFL, 'weight-for-length result')}
      </div>

      <div className="nm-group">
        <h3>Printed Name and Signature</h3>
        <div className={styles.grid}>
          <Text label="Printed name" name="sam signatory name" />
          <Text label="Designation" name="sam signatory designation" />
          <Text label="License No." name="sam signatory license" />
          <Text label="PhilHealth Accreditation No." name="sam signatory accreditation" />
        </div>
      </div>

      <details className={styles.ref}>
        <summary>Z-score and PIMAM reference<ChevronDownIcon aria-hidden="true" /></summary>
        <div className={styles.body}>
          <div>
            <h4>Z-score classification</h4>
            <Table className={styles.z} head={['Z-score', 'Length/Height-for-age', 'Weight-for-age', 'Weight-for-Length/Height and BMI-for-age']} rows={Z_TABLE} />
            <ol>{NOTES.map((n) => <li key={n}>{n}</li>)}</ol>
          </div>
          <div>
            <h4>PIMAM criteria</h4>
            <Table head={['Age', 'Severe Acute Malnutrition', 'Moderate Acute Malnutrition']} rows={CRITERIA} />
          </div>
        </div>
      </details>
    </div>
  )
}