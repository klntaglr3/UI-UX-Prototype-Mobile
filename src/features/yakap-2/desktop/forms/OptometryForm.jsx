import { useState } from 'react'
import { TrashIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline'
import { PlusIcon } from '@heroicons/react/20/solid'
import Dropdown from '../components/Dropdown'
import { Radios, Text } from '../components/NoteFields'
import './OptometryForm.css'

// Ilagay dito ang totoong listahan
const FACILITIES = []
const CODES = []
const SERVICES = []

function Search({ label, name, options }) {
  const [value, setValue] = useState('')
  return (
    <div className="nm-field">
      <span>{label}</span>
      <Dropdown searchable label={label} name={name} placeholder="Select or Search..." options={options} value={value} onChange={setValue} />
    </div>
  )
}

function Input({ label, name, placeholder }) {
  return <label className="nm-field"><span>{label}</span><input name={name} placeholder={placeholder} /></label>
}

function Area({ label, name, placeholder }) {
  return <label className="nm-field"><span>{label}</span><textarea name={name} placeholder={placeholder} /></label>
}

function Choice({ label, name, options, placeholder }) {
  const [choice, setChoice] = useState('')
  const [mode, setMode] = useState('Free Text')
  const [file, setFile] = useState('')
  return (
    <div className="nm-group">
      <div onChange={(e) => e.target.type === 'radio' && setChoice(e.target.value)}>
        <Radios label={label} name={name} options={options} stacked />
      </div>
      {/* hidden, not removed, so answers stay */}
      <div className="or-other" hidden={choice !== 'Others'}>
        <div className="or-toggle">
          {['Free Text', 'Upload'].map((m) => <button type="button" key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>{m}</button>)}
        </div>
        <div hidden={mode !== 'Free Text'}><Area label="Specify:" name={`${name} other`} placeholder={placeholder} /></div>
        <label className="or-drop" hidden={mode !== 'Upload'}>
          <CloudArrowUpIcon aria-hidden="true" />
          <span>{file || <><b>Browse files</b> or drag and drop them here.</>}</span>
          <input type="file" name={`${name} file`} onChange={(e) => setFile(e.target.files[0]?.name || '')} />
        </label>
      </div>
    </div>
  )
}

export default function OptometryForm() {
  const [services, setServices] = useState([1])
  return (
    <div className="or">
      <div className="nm-group">
        <div className="or-three"><Text label="Date of Referral" type="date" /></div>
      </div>

      <h3>Referral Details</h3>
      <div className="or-two">
        {['Referring Facility', 'Referral Facility'].map((title) => (
          <div className="nm-group" key={title}>
            <h3>{title}</h3>
            <Search label="Facility Name" name={`${title} name`} options={FACILITIES} />
            <div><Input label="PAN of Referring Facility" name={`${title} PAN`} /></div>
          </div>
        ))}
      </div>

      <div className="nm-group">
        <div className="or-three">
          <Search label="Referral Transaction Code" name="referral-code" options={CODES} />
          <Input label="Respectfully Referring Patient" name="referred-patient" placeholder="Juan Dela Cruz" />
          <Input label="For" name="referred-for" placeholder="St. Mary Medical Hospital" />
        </div>
        <div><Area label="Additional patient information, if any:" name="patient-info" placeholder="Provide a extra details for the given service..." /></div>
      </div>

      <div className="or-two">
        <Choice label="Reason for Referral" name="referral-reason" options={['Optometric Services', 'Others']} placeholder="Provide a Reason for Referral here..." />
        <Choice label="Vision Screening Result" name="vision-result" options={['Normal', 'Abnormal', 'Others']} placeholder="Provide a summary of the patient’s Visual Screening Result..." />
      </div>

      <div className="nm-group">
        <h3>Service Details</h3>
        {services.map((id, i) => (
          <div className="or-service" key={id}>
            {i > 0 && <hr />}
            <div className="or-row">
              <Search label="Service rendered to the client" name={`service-${id}`} options={SERVICES} />
              <Text label="Date Done" name={`service-${id} date`} type="date" />
              <button type="button" className="or-del" aria-label="Remove service" onClick={() => setServices(services.filter((x) => x !== id))}><TrashIcon /></button>
            </div>
            <Area label="Remarks" name={`service-${id} remarks`} placeholder="Provide a extra details for the given service..." />
          </div>
        ))}
        <button type="button" className="nm-btn or-add" onClick={() => setServices([...services, Date.now()])}><PlusIcon />Add Service</button>
      </div>
    </div>
  )
}