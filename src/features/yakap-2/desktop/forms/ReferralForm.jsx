import { useState } from 'react'
import Dropdown from '../components/Dropdown'
import { Radios } from '../components/NoteFields'
import './OptometryForm.css'

const SPECIALIST = 'Refer to Specialist'
const PRIMARY = 'Refer to other Primary Care Services'
const HOSPICE = 'Others: Hospice'

// Ilagay dito ang totoong listahan
const AREAS = []
const SPECIALISTS = []
const FACILITIES = []

function Search({ label, name, options }) {
  const [value, setValue] = useState('')
  return (
    <div className="nm-field">
      <span>{label}</span>
      <Dropdown searchable label={label} name={name} placeholder="Select or Search..." options={options} value={value} onChange={setValue} />
    </div>
  )
}

const Input = ({ label, name }) => <label className="nm-field"><span>{label}</span><input name={name} /></label>

const Reason = ({ name }) => (
  <div className="nm-group">
    <div><label className="nm-field"><span>Reason for Referral</span><textarea name={name} placeholder="Provide any extra details regarding the referral..." /></label></div>
  </div>
)

export default function ReferralForm() {
  const [to, setTo] = useState('')
  return (
    <div className="or">
      <div className="or-two">
        <div className="nm-group">
          <div className="nm-field">
            <span>Refer to</span>
            <Dropdown label="Refer to" name="refer-to" value={to} options={[SPECIALIST, PRIMARY, HOSPICE]} onChange={setTo} />
          </div>
        </div>
        <div className="nm-group" style={to !== PRIMARY ? { display: 'none' } : undefined}>
          <div><Radios label="Choose a Primary Care Service" name="primary-service" options={['Cancer Screening', 'Optometry Services', 'Dental Services']} stacked /></div>
        </div>
      </div>

      {/* hidden, not removed, so answers stay */}
      <div hidden={to !== SPECIALIST}>
        <div className="or">
          <h3>Specialist Details</h3>
          <div className="nm-group">
            <h3>Specialist</h3>
            <div className="or-three">
              <Search label="Area of Specialization" name="specialist-area" options={AREAS} />
              <Search label="Specialist Name" name="specialist-name" options={SPECIALISTS} />
              <Input label="PAN of Specialist" name="specialist-pan" />
            </div>
          </div>
          <Reason name="specialist-reason" />
        </div>
      </div>


      <div hidden={to !== HOSPICE}>
        <div className="or">
          <h3>Referral Details</h3>
          <div className="or-two">
            {['Referring Facility', 'Referral Facility'].map((title) => (
              <div className="nm-group" key={title}>
                <h3>{title}</h3>
                <Search label="Facility Name" name={`hospice ${title} name`} options={FACILITIES} />
                <div><Input label="PAN of Referring Facility" name={`hospice ${title} PAN`} /></div>
              </div>
            ))}
          </div>
          <Reason name="hospice-reason" />
        </div>
      </div>
    </div>
  )
}