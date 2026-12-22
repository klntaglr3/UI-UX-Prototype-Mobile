import { useContext, useState } from 'react'
import { ExclamationTriangleIcon, PlusIcon, PrinterIcon } from '@heroicons/react/20/solid'
import ph from '../assets/ph.svg'
import { Radios, Text, RadioChip, Condition, Blank, Question } from './NoteFields'
import PhysicalExam from './PhysicalExam'
import Findings from './Findings'
import NcdAssessment from './NcdAssessment'
import PcuModal from '../modals/PcuModal'
import Dropdown from './Dropdown'
import AdditionalForms from '../forms/AdditionalForms'

export const SECTIONS = ['PhilHealth Check Utility', 'YAKAP Empanelment & Agreement (MCA)', 'Medical History', 'Pertinent Physical Examination Findings', 'Pertinent Findings per System', 'NCD High Risk Assessment (for 25 years old and above)', 'Additional Forms']
// [label, placeholder of the "specify" chip]
const CONDITIONS = [
  [['Allergy', 'Specify Allergy'], ['Asthma'], ['Cancer', 'Specify organ with cancer'], ['Cerebrovascular Disease'], ['Coronary Artery Disease'], ['Diabetes Mellitus'], ['Emphysema'], ['Epilepsy/Seizure Disorder'], ['Hepatitis', 'Specify hepatitis type'], ['Hyperlipidemia']],
  [['Hypertension', 'Highest blood pressure (mmHg)'], ['Peptic Ulcer'], ['Pneumonia'], ['Thyroid Disease'], ['Pulmonary Tuberculosis', 'Specify Pulmonary Tuberculosis category'], ['Extrapulmonary Tuberculosis', 'Specify Extrapulmonary Tuberculosis category'], ['Urinary Tract Infection'], ['Mental Illness'], ['Others', 'Specify'], ['None']],
]
const VACCINES = [
  ['For Children', [['BCG', 'OPV1', 'OPV2', 'OPV3'], ['DPT1', 'DPT2', 'DPT3', 'Measles'], ['Hepatitis B1', 'Hepatitis B2', 'Hepatitis B3', 'Hepatitis A'], ['Varicella (Chicken Pox)', 'None']], ['Hepatitis B1']],
  ['For Adult', [['HPV'], ['MMR'], ['None']], ['None']],
  ['Pregnant Women', [['Tetanus Toxoid'], ['None']], ['None']],
  ['For Elderly and Immunocompromised', [['Pnuemococcal Vaccine'], ['Flu Vaccine'], ['None']], ['Flu Vaccine']],
]

function Check({ label, name, on }) {
  const blank = useContext(Blank)
  return <label className="nm-opt"><input type="checkbox" name={name} value={label} defaultChecked={!blank && on} />{label}</label>
}

const Conditions = ({ group, filled }) => (
  <div className="nm-two">
    {CONDITIONS.map((col, i) => <div key={i}>{col.map(([label, hint]) => <Condition key={label} group={group} label={label} hint={hint} initial={filled[label]} />)}</div>)}
  </div>
)

function Surgeries() {
  const blank = useContext(Blank)
  const [rows, setRows] = useState(blank ? [] : [{ id: 1, name: 'Appendectomy (Surgical removal of the appendix)', date: '2021-06-15', comment: 'Underwent appendectomy due to acute appendicitis. No reported post-operative complications; recovered well.' }])
  const [next, setNext] = useState({ name: '', date: '', comment: '' })
  const add = () => {
    if (!next.name.trim()) return
    setRows([...rows, { ...next, id: Date.now() }])
    setNext({ name: '', date: '', comment: '' })
  }
  const cells = (row, change) => (
    <>
      <label className="nm-field"><span>Procedure or operation</span><input placeholder="e.g. Appendectomy" value={row.name} onChange={(e) => change('name', e.target.value)} /></label>
      <label className="nm-field"><span>Date</span><input type="date" value={row.date} onChange={(e) => change('date', e.target.value)} /></label>
      <label className="nm-field"><span>Comments</span><input placeholder="Complications, recovery..." value={row.comment} onChange={(e) => change('comment', e.target.value)} /></label>
    </>
  )
  return (
    <div className="nm-surgery">
      {rows.map((r) => (
        <div className="nm-srow" key={r.id}>
          {cells(r, (k, v) => setRows(rows.map((x) => x.id === r.id ? { ...x, [k]: v } : x)))}
          <button type="button" className="yk-link" onClick={() => setRows(rows.filter((x) => x.id !== r.id))}>Remove</button>
        </div>
      ))}
      <div className="nm-srow">
        {cells(next, (k, v) => setNext({ ...next, [k]: v }))}
        <button type="button" className="nm-btn" onClick={add}><PlusIcon />Add surgery</button>
      </div>
    </div>
  )
}

function Delivery() {
  const [value, setValue] = useState('')
  return (
    <div className="nm-field nm-q">
      <span>Type of Delivery</span>
      <div className="nm-inline"><Dropdown label="Type of Delivery" name="Type of Delivery" value={value} options={['Normal', 'Cesarean']} onChange={setValue} /></div>
    </div>
  )
}

function Liveness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <p className="nm-warn"><ExclamationTriangleIcon /><span>The PhilHealth Liveness Check requires the Enov8tive PCU browser extension. <a href="#download" onClick={(e) => e.preventDefault()}>Download version 1.0.0 here</a> to continue.</span></p>
      <button type="button" className="nm-btn nm-btn--verify" onClick={() => setOpen(true)}><img className="nm-btn__logo" src={ph} alt="" />{open ? 'Verifying...' : 'Run Liveness Check'}</button>
      {open && <PcuModal onClose={() => setOpen(false)} />}
    </>
  )
}

// Shared by NoteModal and AssessModal
export default function NoteSections() {
  const section = (i, children) => <section data-section key={i}><h2>{SECTIONS[i]}</h2>{children}</section>
  return (
    <>
          {section(0, <div className="nm-group"><Liveness /></div>)}
          {section(1, <div className="nm-group">
            <div className="nm-step">
              <h3>Print agreement slip</h3>
              <div className="nm-step__row">
                <Radios label="Language" name="language" options={['English', 'Filipino']} value="English" keep />
                <button type="button" className="nm-btn" onClick={() => window.print()}><PrinterIcon />Print Slip</button>
              </div>
            </div>
            <div className="nm-step">
              <h3>Verify patient identity</h3>
              <Liveness />
            </div>
          </div>)}
          {section(2, <>
<div className="nm-group">
            <h3>Health History</h3>
            <p className="nm-hint">Select the checkbox(es) if the patient has the following:</p>
            <Conditions group="health" filled={{ Allergy: 'Dust and pollen' }} />
</div>
<div className="nm-group">
<h3>Surgical History</h3>
            <Radios label="Does the patient had any medical procedure or surgery?" name="surgery" options={['Yes', 'No']} value="No" />
            <Surgeries />
</div>
<div className="nm-group">
            <h3>Family History</h3>
            <Radios label="Does the patient have knowledge of the family's history of significant medical illness?" name="family-known" options={['Yes', 'No']} value="Yes" />
            <p className="nm-hint">Select the checkbox(es) if the patient's family member has the following:</p>
            <Conditions group="family" filled={{ Hypertension: '150/95' }} />
</div>
<div className="nm-group">
            <h3>Personal/Social History</h3>
            <Radios label="Smoking" name="smoking" options={['Does not smoke', 'Current Smoker', 'Quit Smoking']} value="Does not smoke" />
            <Text label="Number of of packs per year" />
            <Text label="Approximate Packs/day" />
            <Text label="If former smoker, when did you quit?:" />
            <fieldset className="nm-field"><legend>Other Tobacco</legend><div className="nm-four">{['Pipe', 'Cigar', 'Snuff', 'Chew'].map((v) => <Check key={v} label={v} name="tobacco" />)}</div></fieldset>
            <Radios label="Alcohol Use" name="alcohol" options={['Does not drink alcohol', 'Drinks alcohol', 'Quit drinking']} value="Quit drinking" />
            <Text label="Number of bottles consumed per day" />
            <Radios label="Is the patient an illicit drug user?" name="drugs" options={['Yes', 'No']} value="No" />
            <Radios label="Is the patient sexually active?" name="active" options={['Yes', 'No']} value="Yes" />
</div>
<div className="nm-group">
            <h3>Immunizations</h3>
            {VACCINES.map(([title, cols, on]) => (
              <fieldset className="nm-field" key={title}><legend>{title}</legend>
                <div className="nm-four">{cols.map((col, i) => <div key={i}>{col.map((v) => <Check key={v} label={v} name={title} on={on.includes(v)} />)}</div>)}</div>
              </fieldset>
            ))}
            <Text label="Others, specify" area />
</div>
<div className="nm-group">
            <h3>Menstrual History (if Applicable)</h3>
            <Radios label="Does the patient had any menstrual history?" name="menses" options={['Yes', 'No']} value="No" />
            <Text label="Age of First Menstruation (Menarche)" />
            <Text label="Date of Last Menstrual Period" type="date" />
            <Text label="Duration of Menstrual Period in Number of Days" />
            <Text label="Interval/Cycle of Menstruation in Number of Days" />
            <Text label="Number of Pads/Napkins Used per Day during Menstruation" />
            <Text label="Age of First Sexual Intercourse" />
            <Text label="Birth control method used" />
            <Question label="Is the patient menopause?">
              <RadioChip name="menopause" value="Yes" hint="Enter Age of Menopause" />
              <label className="nm-opt"><input type="radio" name="menopause" value="No" />No</label>
            </Question>
</div>
<div className="nm-group">
            <h3>Pregnancy History (if Applicable)</h3>
            <Radios label="Does the patient had any history of pregnancy?" name="pregnancy" options={['Yes', 'No']} />
            <Text label="Total Number of Pregnancies" />
            <Text label="Number of Births" />
            <Delivery />
            {['Full Term Pregnancy', 'Premature Pregnancy', 'Abortion', 'Living Children'].map((l) => <Text key={l} label={`Number of ${l}`} />)}
            <Radios label="Has the patient ever experienced pregnancy-induced hypertension (pre-eclampsia) during any of her pregnancies?" name="preeclampsia" options={['Yes', 'No']} />
            <Radios label="Has the patient had access to family planning counseling?" name="counseling" options={['Yes', 'No']} />
</div>
          </>)}
          {section(3, <PhysicalExam />)}
          {section(4, <Findings />)}
          {section(5, <NcdAssessment />)}
          {section(6, <AdditionalForms />)}
    </> 
  )
}   