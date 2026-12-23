import { useState } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'
import { PlusIcon } from '@heroicons/react/20/solid'
import { CloudArrowUpIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { Radios, Text } from '../components/NoteFields'
import './OptometryForm.css'
import './EyeHealthForm.css'

const EYES_RL = [['OD', 'Right Eye'], ['OS', 'Left Eye']]
const ACUITY_EYES = [...EYES_RL, ['OU', 'Both Eyes']]
const ACUITY = ['No Correction', 'With Correction']
const REFRACTION = ['PD', 'S', 'C', 'AX']
const HISTORY = ['Ocular History', 'Pertinent Medical History']
const EXAMS = ['Eye Exams (Internal, External, Binocular Vision, Ocular Motility, and Accommodation)', 'Color Vision (Ishihara Color Vision Test)', 'Ocular Vision and Systemic Assessment', 'Supplementary Tests']
const VISIT = ['Complaint', 'Pertinent History', 'Pertinent Eye Exam', 'Assessment/Diagnosis', 'Treatment Plan', 'Advise']
const DOCTOR = ['Name of Attending Doctor', 'License No. of Attending Doctor', 'PhilHealth Accreditation Number of Attending Doctor']

const Area = ({ label, name }) => <div><Text label={label} name={`eye ${name}`} area /></div>

// same upload / free text pattern as the Optometry Referral form
function TextOrUpload({ title }) {
  const [mode, setMode] = useState('Free Text')
  const [files, setFiles] = useState('')
  return (
    <div className="nm-group eh-choice">
      <h3>{title}</h3>
      <div className="or-toggle">
        {['Free Text', 'Upload'].map((m) => <button type="button" key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>{m}</button>)}
      </div>
      {/* hidden, not removed, so answers stay */}
      <div hidden={mode !== 'Free Text'}><textarea className="eh-text" name={`eye ${title}`} aria-label={title} placeholder="Enter details..." /></div>
      <label className="or-drop" hidden={mode !== 'Upload'}>
        <CloudArrowUpIcon aria-hidden="true" />
        <span>{files || <><b>Browse files</b> or drag and drop them here.</>}</span>
        <input type="file" multiple name={`eye ${title} file`} aria-label={`${title} files`} onChange={(e) => setFiles([...e.target.files].map((f) => f.name).join(', '))} />
      </label>
    </div>
  )
}

// type, then Enter or Add
function AddList({ title }) {
  const [items, setItems] = useState([])
  const [text, setText] = useState('')
  const add = () => {
    const value = text.trim()
    if (value && !items.includes(value)) setItems([...items, value])
    setText('')
  }
  return (
    <div className="nm-group">
      <h3>{title}</h3>
      <div className="eh-add">
        <label className="nm-field"><span>Add {title.toLowerCase()}</span>
          <input name={`eye ${title} draft`} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        </label>
        <button type="button" className="nm-btn" onClick={add}><PlusIcon />Add</button>
      </div>
      <div>
        {items.map((item) => (
          <div className="af-row" key={item}>
            <span>{item}</span>
            <input type="hidden" name={`eye ${title}`} value={item} />
            <button type="button" className="or-del" aria-label={`Remove ${item}`} onClick={() => setItems(items.filter((x) => x !== item))}><XMarkIcon width="20" height="20" /></button>
          </div>
        ))}
        {!items.length && <p className="nm-hint">Nothing added yet.</p>}
      </div>
    </div>
  )
}

// rows = eyes, columns = measurements
function Grid({ title, eyes, columns }) {
  return (
    <div className="nm-group">
      <h3>{title}</h3>
      <div className="eh-scroll">
      <table className="eh-table" aria-label={title}>
        <thead>
          <tr><th scope="col">Eye</th>{columns.map((c) => <th scope="col" key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {eyes.map(([code, side]) => (
            <tr key={code}>
              <th scope="row">{code} <small>{side}</small></th>
              {columns.map((c) => <td key={c}><input name={`eye ${title} ${code} ${c}`} aria-label={`${title}, ${side}, ${c}`} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  )
}

export default function EyeHealthForm() {
  const [visits, setVisits] = useState([1])
  const [diagnoses, setDiagnoses] = useState([])
  const [referrer, setReferrer] = useState('')
  // onClick din, para mawala ang input kapag in-unselect
  const track = ({ target: t }) => {
    if (t.type === 'radio') setReferrer(t.checked ? t.value : '')
  }
  const drop = (id) => {
    if (window.confirm('Remove this diagnosis? Its answers will be cleared.')) setDiagnoses(diagnoses.filter((x) => x !== id))
  }
  const remove = (id) => {
    if (window.confirm('Remove this follow-up visit? Its answers will be cleared.')) setVisits(visits.filter((x) => x !== id))
  }

  return (
    <div className="or">
      <div className="nm-group">
        <h3>Client Information</h3>
        <div className="or-three">
          <Text label="PhilHealth Konsulta Package Provider (if applicable)" name="eye provider" />
          <Text label="Name of Eye Doctor/Optometrist" name="eye doctor" />
          <Text label="Date of First Visit" name="eye first-visit" type="date" />
        </div>
        <div onChange={track} onClick={track}>
          <Radios label="Referred by" name="eye referred-by" options={['Konsulta Provider', 'School', 'Others']} stacked />
        </div>
        {(referrer === 'School' || referrer === 'Others') && (
          <div><Text key={referrer} label={referrer === 'School' ? 'Specify school' : 'Please specify'} name={`eye referred-by ${referrer}`} /></div>
        )}
      </div>

      <h3>General Medical History</h3>
      <div className="nm-group">
        <Area label="Reason for Visit/Chief Complaint" name="complaint" />
      </div>
      <div className="or-two">
        {HISTORY.map((title) => <TextOrUpload key={title} title={title} />)}
        <AddList title="Visual Needs" />
        <AddList title="Prescription" />
      </div>

      <h3>Eye/Vision Exam *</h3>
      <div className="or-two">
        {EXAMS.map((title) => <TextOrUpload key={title} title={title} />)}
      </div>

      <Grid title="Visual Acuity" eyes={ACUITY_EYES} columns={ACUITY} />
      <Grid title="Refraction" eyes={EYES_RL} columns={REFRACTION} />

      <div className="nm-group">
        <h3>Diagnosis/Assessment and Treatment/Plan *</h3>
        {!diagnoses.length && <p className="nm-hint">No diagnoses added yet.</p>}
        {diagnoses.map((id, i) => (
          <div className="or eh-visit" key={id} role="group" aria-label={`Diagnosis ${i + 1}`}>
            <div className="eh-head">
              <h4>Diagnosis {i + 1}</h4>
              <button type="button" className="or-del" aria-label={`Remove diagnosis ${i + 1}`} onClick={() => drop(id)}><TrashIcon /></button>
            </div>
            <div className="or-two">
              <Area label="Diagnosis/Assessment" name={`dx-${id} diagnosis`} />
              <Area label="Treatment/Plan" name={`dx-${id} plan`} />
            </div>
          </div>
        ))}
        <button type="button" className="nm-btn or-add" onClick={() => setDiagnoses([...diagnoses, Date.now()])}><PlusIcon />Add Diagnosis</button>
      </div>

      <div className="nm-group">
        <h3>Accomplished By</h3>
        <div className="or-two">
          {['Printed Name', 'Designation', 'License No.', 'PhilHealth Accreditation Number'].map((label) => <Text key={label} label={label} name={`eye signatory ${label}`} />)}
        </div>
      </div>

      <div className="nm-group">
        <h3>Follow-up Visits</h3>
        {visits.map((id, i) => (
          <div className="or eh-visit" key={id} role="group" aria-label={`Visit ${i + 1}`}>
            <div className="eh-head">
              <h4>Visit {i + 1}</h4>
              {visits.length > 1 && <button type="button" className="or-del" aria-label={`Remove visit ${i + 1}`} onClick={() => remove(id)}><TrashIcon /></button>}
            </div>
            <div className="or-two">
              <Text label="Examination Date" name={`eye visit-${id} date`} type="date" />
            </div>
            <div className="or-two">
              {VISIT.map((label) => <Area key={label} label={label} name={`visit-${id} ${label}`} />)}
            </div>
            <div className="or-three">
              {DOCTOR.map((label) => <Text key={label} label={label} name={`eye visit-${id} ${label}`} />)}
            </div>
          </div>
        ))}
        <button type="button" className="nm-btn or-add" onClick={() => setVisits([...visits, Date.now()])}><PlusIcon />Add Follow-up Visit</button>
      </div>
    </div>
  )
}