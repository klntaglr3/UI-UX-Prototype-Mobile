import { useState } from 'react'
import './VitalsIntake.css'

/* label, key, unit, min, max */
const VITALS = [
  ['Heart Rate', 'hr', 'BPM', 30, 250],
  ['Respiration Rate', 'resp', 'BrPM', 5, 60],
]

function ManualEntry({ onSave }) {
  const [v, setV] = useState({ hr: '', resp: '' })
  const [tried, setTried] = useState(false)
  const bad = (key, min, max) => !v[key] || +v[key] < min || +v[key] > max

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    if (VITALS.some(([, key, , min, max]) => bad(key, min, max))) return
    onSave({ hr: +v.hr, resp: +v.resp, source: 'manual' })
  }

  return (
    <form className="ap-form vi-page" noValidate onSubmit={submit}>
      <div className="ap-scroll">
        <section className="ap-card" aria-labelledby="vi-manual-title">
          <header className="ap-card__head">
            <div>
              <h2 id="vi-manual-title">Type the results</h2>
              <p>Count or measure, then type the numbers below.</p>
            </div>
          </header>

          <div className="ap-fields">
            {VITALS.map(([label, key, unit, min, max]) => {
              const error = tried && bad(key, min, max)
              return (
                <div className="ap-field" key={key}>
                  <label className="ap-label" htmlFor={`vi-${key}`}>
                    {label} ({unit})<span className="ap-req" aria-hidden="true">*</span>
                  </label>
                  <input id={`vi-${key}`} className={`ap-input${error ? ' is-invalid' : ''}`}
                    inputMode="numeric" maxLength={3} autoComplete="off" value={v[key]}
                    placeholder={key === 'hr' ? 'Example: 72' : 'Example: 16'}
                    aria-invalid={error || undefined} aria-describedby={error ? `vi-${key}-err` : undefined}
                    onChange={(e) => setV((s) => ({ ...s, [key]: e.target.value.replace(/\D/g, '') }))} />
                  {error && <div className="ap-msg" id={`vi-${key}-err`} role="alert"><span className="ap-msg__err">Enter a number from {min} to {max}.</span></div>}
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <footer className="ap-actions">
        <button type="submit" className="ap-btn ap-btn--primary">Save</button>
      </footer>
    </form>
  )
}
export default function VitalsIntake({ onDone }) {
  return <ManualEntry onSave={onDone} />
}
