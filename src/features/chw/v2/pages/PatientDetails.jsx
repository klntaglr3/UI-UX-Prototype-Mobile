import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import photo from '../../../../assets/patient-photo.jpg'
import headerBg from '../../../../assets/headerbg.png'
import SOLAR from '../components/solarIcons'
import { versionPath } from '../../../../versionPath'
import './PatientDetails.css'
import './AddPatient.css'

// Ilagay ang PhilHealth icon sa src/assets/ph.svg
const phIcon = Object.values(import.meta.glob('../../../../assets/ph.svg', { eager: true, query: '?url', import: 'default' }))[0]

/* ==================== DATA ==================== */

const MRN = 'MR-00128'

const initialPatient = {
  name: 'Dangca, Gehlee',
  sex: 'Female',
  age: 19,
  status: 'Active',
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

function Icon({ name, size = 20, className }) {
  return (
    <svg className={className} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
      dangerouslySetInnerHTML={{ __html: SOLAR[name] }} />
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
  const female = patient.sex === 'Female'
  return (
    <div className="pd-card" style={{ backgroundImage: `url(${headerBg})` }}>
      <svg className="pd-waves" viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true">
        <path className="pd-wave pd-wave--back" d="M0 60 C100 20 300 100 400 60 C500 20 700 100 800 60 V120 H0Z" />
        <path className="pd-wave pd-wave--front" d="M0 80 C120 120 280 40 400 80 C520 120 680 40 800 80 V120 H0Z" />
      </svg>
      <img className="pd-card__photo" src={photo} alt={`Photo of ${patient.name}`} />
      <div className="pd-card__info">
        <h1>{patient.name}</h1>
        <div className="pd-card__badges">
          <button className="pd-badge pd-badge--mrn" onClick={onCopyMrn} aria-label="Copy medical record number">{patient.mrn || MRN}</button>
          <span className="pd-badge pd-badge--active">{patient.status}</span>
        </div>
        <div className={`pd-card__demo pd-card__demo--${female ? 'female' : 'male'}`}>
          <span className={`pd-sex pd-sex--${female ? 'female' : 'male'}`} aria-hidden="true"><Icon name={female ? 'female' : 'male'} size={16} /></span>
          {patient.sex} · <span className="pd-num">{patient.age} y/o</span>
        </div>
      </div>
    </div>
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

function Flag({ language }) {
  if (language.startsWith('English')) {
    return (
      <svg className="pd-flag" viewBox="0 0 18 12" aria-hidden="true">
        <path fill="#fff" d="M0 0h18v12H0z" />
        <path stroke="#B22234" strokeWidth="1.7" d="M0 1h18M0 4.3h18M0 7.7h18M0 11h18" />
        <path fill="#3C3B6E" d="M0 0h8v6H0z" />
      </svg>
    )
  }
  if (language.startsWith('Tagalog')) {
    return (
      <svg className="pd-flag" viewBox="0 0 18 12" aria-hidden="true">
        <path fill="#0038A8" d="M0 0h18v6H0z" />
        <path fill="#CE1126" d="M0 6h18v6H0z" />
        <path fill="#fff" d="M0 0l9 6-9 6z" />
        <circle cx="3" cy="6" r="1.4" fill="#FCD116" />
      </svg>
    )
  }
  return null
}

const Lines = ({ items, flags }) =>
  (items.length ? items : ['None recorded']).map((item) => (
    <div className="pd-line" key={item}>{flags && <Flag language={item} />}{item}</div>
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
      <Field icon="chat" label="Languages"><Lines items={patient.languages} flags /></Field>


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

function BottomSheet({ title, onClose, footer, children }) {
  const closingRef = useRef(false)
  const drag = useRef(null)
  const [closing, setClosing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [offset, setOffset] = useState(0)

  // Pinapatugtog muna ang close animation bago i-unmount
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
    d.v = (dy - d.lastY) / Math.max(1, now - d.lastT) // px/ms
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
        <div className="pd-sheet__drag" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <div className="pd-sheet__grabber" />
          <div className="pd-sheet__head">
            <h2>{title}</h2>
            <button className="pd-round pd-sheet__close" aria-label="Close" onClick={() => dismiss()}><Icon name="close" size={18} /></button>
          </div>
        </div>
        <div className="pd-sheet__body">{children}</div>
        {footer && <div className="pd-sheet__foot">{typeof footer === 'function' ? footer(dismiss) : footer}</div>}
      </div>
    </>
  )
}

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
                  <span className="pd-record__check"><Icon name="check" size={24} /></span>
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
      <div className="pd-skel__card">
        <i className="sk sk--circle" style={{ width: 92, height: 92, flex: 'none' }} />
        <div className="pd-skel__info">
          <i className="sk" style={{ width: '80%', height: 20 }} />
          <div className="pd-skel__row"><i className="sk" style={{ width: 78, height: 26 }} /><i className="sk" style={{ width: 58, height: 26 }} /></div>
          <i className="sk" style={{ width: '55%', height: 16 }} />
        </div>
      </div>
      <i className="sk" style={{ height: 54, borderRadius: 12, marginTop: 8 }} />
      {[64, 96, 64, 64].map((h, i) => (
        <div className="pd-skel__block" key={i}>
          <i className="sk" style={{ width: 110, height: 14 }} />
          <i className="sk" style={{ height: h, borderRadius: 12 }} />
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
    setCompact(isStuck)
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

      {toast && (
        <div className="pd-toast" role="status" key={toast.id}>
          <span className="pd-toast__icon"><Icon name="check" size={26} /></span>
          <span className="pd-toast__text">{toast.message}</span>
          <button className="pd-toast__close" aria-label="Dismiss" onClick={() => setToast(null)}><Icon name="close" size={18} /></button>
          <span className="pd-toast__bar" />
        </div>
      )}

      {sheet === 'records' && <RecordsSheet selected={tab} onConfirm={confirmRecords} onClose={close} />}
      </div>
    </div>
  )
}