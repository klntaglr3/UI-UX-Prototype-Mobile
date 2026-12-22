import { useState } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'
import { PlusIcon } from '@heroicons/react/20/solid'
import { Radios } from '../components/NoteFields'
import './BloodPressureForm.css'

function Reading({ time, name }) {
  return (
    <fieldset className="nm-field">
      <legend>{time} Measurement <i>(mmHg)</i></legend>
      <div className="bp-pair">
        {['Systolic', 'Diastolic'].map((type) => (
          <label className="bp-in" key={type}>
            <input type="number" min="0" name={`${name} ${time} ${type}`} aria-label={`${time} ${type}`} />
            <span>{type}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default function BloodPressureForm() {
  const [days, setDays] = useState([{ id: 1, date: '' }])
  const dates = days.map((d) => d.date).filter(Boolean).sort()
  const setDate = (id, date) => setDays(days.map((d) => (d.id === id ? { ...d, date } : d)))

  return (
    <div className="bp">
      <div className="nm-group">
        <div className="bp-range">
          {[['From', dates[0]], ['To', dates[dates.length - 1]]].map(([label, value]) => (
            <label className="nm-field" key={label}><span>{label}</span><input type="date" name={`bp ${label}`} value={value || ''} readOnly /></label>
          ))}
        </div>
      </div>

      {days.map((d, i) => (
        <div className="nm-group" key={d.id}>
          <div className="bp-head">
            <h3>Day {i + 1}</h3>
            <button type="button" className="bp-del" aria-label={`Remove Day ${i + 1}`} onClick={() => setDays(days.filter((x) => x.id !== d.id))}><TrashIcon /></button>
          </div>
          <div className="bp-top">
            <Radios label="Location" name={`bp-${d.id} location`} options={['Clinic-based Measurement', 'Home-based Measurement']} />
            <Radios label="Measurement Taken After Medication" name={`bp-${d.id} medication`} options={['Yes', 'No']} stacked />
            <label className="nm-field"><span>Date</span><input type="date" name={`bp-${d.id} date`} value={d.date} onChange={(e) => setDate(d.id, e.target.value)} /></label>
          </div>
          <div className="bp-readings">
            <Reading time="AM" name={`bp-${d.id}`} />
            <Reading time="PM" name={`bp-${d.id}`} />
          </div>
        </div>
      ))}

      <button type="button" className="nm-btn bp-add" onClick={() => setDays([...days, { id: Date.now(), date: '' }])}><PlusIcon />Add Day</button>
    </div>
  )
}