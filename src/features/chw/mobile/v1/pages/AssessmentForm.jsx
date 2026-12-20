import { useEffect, useRef, useState } from 'react'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'

function CheckMark({ small }) {
  return (
    <svg className={`ap-checkmark${small ? ' ap-checkmark--sm' : ''}`} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="M7.5 12.5l3 3L16.5 9.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const MAX = { history: 500, notes: 300, other: 60 }

/* Sample lists lang. Palitan ng listahan ng clinical team. */
const FIELDS = [
  { key: 'complaint', label: 'Chief Complaint', required: true, single: true, options: ['Headache', 'Fever', 'Cough', 'Colds', 'Stomach pain', 'Dizziness', 'Chest pain', 'Difficulty breathing'] },
  { key: 'history', label: 'History of Present Illness', required: true, placeholder: 'Describe onset, duration, and severity…' },
  { key: 'allergies', label: 'Known Allergies', required: true, options: ['None', 'Penicillin', 'Aspirin', 'Peanut', 'Shellfish', 'Latex'] },
  { key: 'medications', label: 'Current Medications', required: true, options: ['None', 'Losartan', 'Amlodipine', 'Metformin', 'Paracetamol', 'Salbutamol'] },
  { key: 'notes', label: 'Additional Clinical Notes', placeholder: 'Enter any additional observations…' },
]

const empty = (v) => !String(v || '').trim()
function PickSheet({ field, selected, onChange, onClose }) {
  const [other, setOther] = useState('')
  const [out, setOut] = useState(false)
  const [trigger] = useState(() => document.activeElement)
  const focusRef = useRef(null)
  const timer = useRef(null)
  const options = [...new Set([...field.options, ...selected])]
  const target = selected[0] ?? options[0]

  const close = () => {
    if (timer.current) return
    setOut(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220
    timer.current = setTimeout(() => { onClose(); trigger?.focus({ preventScroll: true }) }, wait)
  }
  const drag = useSheetDrag(close)

  useEffect(() => { focusRef.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const choose = (o) => {
    if (field.single) { onChange([o]); return close() }
    if (selected.includes(o)) return onChange(selected.filter((x) => x !== o))
    onChange(o === 'None' ? ['None'] : [...selected.filter((x) => x !== 'None'), o])
  }
  const add = () => {
    const text = other.trim()
    setOther('')
    if (text && !selected.includes(text)) choose(text)
  }

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={close} />
      <div className={`ap-sheet ap-sheet--pick as-sheet${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="as-pick-t">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <div className="ap-sheet__head">
          <h2 id="as-pick-t">{field.label}</h2>
          <button type="button" className="pl-round ap-sheet__x" aria-label="Close" onClick={close}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <div className="ap-pick">
          {options.map((o) => {
            const on = selected.includes(o)
            return (
              <button key={o} ref={o === target ? focusRef : null} type="button" className="ap-pick__row"
                aria-pressed={on} aria-current={on ? 'true' : undefined} onClick={() => choose(o)}>
                <span>{o}</span>
                {on && <CheckMark />}
              </button>
            )
          })}
        </div>

        <div className="as-other">
          <input className="ap-input" aria-label={`Other ${field.label}`} placeholder="Other, type here" maxLength={MAX.other}
            value={other} onChange={(e) => setOther(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())} />
          <button type="button" className="ap-btn ap-btn--ghost" onClick={add}>Add</button>
        </div>

        {!field.single && (
          <button type="button" className="ap-btn ap-btn--primary" onClick={() => { add(); close() }}>Done</button>
        )}
      </div>
    </div>
  )
}
export default function AssessmentForm({ values, onChange, onBack, onProceed }) {
  const [tried, setTried] = useState(false)
  const [picking, setPicking] = useState(null)

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    const first = FIELDS.find((f) => f.required && empty(values[f.key]))
    if (first) return document.getElementById(`as-${first.key}`)?.focus()
    onProceed()
  }

  return (
    <form className="ap-form" noValidate onSubmit={submit}>
      <div className="ap-scroll">

        <section className="ap-card" aria-labelledby="as-title">
          <header className="ap-card__head">
            <div>
              <h2 id="as-title">Consultation assessment</h2>
              <p>Record the patient’s concern and health details.</p>
            </div>
          </header>

          <div className="ap-fields">
            {FIELDS.map((f) => {
              const { key, label, required, options, placeholder } = f
              const error = tried && required && empty(values[key])
              const picked = options ? values[key] || [] : []
              const common = { id: `as-${key}`, 'aria-invalid': error || undefined, 'aria-describedby': error ? `as-${key}-err` : undefined }
              return (
                <div className="ap-field" key={key}>
                  <label className="ap-label" htmlFor={`as-${key}`}>
                    {label}
                    {required ? <span className="ap-req" aria-hidden="true">*</span> : <span className="ap-opt">Optional</span>}
                  </label>

                  {options && !f.single ? (
                    <div className={`ms__box${error ? ' is-invalid' : ''}`}>
                      <button type="button" {...common} aria-haspopup="dialog" className="ms__row ms__trigger" onClick={() => setPicking(f)}>
                        <span className="ms__ph">Select or add…</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                      </button>
                      {picked.length > 0 && (
                        <div className="ms__tags">
                          {picked.map((v) => (
                            <span key={v} className="ms__tag">
                              {v}
                              <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(key, picked.filter((x) => x !== v))}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : options ? (
                    <button type="button" {...common} aria-haspopup="dialog" onClick={() => setPicking(f)}
                      className={`ap-input ap-select${picked.length ? '' : ' is-placeholder'}${error ? ' is-invalid' : ''}`}>
                      <span>{picked.join(', ') || 'Select'}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
                    </button>
                  ) : (
                    <>
                      <textarea {...common} className={`ap-input${error ? ' is-invalid' : ''}`} rows={3} maxLength={MAX[key]}
                        required={required} placeholder={placeholder} value={values[key] || ''} onChange={(e) => onChange(key, e.target.value)} />
                      <div className="as-count">{(values[key] || '').length}/{MAX[key]}</div>
                    </>
                  )}

                  {error && <div className="ap-msg" id={`as-${key}-err`}><span className="ap-msg__err">{label} is required.</span></div>}
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <footer className="ap-actions">
        <button type="button" className="ap-btn ap-btn--ghost" onClick={onBack}>Back</button>
        <button type="submit" className="ap-btn ap-btn--primary">Proceed</button>
      </footer>

      {picking && (
        <PickSheet field={picking} selected={values[picking.key] || []}
          onChange={(next) => onChange(picking.key, next)} onClose={() => setPicking(null)} />
      )}
    </form>
  )
}