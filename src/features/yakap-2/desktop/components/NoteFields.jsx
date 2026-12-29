import { createContext, useContext, useId, useState } from 'react'

// true = new form: ignore the sample values
export const Blank = createContext(false)
// sex ng pasyente: nakatago sa lalaki ang mga pambabae lang
export const PatientSex = createContext('')
const FEMALE_ONLY = new Set([
  'Urine HCG Pregnancy Test', 'Pap Smear Cytology', 'Pap Smear Cytology (Cervical)', 'Visual Inspection with Acetic Acid (VIA)',
  'Cervical dilatation', 'Uterine contraction', 'OB-Gyne Form',
])
export function useForSex() {
  const male = useContext(PatientSex) === 'Male'
  return { male, only: (list) => (male ? list.filter((x) => !FEMALE_ONLY.has(x)) : list) }
}
// click ulit sa naka-select na chip para matanggal
export const clearable = {
  onPointerDown: (e) => { e.target.dataset.was = e.target.checked },
  onClick: (e) => {
    if (e.target.dataset.was === 'true') e.target.checked = false
    delete e.target.dataset.was
  },
}
// A question with its choices. Yes/No questions can sit on one row (.nm-q) unless `stacked`.
export function Question({ label, stacked, children }) {
  const id = useId()
  return (
    <div className={`nm-field ${stacked ? '' : 'nm-q'}`} role="radiogroup" aria-labelledby={id}>
      <span id={id}>{label}</span>
      <div className="nm-inline">{children}</div>
    </div>
  )
}

export const Radios = ({ label, name, options, value, keep, stacked, format }) => {
  const blank = useContext(Blank) && !keep
  return (
    <Question label={label} stacked={stacked || !options.includes('Yes')}>
      {options.map((o) => <label className="nm-opt" key={o}><input type="radio" name={name} value={o} defaultChecked={!blank && o === value} {...(keep ? {} : clearable)} />{format ? format(o) : o}</label>)}
    </Question>
  )
}

export const Text = ({ label, name = label, type = 'text', area, value: sample }) => {
  const value = useContext(Blank) ? undefined : sample
  return (
  <label className="nm-field"><span>{label}</span>{area ? <textarea name={name} rows="2" defaultValue={value} /> : <input type={type} name={name} defaultValue={value} />}</label>
  )
}

// A radio that carries a yellow "specify" box; typing in the box selects the radio
export function RadioChip({ name, value, hint, initial }) {
  const blank = useContext(Blank)
  const pick = (e) => { if (e.target.value) e.target.parentElement.querySelector('input[type=radio]').checked = true; e.target.classList.toggle('is-filled', !!e.target.value) }
  return (
    <span className="nm-opt">
      <label className="nm-opt"><input type="radio" name={name} value={value} defaultChecked={!blank && initial} {...clearable} />{value}</label>
      <textarea className="nm-remarks" aria-label={hint} name={hint} placeholder={`${hint}...`} rows="3" onChange={pick} />
    </span>
  )
}

// A checkbox with an optional yellow "specify" box
export function Condition({ group, label, hint, initial: sample }) {
  const blank = useContext(Blank)
  const initial = blank ? undefined : sample
  const [on, setOn] = useState(initial !== undefined)
  const [text, setText] = useState(initial || '')
  return (
    <div className="nm-opt">
      <label className="nm-opt"><input type="checkbox" name={group} value={label} checked={on} onChange={(e) => setOn(e.target.checked)} />{label}</label>
      {hint && <input className={`nm-chip ${text ? 'is-filled' : ''}`} aria-label={`${label}: ${hint}`} name={`${group} ${label}`} placeholder={hint}
        size={Math.max((text || hint).length, 3)} disabled={blank && !on} value={text} onChange={(e) => { setText(e.target.value); if (e.target.value) setOn(true) }} />}
    </div>
  )
}