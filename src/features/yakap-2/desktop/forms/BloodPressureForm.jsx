import { useState } from 'react'
import { Radios } from '../components/NoteFields'
import './BloodPressureForm.css'

const DAYS = [1, 2, 3, 4, 5, 6, 7]
const PLACES = ['Clinic-based Measurement', 'Home-based Measurement']
const HEAD = ['Day', 'Location', 'After medication', 'AM (mmHg)', 'PM (mmHg)']

const addDays = (iso, n) => {
  if (!iso) return ''
  const d = new Date(`${iso}T00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

function Reading({ day, time }) {
  return (
    <div className="bp-cell" data-label={`${time} (mmHg)`}>
      <div className="bp-pair">
        {['Systolic', 'Diastolic'].map((type) => (
          <input key={type} type="number" min="0" placeholder={type.slice(0, 3)} name={`bp-${day} ${time} ${type}`} aria-label={`Day ${day} ${time} ${type}`} />
        ))}
      </div>
    </div>
  )
}

export default function BloodPressureForm() {
  const [range, setRange] = useState({ from: '', to: '' })

  return (
    <div className="bp">
      <div className="nm-group">
        <h3>One-Week BP Monitoring</h3>
        <div className="bp-range">
          <label className="nm-field"><span>From</span>
            <input type="date" name="bp From" value={range.from} onChange={(e) => setRange({ from: e.target.value, to: addDays(e.target.value, 6) })} />
          </label>
          <label className="nm-field"><span>To</span>
            <input type="date" name="bp To" min={range.from} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
          </label>
        </div>

        <div className="bp-table">
          <div className="bp-row bp-head" aria-hidden="true">{HEAD.map((h) => <span key={h}>{h}</span>)}</div>
          {DAYS.map((day) => (
            <div className="bp-row" role="group" aria-label={`Day ${day}`} key={day}>
              <b>Day {day}</b>
              <div className="bp-cell bp-choice" data-label="Location">
                <Radios label={`Day ${day} location`} name={`bp-${day} location`} options={PLACES} format={(o) => o.split('-')[0]} stacked />
              </div>
              <div className="bp-cell bp-choice" data-label="After medication">
                <Radios label={`Day ${day} taken after medication`} name={`bp-${day} medication`} options={['Yes', 'No']} stacked />
              </div>
              <Reading day={day} time="AM" />
              <Reading day={day} time="PM" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}


