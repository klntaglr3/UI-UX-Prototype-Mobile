import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { versionPath } from '../../../../versionPath'
import SOLAR from '../components/solarIcons'
import './AddPatient.css'

const art = (m) => Object.values(m)[0]
const ART = {
  confirm: art(import.meta.glob('../../../../assets/confirm.svg', { eager: true, query: '?url', import: 'default' })),
  discard: art(import.meta.glob('../../../../assets/error.svg', { eager: true, query: '?url', import: 'default' })),
  success: art(import.meta.glob('../../../../assets/success.svg', { eager: true, query: '?url', import: 'default' })),
}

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
const Icon = ({ name, size = 18, className }) => (
  <svg className={className} aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOLAR[name] }} />
)

function Field({ name, label, required, tag = 'Optional', error, hint, className = '', children }) {
  return (
    <div className={`ap-field ${className}`}>
      <label className="ap-label" htmlFor={`ap-${name}`}>
        {label}
        {required ? <span className="ap-req" aria-hidden="true">*</span> : <span className="ap-opt">{tag}</span>}
      </label>
      {children}
      <div className="ap-msg" id={`ap-${name}-msg`} aria-live="polite">
        {error ? <span className="ap-msg__err"><Icon name="alert" size={14} />{error}</span> : hint ? <span className="ap-msg__hint">{hint}</span> : null}
      </div>
    </div>
  )
}

function Select({ name, label, value, options, muted, onOpen }) {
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
      <Icon name="right" size={16} />
    </button>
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
  const [active, setActive] = useState('personal')
  const scroller = useRef(null)
  const nav = useRef(null)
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


  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { if (dlg) keep.current?.focus({ preventScroll: true }) }, [dlg])
  useEffect(() => { if (picker) pickRef.current?.focus({ preventScroll: true }) }, [picker])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') (picker ? closePicker() : dlg ? (dlg !== 'success' && !saving && closeDlg()) : requestClose()) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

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
  const toggleLang = (l) => setV((s) => ({ ...s, languages: s.languages.includes(l) ? s.languages.filter((x) => x !== l) : [...s.languages, l] }))

  const navH = () => nav.current?.offsetHeight ?? 0
  const jump = (id) => {
    const el = secs.current[id]
    if (el) scroller.current.scrollTo({ top: el.offsetTop - navH() - 8, behavior: reduce() ? 'auto' : 'smooth' })
  }
  const focusField = (name) => {
    const el = document.getElementById(`ap-${name}`)
    if (!el) return
    const s = scroller.current
    const top = el.getBoundingClientRect().top - s.getBoundingClientRect().top + s.scrollTop - navH() - 32
    s.scrollTo({ top, behavior: reduce() ? 'auto' : 'smooth' })
    el.focus({ preventScroll: true })
  }
  const onScroll = (e) => {
    const s = e.currentTarget
    const line = s.scrollTop + navH() + 40
    let cur = SECTIONS[0].id
    for (const sec of SECTIONS) if (secs.current[sec.id] && secs.current[sec.id].offsetTop <= line) cur = sec.id
    if (s.scrollTop + s.clientHeight >= s.scrollHeight - 4) cur = SECTIONS[SECTIONS.length - 1].id
    setActive(cur)
  }

  const leave = () => {
    setLeaving(true)
    timers.current.push(setTimeout(() => navigate(versionPath('/patients')), reduce() ? 0 : 340))
  }
  const requestClose = () => {
    if (saving || leaving || dlg) return
    dirty ? setDlg('discard') : leave()
  }

  const submit = (e) => {
    e.preventDefault()
    if (saving || leaving) return
    setSubmitted(true)
    if (errList.length) { focusField(errList[0]); return }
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

  const openPicker = (cfg, el) => { trigger.current = el; setPicker(cfg) }
  const closePicker = () => {
    if (pickerOut) return
    setPickerOut(true)
    timers.current.push(setTimeout(() => { setPicker(null); setPickerOut(false) }, reduce() ? 0 : 220))
    trigger.current?.focus({ preventScroll: true })
  }
  const choose = (o) => { setV((s) => ({ ...s, [picker.name]: o })); closePicker() }
  const sel = (name, label) => (
    <Select name={name} label={label} value={v[name]} options={OPTIONS[name]} muted={muted(name)} onOpen={openPicker} />
  )

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="ap-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={requestClose}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="ap-title">Add Patient</h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={submit}>
          <div className="ap-scroll" ref={scroller} onScroll={onScroll}>
            {/* Sticky: progress + section tabs */}
            <div className="ap-nav" ref={nav}>
              <div className="ap-tabs" role="group" aria-label="Jump to section">
                {SECTIONS.map((s) => (
                  <button key={s.id} type="button" aria-current={active === s.id ? 'true' : undefined} onClick={() => jump(s.id)}>{s.tab}</button>
                ))}
              </div>
            </div>

            {/* Error summary */}
            {submitted && errList.length > 0 && (
              <div className="ap-summary" role="alert">
                <strong><Icon name="alert" size={18} />Fix {errList.length} {errList.length === 1 ? 'field' : 'fields'} to continue</strong>
                <ul>{errList.map((k) => <li key={k}><button type="button" onClick={() => focusField(k)}>{LABELS[k]}</button></li>)}</ul>
              </div>
            )}

            {/* ===== Personal ===== */}
            <Card s={SECTIONS[0]} i={0} reg={reg}>
              <Field name="referral" label="Referral source">
                {sel('referral', 'Referral source')}
              </Field>

              <Field name="sss" label="SSS number" required={!v.sssNA} error={show('sss')} hint="Format: 00-0000000-0">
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
                <Field name="dob" label="Date of birth" error={show('dob')}>
                  <input type="date" className={ic('dob')} max={todayISO()} autoComplete="bday" {...bind('dob')} />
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
            </Card>

            {/* ===== Contact ===== */}
            <Card s={SECTIONS[1]} i={1} reg={reg}>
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
            </Card>

            {/* ===== Address ===== */}
            <Card s={SECTIONS[2]} i={2} reg={reg}>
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
            </Card>

            {/* ===== Body ===== */}
            <Card s={SECTIONS[3]} i={3} reg={reg}>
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
                <div className="ap-chips">
                  {OPTIONS.languages.map((l) => (
                    <button key={l} type="button" className="ap-chip" aria-pressed={v.languages.includes(l)} onClick={() => toggleLang(l)}>
                      {v.languages.includes(l) && <CheckMark small />}{l}
                    </button>
                  ))}
                </div>
              </fieldset>
            </Card>
          </div>

          <footer className="ap-actions">
            <button type="button" className="ap-btn ap-btn--ghost" onClick={requestClose}>Cancel</button>
            <button type="submit" className="ap-btn ap-btn--primary" disabled={saving} aria-busy={saving}>
              {saving ? <><i className="ap-spin" />Saving…</> : 'Save patient'}
            </button>
          </footer>
        </form>

        {picker && (
          <div className={`ap-sheet-wrap${pickerOut ? ' is-out' : ''}`}>
            <div className="ap-sheet-scrim" onClick={closePicker} />
            <div className="ap-sheet ap-sheet--pick" role="dialog" aria-modal="true" aria-labelledby="ap-pick-t">
              <span className="ap-sheet__grab" aria-hidden="true" />
              <h2 id="ap-pick-t">{picker.label}</h2>
              <div className="ap-pick">
                {picker.options.map((o) => {
                  const on = v[picker.name] === o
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
          <Dialog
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

function Card({ s, i, reg, children }) {
  return (
    <section className="ap-card" ref={reg(s.id)} aria-labelledby={`ap-h-${s.id}`} style={{ '--i': i }}>
      <header className="ap-card__head">
        <div>
          <h2 id={`ap-h-${s.id}`}>{s.title}</h2>
          <p>{s.desc}</p>
        </div>
      </header>
      <div className="ap-fields">{children}</div>
    </section>
  )
}

export function Dialog({ kind, title, text, ok, okTone = 'primary', cancel, busy, busyLabel = 'Saving…', out, okRef, onOk, onCancel, closeOnScrim = true }) {
  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className="ap-sheet-scrim" onClick={closeOnScrim ? onCancel : undefined} />
      <div className="ap-sheet ap-sheet--dialog" role="alertdialog" aria-modal="true" aria-labelledby="ap-dlg-t" aria-describedby="ap-dlg-d">
        <span className="ap-sheet__grab" aria-hidden="true" />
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
export function CheckMark({ small }) {
  return (
    <svg className={`ap-checkmark${small ? ' ap-checkmark--sm' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}