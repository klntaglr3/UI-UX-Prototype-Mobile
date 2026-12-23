import { useState } from 'react'
import Dropdown from '../components/Dropdown'
import { Condition, Radios, Text } from '../components/NoteFields'
import './OptometryForm.css'

const CONTRACEPTIVES = ['Condoms', 'Implants', 'Injectables', 'Pills: Combined Oral Contraceptive (COC)', 'Pills: Progestogen-only (POP)', 'IUD: Interval', 'IUD: Post-partum', 'Male Sterilization (MSTR/NSV)', 'Female Sterilization (FSTR/BTL)', 'Basal Body Temperature (BBT)', 'Cervical Mucus Method (CMM)', 'Lactational Amenorrhea Method (LAM)', 'Standard Days Method (SDM)', 'Symptothermal Method (STM)']
const USE = ['Not applicable', 'Without contraceptive use', 'Without, wants to start', 'With contraceptive use']
const SCORE = [['G', 'Gravida'], ['P', 'Para'], ['T', 'Term'], ['Pre', 'Preterm'], ['A', 'Abortion'], ['L', 'Living']]
const EXAMS = ['Perineal Inspection', 'Speculum Examination', 'Internal Examination', 'Bimanual Examination', 'Rectovaginal Examination']
const DAY = 86400000

// AOG and EDD from the LMP (Naegele's rule: LMP + 280 days)
function fromLmp(lmp) {
  const start = Date.parse(lmp)
  const days = Math.round((Date.parse(new Date().toLocaleDateString('en-CA')) - start) / DAY)
  if (!(days >= 0 && days <= 308)) return { aog: '', edd: '' }
  return { aog: `${Math.floor(days / 7)} weeks ${days % 7} days`, edd: new Date(start + 280 * DAY).toISOString().slice(0, 10) }
}

export default function ObGyneForm() {
  const [a, setA] = useState({})
  const [method, setMethod] = useState('')
  const [lmp, setLmp] = useState('')
  const [typed, setTyped] = useState({})
  // onClick too, so unselecting clears it
  const track = ({ target: t }) => {
    if (t.type === 'radio') setA((p) => ({ ...p, [t.name]: t.checked ? t.value : '' }))
  }
  const pregnant = a['obg pregnant'] === 'Yes'
  const auto = fromLmp(a['obg lmp-status'] === 'Yes' ? lmp : '')

  const ask = (label, name, options = ['No', 'Yes']) => <Radios label={label} name={`obg ${name}`} options={options} stacked />
  const computed = (label, key, type = 'text') => (
    <label className="nm-field"><span>{label}</span>
      <input type={type} name={`obg ${key}`} value={typed[key] || auto[key]} onChange={(e) => setTyped({ ...typed, [key]: e.target.value })} />
    </label>
  )

  return (
    <div className="or" onChange={track} onClick={track}>
      <div className="nm-group">
        <h3>Gynecological History</h3>
        <p className="nm-hint">For female patients only. Ask without the parent or guardian, get assent and consent, and assure confidentiality.</p>
        <div className="or-three or-top">
          <div className="or">
            {ask('Menarche (First Menstrual Period) *', 'menarche')}
            {a['obg menarche'] === 'Yes' && <Text label="Year or age" name="obg menarche-when" />}
          </div>
          <div className="or">
            {ask('Last Menstrual Period (LMP) *', 'lmp-status', ['Not Applicable', 'Yes'])}
            {a['obg lmp-status'] === 'Yes' && (
              <label className="nm-field"><span>LMP date</span><input type="date" name="obg lmp" value={lmp} onChange={(e) => setLmp(e.target.value)} /></label>
            )}
          </div>
          <div className="or">
            {ask('Menopause *', 'menopause')}
            {a['obg menopause'] === 'Yes' && <Text label="Age at menopause" name="obg menopause-age" type="number" />}
          </div>
        </div>
      </div>

      <div className="nm-group">
        <h3>Contraceptive Use</h3>
        {ask('Select one', 'contraceptive', USE)}
        {(a['obg contraceptive'] === USE[2] || a['obg contraceptive'] === USE[3]) && (
          <div className="nm-field">
            <span>Contraceptive method</span>
            <Dropdown searchable label="Contraceptive method" name="obg method" placeholder="Select or Search..." options={CONTRACEPTIVES} value={method} onChange={setMethod} />
          </div>
        )}
      </div>

      <div className="or-two">
        <div className="nm-group">
          {ask('Gynecological Diseases (if any) *', 'gyne', ['None', 'Yes'])}
          {a['obg gyne'] === 'Yes' && <div><Text label="Please specify" name="obg gyne-specify" /></div>}
        </div>
        <div className="nm-group">
          {ask('Sexually Transmitted Diseases (if any)', 'std', ['None', 'Yes'])}
          {a['obg std'] === 'Yes' && <div><Text label="Please specify" name="obg std-specify" /></div>}
        </div>
      </div>

      <div className="nm-group">
        <h3>Obstetrics History</h3>
        <div className="or-three">
          {ask('Has the patient ever been pregnant? *', 'ever-pregnant')}
          {ask('Currently pregnant? *', 'pregnant')}
          {pregnant && ask('Prenatal check-ups *', 'prenatal', ['< 8 visits', '> 8 visits'])}
        </div>
        {a['obg ever-pregnant'] === 'Yes' && (
          <>
            <h3>OB Score</h3>
            <div className="or-three">
              {SCORE.map(([key, label]) => <Text key={key} label={`${label} (${key})`} name={`obg score-${key}`} type="number" />)}
            </div>
          </>
        )}
      </div>

      {pregnant && (
        <>
          <div className="nm-group">
            <h3>Current Pregnancy</h3>
            <p className="nm-hint">Computed from the LMP. You can type over it.</p>
            <div className="or-two">
              {computed('Age of Gestation', 'aog')}
              {computed('Expected Date of Delivery', 'edd', 'date')}
            </div>
          </div>

          <div className="nm-group">
            <h3>Physical Examination</h3>
            <div className="or-three">
              <Text label="FH (cm)" name="obg fh" type="number" />
              <Text label="FHT (bpm)" name="obg fht" type="number" />
              <Text label="EFW (g)" name="obg efw" type="number" />
            </div>
            <h3>Leopold’s Maneuver</h3>
            <div className="or-two">
              {['L1', 'L2', 'L3', 'L4'].map((l) => <Text key={l} label={l} name={`obg leopold-${l}`} />)}
            </div>
          </div>
        </>
      )}

      <div className="nm-group">
        <h3>Other Examinations (if applicable)</h3>
        <div className="nm-two">
          {EXAMS.map((exam) => <Condition key={exam} group="obg exam" label={exam} hint="Findings" />)}
        </div>
      </div>

      <div className="nm-group">
        <h3>Printed Name and Signature</h3>
        <div className="or-two">
          <Text label="Printed name" name="obg signatory name" />
          <Text label="Designation" name="obg signatory designation" />
          <Text label="License No." name="obg signatory license" />
          <Text label="PhilHealth Accreditation Number" name="obg signatory accreditation" />
        </div>
      </div>
    </div>
  )
}