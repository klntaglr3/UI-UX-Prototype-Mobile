import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { versionPath } from '@/registry'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import confirmArt from '@/features/chw/_shared/assets/confirm.svg'
import errorArt from '@/features/chw/_shared/assets/error.svg'
import successArt from '@/features/chw/_shared/assets/success.svg'
import useSheetDrag from '../useSheetDrag'
import './AddPatient.css'

const DLG = {
  confirm: { title: 'Save Patient?', text: 'Are you sure you want to add this patient? Patient information will be added to the list.', ok: 'Yes, Save patient', cancel: 'Cancel' },
  discard: { title: 'Leave Without Saving?', text: 'Your changes will be lost if you leave this page.', ok: 'Yes, Leave', okTone: 'danger-solid', cancel: 'No, Stay' },
  success: { title: 'Patient Added!', text: 'Patient details are saved. Continue to measure vitals or view the new patient’s details.', ok: 'Measure Vitals', cancel: 'Go to Patient Details' },
}

/* ==================== OPTIONS (placeholder lists — palitan ng totoong listahan ninyo) ==================== */
const OPTIONS = {
  referral: ['Unknown', 'Walk-in', 'Physician referral', 'Barangay health worker', 'Self-referral'],
  suffix: ['', 'Jr.', 'Sr.', 'II', 'III', 'IV'],
  gender: ['Unknown', 'Male', 'Female', 'Non-binary', 'Other'],
  pronouns: ['Unknown', 'He/Him', 'She/Her', 'They/Them'],
  marital: ['Unknown', 'Single', 'Married', 'Widowed', 'Separated', 'Divorced'],
  type: ['Unknown', 'New', 'Existing'],
  ethnicity: ['Unknown', 'Tagalog', 'Cebuano', 'Ilocano', 'Igorot', 'Other'],
  languages: ['Filipino', 'English', 'Ilocano', 'Cebuano', 'Other'],
}

const DOC_TAGS = ['Birth certificate', 'Guardian ID', 'Consent form', 'Medical record', 'Other']
const fmtSize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

const INITIAL = {
  referral: 'Unknown', sss: '', sssNA: false, first: '', middle: '', last: '', suffix: '',
  dob: '', sex: 'Unknown', gender: 'Unknown', pronouns: 'Unknown',
  phone: '', email: '', marital: 'Unknown', type: 'Unknown',
  address: '', province: '', city: '', barangay: '', zip: '',
  height: '', weight: '', ethnicity: 'Unknown', languages: [],
}

const SECTIONS = [
  { id: 'personal', tab: 'Personal', title: 'Personal information', desc: 'Tell us about the patient so records stay accurate.', icon: 'user' },
  { id: 'contact', tab: 'Contact', title: 'Contact & status', desc: 'How to reach the patient and their current status.', icon: 'phone' },
  { id: 'address', tab: 'Address', title: 'Address', desc: 'Where the patient lives.', icon: 'pin' },
  { id: 'body', tab: 'Body', title: 'Body measurement', desc: 'Physical details to help track health and tailor clinical care.', icon: 'records' },
]

const LABELS = { sss: 'SSS number', first: 'First name', last: 'Last name', dob: 'Date of birth', email: 'Email', phone: 'Home number', zip: 'Zip code', height: 'Height', weight: 'Weight' }
const FIELD_ORDER = ['sss', 'first', 'last', 'dob', 'phone', 'email', 'zip', 'height', 'weight']

/* ==================== HELPERS ==================== */
const digits = (s) => s.replace(/\D/g, '')
const fmtSSS = (s) => { const d = digits(s).slice(0, 10); return [d.slice(0, 2), d.slice(2, 9), d.slice(9)].filter(Boolean).join('-') }
const todayISO = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const ageOf = (iso) => {
  if (!iso) return ''
  const d = new Date(iso), n = new Date()
  if (isNaN(d) || d > n) return ''
  let a = n.getFullYear() - d.getFullYear()
  const m = n.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a--
  return a
}

const validate = (v) => {
  const e = {}
  if (!v.sssNA) {
    if (!v.sss.trim()) e.sss = 'Enter the SSS number, or tick "Not available".'
    else if (digits(v.sss).length !== 10) e.sss = 'SSS number must be 10 digits.'
  }
  if (!v.first.trim()) e.first = 'First name is required.'
  if (!v.last.trim()) e.last = 'Last name is required.'
  if (v.dob && v.dob > todayISO()) e.dob = "Date of birth can't be in the future."
  if (v.phone && (digits(v.phone).length < 7 || digits(v.phone).length > 13)) e.phone = 'Enter a valid phone number.'
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Enter a valid email, e.g. name@example.com.'
  if (v.zip && !/^\d{4}$/.test(v.zip)) e.zip = 'Zip code must be 4 digits.'
  if (v.height && !(+v.height >= 30 && +v.height <= 250)) e.height = 'Enter a height between 30 and 250 cm.'
  if (v.weight && !(+v.weight >= 1 && +v.weight <= 500)) e.weight = 'Enter a weight between 1 and 500 kg.'
  return e
}

// Hugis na kailangan ng PatientList (Last, First Middle)
const toPatient = (v) => {
  const age = ageOf(v.dob)
  const mid = v.middle.trim()
  return {
    name: `${v.last.trim()}${v.suffix ? ` ${v.suffix}` : ''}, ${v.first.trim()}${mid ? ` ${mid}` : ''}`,
    sex: v.sex, age: age === '' ? '–' : age, status: 'Active', more: 0, tags: [], profile: v,
  }
}

/* ==================== SMALL PIECES ==================== */
const Icon = (props) => <SolarIcon focusable={false} {...props} />
const ART = { confirm: confirmArt, discard: errorArt, success: successArt }

function Field({ name, label, required, tag = 'Optional', error, hint, className = '', children }) {
  return (
    <div className={`ap-field ${className}`}>
      <label className="ap-label" htmlFor={`ap-${name}`}>
        {label}
        {required ? <span className="ap-req" aria-hidden="true">*</span> : <span className="ap-opt">{tag}</span>}
      </label>
      {children}
      <div className="ap-msg" id={`ap-${name}-msg`} aria-live="polite">
        {error ? <span className="ap-msg__err">{error}</span> : hint ? <span className="ap-msg__hint">{hint}</span> : null}
      </div>
    </div>
  )
}

function FieldSelect({ name, label, value, options, muted, onOpen }) {
  return (
    <button
      type="button"
      id={`ap-${name}`}
      className={`ap-input ap-select${muted ? ' is-placeholder' : ''}`}
      aria-haspopup="dialog"
      aria-describedby={`ap-${name}-msg`}
      onClick={(e) => onOpen({ name, label, options }, e.currentTarget)}
    >
      <span>{value || 'None'}</span>
      <Icon name="down" size={20} />
    </button>
  )
}

function FormSection({ section, index, register, children }) {
  return (
    <section className="ap-card" ref={register(section.id)} aria-labelledby={`ap-h-${section.id}`} style={{ '--i': index }}>
      <header className="ap-card__head">
        <div>
          <h2 id={`ap-h-${section.id}`}>{section.title}</h2>
          <p>{section.desc}</p>
        </div>
      </header>
      <div className="ap-fields">{children}</div>
    </section>
  )
}

function CheckMark({ small }) {
  return (
    <svg className={`ap-checkmark${small ? ' ap-checkmark--sm' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

function ConfirmSheet({ kind, title, text, ok, okTone = 'primary', cancel, busy, busyLabel = 'Saving…', out, okRef, onOk, onCancel, closeOnScrim = true }) {
  const drag = useSheetDrag(onCancel)
  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={closeOnScrim ? onCancel : undefined} />
      <div className={`ap-sheet ap-sheet--dialog${drag.cls}`} style={drag.sheetStyle} role="alertdialog" aria-modal="true" aria-labelledby="ap-dlg-t" aria-describedby="ap-dlg-d">
        <span className="ap-sheet__grab" aria-hidden="true" {...(!busy ? drag.handlers : {})} />
        {ART[kind] && <img className="ap-dlg__art" src={ART[kind]} alt="" />}
        <h2 id="ap-dlg-t">{title}</h2>
        <p id="ap-dlg-d">{text}</p>
        <button ref={okRef} type="button" className={`ap-btn ap-btn--${okTone}`} disabled={busy} aria-busy={busy} onClick={onOk}>
          {busy ? <><i className="ap-spin" />{busyLabel}</> : ok}
        </button>
        {cancel && <button type="button" className="ap-btn ap-btn--ghost" disabled={busy} onClick={onCancel}>{cancel}</button>}
      </div>
    </div>
  )
}

function CheckGrid({ options, value, onChange, selectAll = false, columns = 2, label }) {
  const allOn = options.length > 0 && options.every((option) => value.includes(option))
  const toggle = (option) => onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option])

  return (
    <div className="cg" role="group" aria-label={label} style={{ '--cols': columns }}>
      {selectAll && (
        <label className={`cg__opt cg__opt--all${allOn ? ' is-on' : ''}`}>
          <input type="checkbox" checked={allOn} onChange={() => onChange(allOn ? [] : [...options])} />
          <span className="cg__txt"><i className="fi fi-rs-list" aria-hidden="true" />Select all that applies</span>
          <span className="cg__box" aria-hidden="true" />
        </label>
      )}
      {options.map((option) => (
        <label key={option} className={`cg__opt${value.includes(option) ? ' is-on' : ''}`}>
          <input type="checkbox" checked={value.includes(option)} onChange={() => toggle(option)} />
          <span className="cg__txt">{option}</span>
          <span className="cg__box" aria-hidden="true" />
        </label>
      ))}
    </div>
  )
}

/* ==================== SCREEN ==================== */
export default function AddPatient() {
  const navigate = useNavigate()
  const ctx = useOutletContext()
  const [v, setV] = useState(INITIAL)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [dlg, setDlg] = useState(null) // null | 'confirm' | 'discard' | 'success'
  const [dlgOut, setDlgOut] = useState(false)
  const [picker, setPicker] = useState(null)
  const [pickerOut, setPickerOut] = useState(false)
  const [step, setStep] = useState('form') // 'form' | 'docs'
  const [docs, setDocs] = useState([])
  const [docsTried, setDocsTried] = useState(false)
  const fileInput = useRef(null)
  const scroller = useRef(null)
  const secs = useRef({})
  const keep = useRef(null)
  const pickRef = useRef(null)
  const trigger = useRef(null)
  const timers = useRef([])

  const errors = useMemo(() => validate(v), [v])
  const show = (n) => ((touched[n] || submitted) ? errors[n] : undefined)
  const errList = FIELD_ORDER.filter((k) => errors[k])
  const dirty = JSON.stringify(v) !== JSON.stringify(INITIAL)
  const age = ageOf(v.dob)
  const minor = age !== '' && age <= 17

  const addFiles = (e) => {
    const next = [...e.target.files].map((f) => ({ id: `${Date.now()}-${Math.random()}`, name: f.name, size: f.size, tag: '', other: '' }))
    setDocs((d) => [...d, ...next])
    e.target.value = ''
  }
  const patchDoc = (id, patch) => setDocs((d) => d.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const removeDoc = (id) => setDocs((d) => d.filter((x) => x.id !== id))
  const docMissing = (d) => !d.tag || (d.tag === 'Other' && !d.other.trim())
  const submitDocs = (e) => {
    e.preventDefault()
    if (saving || leaving) return
    setDocsTried(true)
    if (docs.some(docMissing)) return
    setDlg('confirm')
  }


  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { if (dlg) keep.current?.focus({ preventScroll: true }) }, [dlg])
  useEffect(() => { if (picker) pickRef.current?.focus({ preventScroll: true }) }, [picker])

  /* ----- handlers ----- */
  const set = (e) => {
    const { name, value } = e.target
    const clean =
      name === 'sss' ? fmtSSS(value) :
      name === 'zip' ? digits(value).slice(0, 4) :
      name === 'height' || name === 'weight' ? value.replace(/[^\d.]/g, '') : value
    setV((s) => ({ ...s, [name]: clean }))
  }
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }))
  const bind = (name) => ({
    id: `ap-${name}`, name, value: v[name], onChange: set, onBlur: blur,
    'aria-invalid': show(name) ? 'true' : undefined, 'aria-describedby': `ap-${name}-msg`,
  })
  const ic = (name) => `ap-input${show(name) ? ' is-invalid' : ''}`
  const focusField = (name) => {
    const el = document.getElementById(`ap-${name}`)
    if (!el) return
    const s = scroller.current
    const top = el.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop - 32
    s.scrollTo({ top, behavior: reduce() ? 'auto' : 'smooth' })
    el.focus({ preventScroll: true })
  }

  const leave = () => {
    setLeaving(true)
    timers.current.push(setTimeout(() => navigate(versionPath('/patients')), reduce() ? 0 : 340))
  }
  const requestClose = () => {
    if (saving || leaving || dlg) return
    if (step === 'docs') return setStep('form')
    dirty ? setDlg('discard') : leave()
  }

  const submit = (e) => {
    e.preventDefault()
    if (saving || leaving) return
    setSubmitted(true)
    if (errList.length) { focusField(errList[0]); return }
    if (minor) { setStep('docs'); return }
    setDlg('confirm')
  }

  const closeDlg = (after) => {
    setDlgOut(true)
    timers.current.push(setTimeout(() => { setDlg(null); setDlgOut(false); after?.() }, reduce() ? 0 : 220))
  }
  const save = () => {
    setSaving(true)
    timers.current.push(setTimeout(() => { setSaving(false); setDlg('success') }, 700))
  }
  const complete = (path) => closeDlg(() => {
    const patient = ctx?.addPatient?.(toPatient(v)) ?? toPatient(v)
    navigate(versionPath(path), { replace: true, state: { patient } })
  })
  const finish = () => complete('/patients/refer')
  const finishToDetails = () => complete('/patients/details')

  const reg = (id) => (el) => { secs.current[id] = el }
  const muted = (n) => v[n] === '' || v[n] === 'Unknown'

  const closePicker = () => {
    if (pickerOut) return
    setPickerOut(true)
    timers.current.push(setTimeout(() => { setPicker(null); setPickerOut(false) }, reduce() ? 0 : 220))
    trigger.current?.focus({ preventScroll: true })
  }
  const pickerDrag = useSheetDrag(closePicker)
  const openPicker = (cfg, el) => { pickerDrag.reset(); trigger.current = el; setPicker(cfg) }
  const choose = (o) => {
    if (picker.onChoose) picker.onChoose(o)
    else setV((s) => ({ ...s, [picker.name]: o }))
    closePicker()
  }
  const sel = (name, label) => (
    <FieldSelect name={name} label={label} value={v[name]} options={OPTIONS[name]} muted={muted(name)} onOpen={openPicker} />
  )

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') (picker ? closePicker() : dlg ? (dlg !== 'success' && !saving && closeDlg()) : requestClose()) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="ap-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={requestClose}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="ap-title">{step === 'docs' ? 'Upload Documents' : 'Add Patient'}</h1>
          <span className="pl-topbar__spacer" />
        </header>

        {step === 'docs' && (
          <form className="ap-form" noValidate onSubmit={submitDocs}>
            <div className="ap-scroll">
              <div className="ud-head">
                <span className="ud-eyebrow">Step 2 of 2</span>
                <h2 className="ud-title">Supporting documents</h2>
                <p className="ud-desc">Add the documents needed for a minor patient, then tag each file.</p>
              </div>
              <div className="ud-note" role="note">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
                <span>Examples: guardian ID, consent form, birth certificate.</span>
              </div>
              <section className="ap-card ud-card">
                <div className="ap-fields">
                  <input ref={fileInput} type="file" multiple hidden accept="image/*,.pdf" onChange={addFiles} />
                  <button type="button" className={`ud-drop${docs.length ? ' is-compact' : ''}`} onClick={() => fileInput.current?.click()}>
                    <span className="ud-drop__icon" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" /></svg>
                    </span>
                    <span className="ud-drop__txt">
                      <b>{docs.length ? 'Add more files' : 'Tap to upload'}</b>
                      <small>Images or PDF</small>
                    </span>
                  </button>

                  {docs.length > 0 && <div className="ud-count">Uploaded files <span className="pl-num">{docs.length}</span></div>}

                  {docs.map((d) => {
                    const noTag = docsTried && !d.tag
                    const noOther = docsTried && d.tag === 'Other' && !d.other.trim()
                    return (
                      <div className="ud-file" key={d.id}>
                        <div className="ud-file__head">
                          <span className="ud-file__icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5" /></svg></span>
                          <span className="ud-file__txt"><strong>{d.name}</strong><small className="pl-num">{fmtSize(d.size)}</small></span>
                          <button type="button" className="ud-x" aria-label={`Remove ${d.name}`} onClick={() => removeDoc(d.id)}>×</button>
                        </div>
                        <div className="ap-field">
                          <label className="ap-label" htmlFor={`ap-doctag-${d.id}`}>Tag<span className="ap-req" aria-hidden="true">*</span></label>
                          <button type="button" id={`ap-doctag-${d.id}`}
                            className={`ap-input ap-select${d.tag ? '' : ' is-placeholder'}${noTag ? ' is-invalid' : ''}`}
                            aria-haspopup="dialog"
                            onClick={(e) => openPicker({ name: 'doctag', label: 'Tag', options: DOC_TAGS, value: d.tag, onChoose: (o) => patchDoc(d.id, { tag: o }) }, e.currentTarget)}>
                            <span>{d.tag || 'Select tag'}</span>
                            <Icon name="down" size={20} />
                          </button>
                          {noTag && <div className="ap-msg"><span className="ap-msg__err">Choose a tag.</span></div>}
                        </div>
                        {d.tag === 'Other' && (
                          <div className="ap-field">
                            <label className="ap-label" htmlFor={`ap-docother-${d.id}`}>Specify document<span className="ap-req" aria-hidden="true">*</span></label>
                            <input id={`ap-docother-${d.id}`} className={`ap-input${noOther ? ' is-invalid' : ''}`} maxLength={40}
                              placeholder="e.g. School ID" value={d.other} onChange={(e) => patchDoc(d.id, { other: e.target.value })} />
                            {noOther && <div className="ap-msg"><span className="ap-msg__err">Enter the document type.</span></div>}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            </div>
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--ghost" onClick={() => setStep('form')}>Back</button>
              <button type="submit" className="ap-btn ap-btn--primary" disabled={saving} aria-busy={saving}>
                {saving ? <><i className="ap-spin" />Saving…</> : 'Save patient'}
              </button>
            </footer>
          </form>
        )}

        <form className="ap-form" noValidate hidden={step === 'docs'} onSubmit={submit}>
          <div className="ap-scroll" ref={scroller}>

            {/* Error summary */}
            {submitted && errList.length > 0 && (
              <div className="ap-summary" role="alert">
                <strong><Icon name="alert" size={18} />Fix {errList.length} {errList.length === 1 ? 'field' : 'fields'} to continue</strong>
                <ul>{errList.map((k) => <li key={k}><button type="button" onClick={() => focusField(k)}>{LABELS[k]}</button></li>)}</ul>
              </div>
            )}

            {/* ===== Personal ===== */}
            <FormSection section={SECTIONS[0]} index={0} register={reg}>
              <Field name="referral" label="Referral source">
                {sel('referral', 'Referral source')}
              </Field>

              <Field name="sss" label="SSS number" required={!v.sssNA} error={show('sss')}>
                <input className={ic('sss')} inputMode="numeric" autoComplete="off" placeholder="Enter SSS number" required={!v.sssNA} disabled={v.sssNA} {...bind('sss')} />
                <label className="ap-switch">
                  <input type="checkbox" role="switch" id="ap-sssNA" checked={v.sssNA} onChange={(e) => setV((s) => ({ ...s, sssNA: e.target.checked }))} />
                  <span className="ap-switch__track" aria-hidden="true"><i /></span>
                  <span>Not available</span>
                </label>
              </Field>

              <Field name="first" label="First name" required error={show('first')}>
                <input className={ic('first')} autoComplete="given-name" placeholder="Enter first name" required {...bind('first')} />
              </Field>
              <Field name="last" label="Last name" required error={show('last')}>
                <input className={ic('last')} autoComplete="family-name" placeholder="Enter last name" required {...bind('last')} />
              </Field>
              <Field name="middle" label="Middle name">
                <input className="ap-input" autoComplete="additional-name" placeholder="Enter middle name" {...bind('middle')} />
              </Field>
              <Field name="suffix" label="Suffix">
                {sel('suffix', 'Suffix')}
              </Field>

              <div className="ap-row ap-row--dob">
<Field name="dob" label="Date of birth" error={show('dob')} hint={minor ? <span className="ud-minor"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>Minor patient. Documents are needed next.</span> : undefined}>
  <span className={`ap-date${v.dob ? '' : ' is-empty'}`}>
    <input type="date" className={ic('dob')} max={todayISO()} autoComplete="bday" {...bind('dob')} />
    <span className="ap-date__ph" aria-hidden="true">mm/dd/yyyy</span>
  </span>
</Field>
                <Field name="age" label="Age" tag="Auto">
                  <input id="ap-age" className="ap-input" readOnly tabIndex={-1} value={age} placeholder="—" aria-describedby="ap-age-msg" />
                </Field>
              </div>

              <fieldset className="ap-fieldset">
                <legend className="ap-label">Sex assigned at birth</legend>
                <div className="ap-seg">
                  {[['Male', 'male'], ['Female', 'female'], ['Unknown', null]].map(([val, icon]) => (
                    <label key={val} className="ap-seg__opt">
                      <input type="radio" name="sex" value={val} checked={v.sex === val} onChange={set} />
                      <span className={`ap-seg__box ap-seg__box--${val.toLowerCase()}`}>
                        {icon ? <Icon name={icon} size={22} /> : <b aria-hidden="true">?</b>}
                        {val}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field name="gender" label="Gender">
                {sel('gender', 'Gender')}
              </Field>
              <Field name="pronouns" label="Pronouns">
                {sel('pronouns', 'Pronouns')}
              </Field>
            </FormSection>

            {/* ===== Contact ===== */}
            <FormSection section={SECTIONS[1]} index={1} register={reg}>
              <Field name="phone" label="Home number" error={show('phone')}>
                <input type="tel" inputMode="tel" className={ic('phone')} autoComplete="tel" placeholder="e.g. 0917 123 4567" {...bind('phone')} />
              </Field>
              <Field name="email" label="Email" error={show('email')}>
                <input type="email" inputMode="email" className={ic('email')} autoComplete="email" placeholder="name@example.com" {...bind('email')} />
              </Field>
              <Field name="marital" label="Marital status">
                {sel('marital', 'Marital status')}
              </Field>
              <Field name="type" label="Type">
                {sel('type', 'Type')}
              </Field>
            </FormSection>

            {/* ===== Address ===== */}
            <FormSection section={SECTIONS[2]} index={2} register={reg}>
              <Field name="address" label="Address">
                <input className="ap-input" autoComplete="street-address" placeholder="House no., street, subdivision" {...bind('address')} />
              </Field>
              <Field name="province" label="State / Province">
                <input className="ap-input" autoComplete="address-level1" placeholder="Enter province" {...bind('province')} />
              </Field>
              <Field name="city" label="City / Municipality">
                <input className="ap-input" autoComplete="address-level2" placeholder="Enter city or municipality" {...bind('city')} />
              </Field>
              <Field name="barangay" label="Barangay">
                <input className="ap-input" placeholder="Enter barangay" {...bind('barangay')} />
              </Field>
              <Field name="zip" label="Zip code" error={show('zip')} hint="4-digit postal code">
                <input inputMode="numeric" className={ic('zip')} autoComplete="postal-code" placeholder="e.g. 1550" {...bind('zip')} />
              </Field>
            </FormSection>

            {/* ===== Body ===== */}
            <FormSection section={SECTIONS[3]} index={3} register={reg}>
              <div className="ap-row">
                <Field name="height" label="Height (cm)" error={show('height')}>
                  <span className="ap-unit">
                    <input inputMode="decimal" className={ic('height')} autoComplete="off" placeholder="e.g. 165" {...bind('height')} />
                    <span className="ap-unit__txt" aria-hidden="true">cm</span>
                  </span>
                </Field>
                <Field name="weight" label="Weight (kg)" error={show('weight')}>
                  <span className="ap-unit">
                    <input inputMode="decimal" className={ic('weight')} autoComplete="off" placeholder="e.g. 60" {...bind('weight')} />
                    <span className="ap-unit__txt" aria-hidden="true">kg</span>
                  </span>
                </Field>
              </div>
              <Field name="ethnicity" label="Ethnicity">
                {sel('ethnicity', 'Ethnicity')}
              </Field>
              <fieldset className="ap-fieldset">
                <legend className="ap-label">Spoken languages<span className="ap-opt">Optional</span></legend>
                <CheckGrid
                  columns={1}
                  label="Spoken languages"
                  options={OPTIONS.languages}
                  value={v.languages}
                  onChange={(languages) => setV((s) => ({ ...s, languages }))}
                />
              </fieldset>
            </FormSection>
          </div>

          <footer className="ap-actions">
            <button type="button" className="ap-btn ap-btn--ghost" onClick={requestClose}>Cancel</button>
            <button type="submit" className="ap-btn ap-btn--primary" disabled={saving} aria-busy={saving}>
              {saving ? <><i className="ap-spin" />Saving…</> : minor ? 'Next' : 'Save patient'}
            </button>
          </footer>
        </form>

        {picker && (
          <div className={`ap-sheet-wrap${pickerOut ? ' is-out' : ''}`}>
            <div className={`ap-sheet-scrim${pickerDrag.cls}`} style={pickerDrag.scrimStyle} onClick={closePicker} />
            <div className={`ap-sheet ap-sheet--pick${pickerDrag.cls}`} style={pickerDrag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="ap-pick-t">
              <span className="ap-sheet__grab" aria-hidden="true" {...pickerDrag.handlers} />
              <h2 id="ap-pick-t">{picker.label}</h2>
              <div className="ap-pick">
                {picker.options.map((o) => {
                  const on = (picker.onChoose ? picker.value : v[picker.name]) === o
                  return (
                    <button key={o || 'none'} ref={on ? pickRef : null} type="button" className="ap-pick__row" aria-current={on ? 'true' : undefined} onClick={() => choose(o)}>
                      <span>{o || 'None'}</span>
                      {on && <CheckMark />}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {dlg && (
          <ConfirmSheet
            key={dlg}
            kind={dlg}
            out={dlgOut}
            okRef={keep}
            busy={dlg === 'confirm' && saving}
            {...DLG[dlg]}
            closeOnScrim={dlg !== 'success'}
            onOk={dlg === 'confirm' ? save : dlg === 'discard' ? () => closeDlg(leave) : finish}
            onCancel={dlg === 'success' ? finishToDetails : () => !saving && closeDlg()}
          />
        )}
      </section>
    </div>
  )
}
