import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import photo from '@/features/chw/_shared/assets/patient-photo.jpg'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import { versionPath } from '@/registry'
import './PatientDetails.css'
import './AddPatient.css'

// Ilagay ang PhilHealth icon sa features/chw/_shared/assets/ph.svg
const phIcon = Object.values(import.meta.glob('@/features/chw/_shared/assets/ph.svg', { eager: true, query: '?url', import: 'default' }))[0]
const pulsoIcon = Object.values(import.meta.glob('@/features/chw/_shared/assets/surveys.svg', { eager: true, query: '?url', import: 'default' }))[0]
const MRN = 'MR-00128'

const initialPatient = {
  name: 'Dangca, Gehlee',
  sex: 'Female',
  age: 19,
  status: 'Active',
  pulso: true,
  birthdate: '2007-08-19',
  allergies: ['Penicillin', 'Peanut', 'Shellfish'],
  tags: [
    { label: 'Philhealth', color: 'lime' },
    { label: 'PWD', color: 'sky' },
    { label: 'Admitted', color: 'emerald' },
    { label: 'Dengue', color: 'yellow' },
    { label: 'Braces', color: 'purple' },
    { label: "Jam's Patient", color: 'red' },
  ],
  ethnicity: ['American Indian', 'Alaska Native'],
  languages: ['English (spoken & written)', 'Tagalog (spoken & written)'],
  address: ['Region III', 'Bulacan', 'Malolos', 'Santisima', 'Purok 3', 'Mabini Street', '3000'],
  phone: '(+63) 966 543 5231',
}

const ADDRESS_LABELS = ['Region', 'Province', 'City / Municipality', 'Barangay', 'Purok', 'House no. / Street', 'Zip Code']

const RECORD_GROUPS = ['Patient', 'Medical', 'Nursing & Others']

const RECORDS = [
  { label: 'Personal Information', icon: 'user', group: 'Patient' },
  { label: 'Medication', icon: 'pill', group: 'Medical' },
  { label: 'MD Notes', icon: 'mdNote', group: 'Medical' },
  { label: 'MD Orders', icon: 'order', group: 'Medical' },
  { label: 'Nurses Notes', icon: 'nurse', group: 'Nursing & Others' },
  { label: 'Other Discipline Notes', icon: 'notes', group: 'Nursing & Others' },
]

const formatDate = (iso) => iso
  ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  : '—'

const fromSavedPatient = (saved) => {
  const profile = saved.profile || {}
  return {
    ...initialPatient,
    ...saved,
    pulso: !!saved.pulso,
    birthdate: profile.dob || '',
    allergies: saved.allergies || [],
    tags: saved.tags || [],
    ethnicity: profile.ethnicity && profile.ethnicity !== 'Unknown' ? [profile.ethnicity] : [],
    languages: profile.languages || [],
    address: [profile.region, profile.province, profile.city, profile.barangay, profile.purok, profile.address, profile.zip],
    phone: profile.phone || '',
  }
}

/* ==================== ICONS ==================== */

const Icon = ({ size = 20, ...props }) => <SolarIcon size={size} {...props} />

function BottomSheet({ title, onClose, footer, children }) {
  const closingRef = useRef(false)
  const drag = useRef(null)
  const [closing, setClosing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [offset, setOffset] = useState(0)

  const dismiss = (after = onClose) => {
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
    setTimeout(after, 320)
  }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && dismiss()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const onDown = (e) => {
    if (e.target.closest('button') || closingRef.current) return
    drag.current = { startY: e.clientY, lastY: 0, lastT: performance.now(), v: 0 }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d) return
    const dy = Math.max(0, e.clientY - d.startY)
    const now = performance.now()
    d.v = (dy - d.lastY) / Math.max(1, now - d.lastT)
    d.lastY = dy
    d.lastT = now
    setOffset(dy)
  }
  const onUp = () => {
    const d = drag.current
    if (!d) return
    drag.current = null
    setDragging(false)
    if (d.lastY > 120 || d.v > 0.6) dismiss()
    else setOffset(0)
  }

  const sheetStyle = closing ? { transform: 'translateY(100%)' } : offset ? { transform: `translateY(${offset}px)` } : undefined
  const backdropStyle = { opacity: closing ? 0 : Math.max(0, 1 - offset / 360) }

  return (
    <>
      <button className={`pd-backdrop${dragging ? ' is-dragging' : ''}`} style={backdropStyle} aria-label="Close sheet" onClick={() => dismiss()} />
      <div className={`pd-sheet${dragging ? ' is-dragging' : ''}${closing ? ' is-closing' : ''}`} style={sheetStyle}
        role="dialog" aria-modal="true" aria-label={title}>
        <div className="pd-sheet__drag">
          <div className="pd-sheet__grabber" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
          <div className="pd-sheet__head">
            <h2>{title}</h2>
            <button className="pd-round pd-sheet__close" aria-label="Close" onClick={() => dismiss()}>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
</button>
          </div>
        </div>
        <div className="pd-sheet__body">{children}</div>
        {footer && <div className="pd-sheet__foot">{typeof footer === 'function' ? footer(dismiss) : footer}</div>}
      </div>
    </>
  )
}

function DetailToast({ message, onDismiss }) {
  return (
    <div className="pd-toast" role="status">
      <span className="pd-toast__icon"><Icon name="check" size={26} /></span>
      <span className="pd-toast__text">{message}</span>
      <button className="pd-toast__close" aria-label="Dismiss" onClick={onDismiss}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      <span className="pd-toast__bar" />
    </div>
  )
}

function TagIcon({ label }) {
  if (label === 'Philhealth') {
    return phIcon ? <img className="pd-tagicon" src={phIcon} alt="" /> : <Icon name="medal" size={14} />
  }
  if (label === 'PWD') {
    return (
      <svg className="pd-tagicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 4.5h.01M10 8v6h6l2 5h2M10 11h5M7.5 11.5a5 5 0 106.5 7" />
      </svg>
    )
  }
  return <i className="pd-dot" />
}

/* ==================== HEADER ==================== */

function TopBar({ patient, compact, stuck, onBack, onAction }) {
  const [open, setOpen] = useState(false)
  const run = (name) => () => { setOpen(false); onAction(name) }

  return (
    <header className={`pd-topbar${stuck ? ' is-stuck' : ''}`}>
      <button className="pd-round pd-round--back" aria-label="Back" onClick={onBack}><Icon name="back" size={18} className="pd-chev" /></button>
      <div className={`pd-topbar__title${compact ? ' is-compact' : ''}`}>
        <span aria-hidden={compact}>Patient Details</span>
        <span aria-hidden={!compact}>{patient.name}</span>
      </div>
      <button className="pd-round pd-round--more" aria-label="Patient actions" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="more" size={16} /></button>
      {open && (
        <>
          <button className="pd-dismiss" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="pd-popover">
            <button onClick={run('Print Face Sheet')}><Icon name="print" />Print Face Sheet</button>
            <button onClick={run('View Misc. Documents')}><Icon name="clip" />View Misc. Documents</button>
          </div>
        </>
      )}
    </header>
  )
}

function PatientCard({ patient, onCopyMrn }) {
  // Reuse ng patient card ng Patient List (pl-list / pl-row / pl-avatar / pl-tag)
  return (
    <ul className="pl-list pd-plcard">
      <li style={{ '--i': 0 }}>
        <div className="pl-row">
          <span className="pl-row__top">
            <img className="pl-avatar" src={photo} alt={`Photo of ${patient.name}`} />
            <span className="pl-row__id">
              <span className="pl-row__name">
                <strong>{patient.name}</strong>
                {patient.pulso && (
                  <span className="pl-tag pl-tag--pulso" title="Pulso ng Masa" aria-label="Pulso ng Masa survey answered">
                    {pulsoIcon && <img className="pl-tagicon" src={pulsoIcon} alt="" />}
                  </span>
                )}
              </span>
              <span className="pl-row__meta">
                <button type="button" className="pl-tag pl-tag--mrn" onClick={onCopyMrn} aria-label="Copy medical record number">{patient.mrn || MRN}</button>
                <span className="pl-tag pl-tag--active">{patient.status}</span>
              </span>
              <span className="pl-row__sub">{patient.sex} · <span className="pl-num">{patient.age} yrs old</span></span>
            </span>
          </span>
        </div>
      </li>
    </ul>
  )
}

function RecordBar({ stuck, tab, onRecords }) {
  const icon = RECORDS.find((r) => r.label === tab)?.icon
  return (
    <div className={`pd-recordbar${stuck ? ' is-stuck' : ''}`}>
      <button className="pd-recordbar__select" aria-haspopup="dialog" onClick={onRecords}>
        {icon && <Icon name={`${icon}Bold`} size={20} className="pd-recordbar__icon" />}
        <span className="pd-recordbar__text"><b>{tab}</b></span>
        <i className="pd-round"><Icon name="down" size={14} className="pd-chev" /></i>
      </button>
    </div>
  )
}

/* ==================== PATIENT INFO ==================== */

function Field({ icon, label, children }) {
  return (
    <section className="pd-block">
      <div className="pd-block__head">
        <Icon name={icon} size={18} />
        <h2>{label}</h2>
      </div>
      <div className="pd-box">{children}</div>
    </section>
  )
}

const Lines = ({ items }) =>
  (items.length ? items : ['None recorded']).map((item) => (
    <div className="pd-line" key={item}>{item}</div>
  ))
function InfoSections({ patient }) {
  return (
    <>

      <Field icon="alert" label="Allergies">
        <div className="pd-chips">
          {patient.allergies.map((item) => <span key={item} className="pd-chip pd-chip--orange">{item}</span>)}
          {!patient.allergies.length && 'None recorded'}
        </div>
      </Field>

      <Field icon="tag" label="Tags">
        <div className="pd-chips">
          {patient.tags.map(({ label, color }) => (
            <span key={label} className={`pd-chip pd-chip--${color}`}><TagIcon label={label} />{label}</span>
          ))}
          {!patient.tags.length && 'None recorded'}
        </div>
      </Field>


      <Field icon="calendar" label="Birthdate">
        <div className="pd-line pd-num">{formatDate(patient.birthdate)}</div>
      </Field>
      <Field icon="globe" label="Ethnicity"><Lines items={patient.ethnicity} /></Field>
      <Field icon="chat" label="Languages"><Lines items={patient.languages} /></Field>


      <Field icon="pin" label="Address">
        <dl className="pd-address">
          {ADDRESS_LABELS.map((label, i) => (
            <div key={label}><dt>{label}</dt><dd className={/\d/.test(patient.address[i] || '') ? 'pd-num' : undefined}>{patient.address[i] || '—'}</dd></div>
          ))}
        </dl>
      </Field>

      <Field icon="phone" label="Phone Number">
        <div className="pd-line">
          {patient.phone ? <><a className="pd-phone pd-num" href={`tel:${patient.phone.replace(/[^+\d]/g, '')}`}>{patient.phone}</a>&nbsp;(Home)</> : 'Not provided'}
        </div>
      </Field>
    </>
  )
}

/* ==================== BOTTOM SHEET ==================== */

/* ==================== SELECT RECORDS ==================== */

function RecordsSheet({ selected, onConfirm, onClose }) {
  const [picked, setPicked] = useState(selected)

  return (
    <BottomSheet title="Select Records to View" onClose={onClose}
      footer={(dismiss) => <button className="pd-cta" onClick={() => dismiss(() => onConfirm(picked))}>Confirm</button>}>
      <div role="radiogroup" aria-label="Records">
        {RECORD_GROUPS.map((group) => (
          <div className="pd-group" role="group" aria-label={group} key={group}>
            <h3 className="pd-group__title">{group}</h3>
            {RECORDS.filter((r) => r.group === group).map(({ label, icon }) => {
              const on = picked === label
              return (
                <button key={label} role="radio" aria-checked={on} className={`pd-record${on ? ' is-selected' : ''}`} onClick={() => setPicked(label)}>
                  <Icon name={`${icon}Bold`} size={26} className="pd-record__icon" />
                  <span>{label}</span>
<span className="pd-record__check">
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="currentColor" />
    <path d="M7.5 12.5l3 3L16.5 9.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
</span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </BottomSheet>
  )
}
function DetailsSkeleton() {
  return (
    <div className="pd-skel" aria-busy="true" aria-label="Loading patient details">
      {/* Kapareho ng skeleton card ng Patient List */}
      <ul className="pl-list pd-plcard" aria-hidden="true">
        <li className="pl-skel">
          <i className="sk pl-skel__avatar" />
          <div className="pl-skel__lines">
            <i className="sk" style={{ width: '100%', height: 20 }} />
            <div className="pl-skel__pills">
              <i className="sk" style={{ width: 54, height: 14 }} />
              <i className="sk" style={{ width: 54, height: 14 }} />
            </div>
            <i className="sk" style={{ width: 96, height: 14 }} />
          </div>
        </li>
      </ul>

      <div className="pd-skel__panel pd-skel__bar" aria-hidden="true">
        <i className="sk" style={{ width: '45%', height: 22 }} />
      </div>

      {[28, 64, 28, 28].map((h, i) => (
        <div className="pd-skel__block" key={i} aria-hidden="true">
          <i className="sk" style={{ width: 110, height: 16 }} />
          <div className="pd-skel__panel">
            <i className="sk" style={{ width: '100%', height: h, borderRadius: 6 }} />
          </div>
        </div>
      ))}
    </div>
  )
}
/* ==================== MAIN SCREEN ==================== */

export default function PatientDetails() {
  const navigate = useNavigate()
  const location = useLocation()
  const scroller = useRef(null)
  const timer = useRef(null)
  const patient = location.state?.patient?.profile ? fromSavedPatient(location.state.patient) : initialPatient
  const [tab, setTab] = useState('Personal Information')
  const [compact, setCompact] = useState(false)
  const [stuck, setStuck] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sheet, setSheet] = useState(null) // null | 'records'
  const [toast, setToast] = useState(null)
  const [leaving, setLeaving] = useState(false)

  const goBack = () => {
    if (leaving) return
    setLeaving(true)
    setTimeout(() => navigate(versionPath('/patients')), 340)
  }

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900)
    return () => clearTimeout(t)
  }, [])

  const say = (message) => {
    clearTimeout(timer.current)
    setToast({ message, id: Date.now() })
    timer.current = setTimeout(() => setToast(null), 3500)
  }
  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text)
      say(`${label} copied`)
    } catch {
      say('Copy is not available here')
    }
  }
  const close = () => setSheet(null)
  const openSheet = (name) => { setToast(null); setSheet(name) }

  const goTab = (next) => {
    setTab(next)
    setCompact(false)
    setStuck(false)
    scroller.current?.scrollTo({ top: 0 })
  }

  // Walang nagbabago sa layout, title lang ang nagfe-fade kaya smooth ang scroll
  const onScroll = (e) => {
    const box = e.currentTarget
    setCompact(false) // papalitan sa ibaba, sabay sa stuck
    // Lalabas ang shadow kapag nakadikit na sa taas ang record bar
    const bar = box.querySelector('.pd-recordbar')
    const isStuck = !!bar && bar.getBoundingClientRect().top - box.getBoundingClientRect().top <= 1
    setStuck(isStuck)
    setCompact(false) // laging "Patient Details" ang title, parang reference
  }



  const confirmRecords = (next) => {
    goTab(next)
    close()
  }

  const record = RECORDS.find((r) => r.label === tab)

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <div className="pd-screen pd-screen--layer">
      <TopBar patient={patient} compact={compact} stuck={stuck}
        onBack={goBack}
        onAction={(name) => say(`${name}: not connected yet`)} />

      <main className="pd-content" ref={scroller} onScroll={onScroll}>
        {loading ? <DetailsSkeleton /> : (
          <>
            <PatientCard patient={patient} onCopyMrn={() => copy(patient.mrn || MRN, 'Record number')} />
            <RecordBar stuck={stuck} tab={tab} onRecords={() => openSheet('records')} />
            {tab === 'Personal Information' ? (
              <InfoSections patient={patient} />
            ) : (
              <div className="pd-empty">
                <Icon name={record.icon} size={44} />
                <h2>{record.label}</h2>
                <p>This record&apos;s contents were not part of the original design.</p>
              </div>
            )}
          </>
        )}
      </main>

      {toast && <DetailToast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}

      {sheet === 'records' && <RecordsSheet selected={tab} onConfirm={confirmRecords} onClose={close} />}
      </div>
    </div>
  )
}