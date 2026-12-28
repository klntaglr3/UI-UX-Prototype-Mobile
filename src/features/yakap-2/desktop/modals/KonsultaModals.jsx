import { useEffect, useRef, useState } from 'react'
import { ChevronDownIcon, ChevronRightIcon, ExclamationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline'
import './NoteModal.css'
import './AssessModal.css'

function Shell({ title, sub, className, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className={`nm am ${className}`} aria-label={title} onClose={onClose}>
      <header className="nm-title">
        <div><h1>{title}</h1><p>{sub}</p></div>
        <button type="button" aria-label="Close" onClick={onClose}><XMarkIcon /></button>
      </header>
      {children}
    </dialog>
  )
}

export function IssuesModal({ member, onFix, onClose }) {
  const fixable = member.errors.filter((e) => e.field)
  return (
    <Shell className="yk-issues" title="Errors and warnings" sub={`${member.name} · PIN ${member.id}`} onClose={onClose}>
      <div className="yk-issues-body">
        {[...new Set(member.errors.map((e) => e.group))].map((group, i) => {
          const list = member.errors.filter((e) => e.group === group)
          return (
            <details key={group} open={i === 0}>
              <summary><span>{group}</span><b>{list.length}</b><ChevronDownIcon aria-hidden="true" /></summary>
              <ul>
                {list.map((e) => (
                  <li key={e.text}>
                    {e.field
                      ? <button type="button" onClick={() => onFix(e.field)}><ExclamationCircleIcon />{e.text}<em>Fix<ChevronRightIcon /></em></button>
                      : <p><ExclamationCircleIcon />{e.text}</p>}
                  </li>
                ))}
              </ul>
            </details>
          )
        })}
      </div>
      <footer className="nm-foot">
        <button type="button" className="nm-btn" onClick={onClose}>Close</button>
        {fixable.length > 0 && <button type="button" className="nm-btn nm-save" onClick={() => onFix(fixable[0].field)}>Fix first item</button>}
      </footer>
    </Shell>
  )
}

const VITALS = [['bp-systolic', 'Systolic (mmHg)'], ['bp-diastolic', 'Diastolic (mmHg)'], ['heart-rate', 'Heart rate (bpm)'], ['resp-rate', 'Respiratory rate (bpm)'], ['temperature', 'Temperature (°C)'], ['height', 'Height (cm)'], ['weight', 'Weight (kg)']]
const SYSTEMS = ['HEENT', 'Chest', 'Heart', 'Abdomen', 'Genitourinary', 'Rectal', 'Skin', 'Neuro']

export function ConsultModal({ member, focusField, onSave, onClose }) {
  const form = useRef(null)
  const [body, setBody] = useState({ height: '', weight: '' })
  const [missing, setMissing] = useState(0)
  const bmi = body.height > 0 && body.weight > 0 ? (body.weight / (body.height / 100) ** 2).toFixed(1) : ''

  useEffect(() => {
    const t = setTimeout(() => form.current.querySelector(`[name="${focusField || 'complaint'}"]`)?.focus(), 100)
    return () => clearTimeout(t)
  }, [])

  const submit = (e) => {
    e.preventDefault()
    const empty = [...form.current.querySelectorAll('[data-required]')].filter((el) => !el.value.trim())
    setMissing(empty.length)
    if (empty.length) return empty[0].focus()
    onSave(new FormData(form.current))
  }
  const field = (name, label, props = {}) => (
    <label className="nm-field" key={name}><span>{label} *</span><input name={name} data-required type="number" min="0" step="any" {...props} /></label>
  )
  const area = (name, label) => <label className="nm-field"><span>{label} *</span><textarea name={name} data-required /></label>
  const select = (name, label, options) => (
    <label className="nm-field"><span>{label} *</span><select name={name} data-required defaultValue=""><option value="" disabled>Select...</option>{options.map((o) => <option key={o}>{o}</option>)}</select></label>
  )

  return (
    <Shell className="yk-consult" title="New consultation" sub={`${member.name} · PIN ${member.id}`} onClose={onClose}>
      <form ref={form} className="am-form" noValidate onSubmit={submit} onChange={() => setMissing(0)}>
        <div className="nm-body am-body">
          <section>
            <div className="nm-group"><h3>Complaint and history</h3>{area('complaint', 'Chief complaint')}{area('history', 'History of illness')}</div>
          </section>
          <section>
            <div className="nm-group">
              <h3>Vital signs</h3>
              {VITALS.map(([name, label]) => field(name, label, name in body ? { value: body[name], onChange: (e) => setBody({ ...body, [name]: e.target.value }) } : {}))}
              <label className="nm-field"><span>BMI (auto)</span><input name="bmi" value={bmi} readOnly /></label>
            </div>
          </section>
          <section>
            <div className="nm-group">
              <h3>Examination and plan</h3>
              {select('lab', 'Laboratory / imaging', ['CBC with platelet', 'Urinalysis', 'Chest X-ray', 'Sputum microscopy', 'OGTT', 'ECG'])}
              {select('findings', 'Pertinent findings (system)', SYSTEMS)}
              {field('diagnosis', 'Diagnosis', { type: 'text' })}
              {area('plan', 'Management plan')}
            </div>
          </section>
        </div>
        <footer className="nm-foot">
          {missing > 0 && <span role="alert">{missing} required {missing === 1 ? 'field is' : 'fields are'} missing.</span>}
          <button type="button" className="nm-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="nm-btn nm-save">Save consultation</button>
        </footer>
      </form>
    </Shell>
  )
}