import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import photo from '../../../../assets/patient-photo.jpg'
import { FaWheelchair, FaPersonCane, FaPersonPregnant } from 'react-icons/fa6'  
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

// Tabs shown in the bar. Everything else in RECORDS goes under "More".
const PRIMARY_TABS = ['Personal Information', 'Medication', 'MD Notes']
const TAB_LABELS = { 'Personal Information': 'Info' }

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
  if (label === 'PWD') return <FaWheelchair className="pd-tagicon" aria-hidden="true" />
  if (label === 'Senior') return <FaPersonCane className="pd-tagicon" aria-hidden="true" />
  if (label === 'Pregnant') return <FaPersonPregnant className="pd-tagicon" aria-hidden="true" />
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
function PatientHero({ patient, onCopyMrn, onAction }) {
  const female = patient.sex === 'Female'
  const active = patient.status === 'Active'
  const hasPhilhealth = patient.tags.some((t) => t.label === 'Philhealth')
  return (
    <section className="pd-hero" aria-label="Patient profile">
      <div className="pd-hero__avatar">
        <img src={patient.photo || photo} alt={`Photo of ${patient.name}`} />
      </div>

      <div className="pd-hero__sheet">
        <h1 className="pd-hero__name">{patient.name}</h1>

        <div className="pd-demo">
          <span className={`pd-sex pd-sex--${female ? 'female' : 'male'}`} aria-hidden="true"><Icon name={female ? 'female' : 'male'} size={16} /></span>
          {patient.sex}<i aria-hidden="true">·</i><span className="pd-num">{patient.age} y/o</span>
        </div>

        <div className="pd-hero__meta">
          <button type="button" className="pd-badge pd-badge--mrn" onClick={onCopyMrn} aria-label="Copy medical record number">{patient.mrn || MRN}</button>
          <span className={`pd-badge pd-badge--${active ? 'active' : 'inactive'}`}>{patient.status}</span>
          {hasPhilhealth && <span className="pd-badge pd-badge--ph"><TagIcon label="Philhealth" />Philhealth</span>}
        </div>


      </div>
    </section>
  )
}
function ProfileTabs({ tab, stuck, onTab, onMore }) {
  const secondary = !PRIMARY_TABS.includes(tab)
  const list = useRef(null)
  const [line, setLine] = useState({ x: 0, w: 0 })

  // Sinusukat ang active tab para eksakto ang line sa label
  useLayoutEffect(() => {
    const measure = () => {
      const on = list.current?.querySelector('.pd-tab.is-on')
      if (on) setLine({ x: on.offsetLeft, w: on.offsetWidth })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [tab])

  return (
    <div className={`pd-tabs${stuck ? ' is-stuck' : ''}`}>
      <div className="pd-tabs__list" role="tablist" aria-label="Patient records" ref={list}>
        {PRIMARY_TABS.map((label) => (
          <button key={label} type="button" role="tab" aria-selected={tab === label}
            className={`pd-tab${tab === label ? ' is-on' : ''}`} onClick={() => onTab(label)}>
            {TAB_LABELS[label] || label}
          </button>
        ))}
        <button type="button" role="tab" aria-selected={secondary} aria-haspopup="dialog"
          className={`pd-tab${secondary ? ' is-on' : ''}`} onClick={onMore}>
          More<Icon name="down" size={12} className="pd-chev" />
        </button>
        <span className="pd-tabs__line" aria-hidden="true" style={{ width: line.w, transform: `translateX(${line.x}px)` }} />
      </div>
    </div>
  )
}

/* ==================== PATIENT INFO ==================== */

function Field({ icon, label, tone, count, flush, children }) {
  return (
    <section className={`pd-block${tone ? ` pd-block--${tone}` : ''}`}>
      <div className="pd-block__head">
        <h2>{label}</h2>
        {count > 0 && <span className="pd-count">{count}</span>}
      </div>
      <div className={`pd-box${flush ? ' pd-box--flush' : ''}`}>{children}</div>
    </section>
  )
}

function Row({ icon, label, children }) {
  return (
    <li className="pd-row">
      <span className="pd-row__icon"><Icon name={icon} size={18} /></span>
      <div className="pd-row__txt">
        <small>{label}</small>
        <div className="pd-row__val">{children}</div>
      </div>
    </li>
  )
}

function AddressBlock({ address }) {
  const [open, setOpen] = useState(false)
  const summary = [address[3], address[2], address[1]].filter(Boolean).join(', ') || 'Not provided'
  return (
    <Field icon="pin" label="Address">
      <button type="button" className="pd-acc" aria-expanded={open} aria-controls="pd-addr" onClick={() => setOpen(!open)}>
        <span className="pd-acc__txt">
          <b>{summary}</b>
          <small>{open ? 'Hide full address' : 'Show full address'}</small>
        </span>
        <Icon name="down" size={14} className="pd-chev pd-acc__chev" />
      </button>
      <div className={`pd-acc__panel${open ? ' is-open' : ''}`} id="pd-addr" aria-hidden={!open}>
        <div>
          <dl className="pd-addr">
            {ADDRESS_LABELS.map((label, i) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className={/\d/.test(address[i] || '') ? 'pd-num' : undefined}>{address[i] || '—'}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Field>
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
      <Field icon="alert" label="Allergies" tone="alert" count={patient.allergies.length}>
        <div className="pd-chips">
          {patient.allergies.map((item) => <span key={item} className="pd-chip pd-chip--orange">{item}</span>)}
          {!patient.allergies.length && <span className="pd-none">None recorded</span>}
        </div>
      </Field>

      <Field icon="tag" label="Tags" count={patient.tags.length}>
        <div className="pd-chips">
          {patient.tags.map(({ label, color }) => (
            <span key={label} className={`pd-chip pd-chip--${color}`}><TagIcon label={label} />{label}</span>
          ))}
          {!patient.tags.length && <span className="pd-none">None recorded</span>}
        </div>
      </Field>

      <Field icon="user" label="Personal details" flush>
        <ul className="pd-rows">
          <Row icon="calendar" label="Birthdate"><span className="pd-num">{formatDate(patient.birthdate)}</span></Row>
          <Row icon="globe" label="Ethnicity">{patient.ethnicity.join(', ') || 'None recorded'}</Row>
          <Row icon="chat" label="Languages"><Lines items={patient.languages} flags /></Row>
          <Row icon="phone" label="Phone number">
            {patient.phone
              ? <><a className="pd-phone pd-num" href={`tel:${patient.phone.replace(/[^+\d]/g, '')}`}>{patient.phone}</a><span className="pd-sub"> · Home</span></>
              : 'Not provided'}
          </Row>
        </ul>
      </Field>

      <AddressBlock address={patient.address} />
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
            <button className="pd-round pd-sheet__close" aria-label="Close" onClick={() => dismiss()}>
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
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

/* ==================== SELECT RECORDS ==================== */
function RecordsSheet({ selected, onConfirm, onClose }) {
  // Yung wala sa tabs lang ang ipapakita
  const others = RECORDS.filter((r) => !PRIMARY_TABS.includes(r.label))
  const [picked, setPicked] = useState(others.some((r) => r.label === selected) ? selected : null)

  return (
    <BottomSheet title="Notes & Orders" onClose={onClose}
      footer={(dismiss) => <button className="pd-cta" disabled={!picked} onClick={() => dismiss(() => onConfirm(picked))}>Confirm</button>}>
      <div role="radiogroup" aria-label="Records">
        {RECORD_GROUPS.map((group) => {
          const items = others.filter((r) => r.group === group)
          if (!items.length) return null
          return (
            <div className="pd-group" role="group" aria-label={group} key={group}>
              <h3 className="pd-group__title">{group}</h3>
              {items.map(({ label, icon }) => {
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
          )
        })}
      </div>
    </BottomSheet>
  )
}
function DetailsSkeleton() {
  return (
    <div className="pd-skel" aria-busy="true" aria-label="Loading patient details">
      <div className="pd-skel__cover" />
      <div className="pd-skel__sheet">
        <i className="sk sk--circle pd-skel__avatar" />
        <i className="sk" style={{ width: '60%', height: 26 }} />
        <i className="sk" style={{ width: '36%', height: 16 }} />
        <div className="pd-skel__row">
          <i className="sk" style={{ width: 84, height: 26 }} />
          <i className="sk" style={{ width: 62, height: 26 }} />
        </div>
        <div className="pd-skel__actions">
          <i className="sk" style={{ height: 46, borderRadius: 10 }} />
          <i className="sk" style={{ height: 46, borderRadius: 10 }} />
        </div>
      </div>
      <div className="pd-skel__tabs">
        {[44, 70, 64, 40].map((w, i) => <i className="sk" key={i} style={{ width: w, height: 14 }} />)}
      </div>
      <div className="pd-skel__body">
        {[[96, 56], [120, 88], [140, 240]].map(([label, h], i) => (
          <div className="pd-skel__block" key={i}>
            <i className="sk" style={{ width: label, height: 18 }} />
            <i className="sk" style={{ height: h, borderRadius: 8 }} />
          </div>
        ))}
      </div>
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

  // Keep the tab bar pinned after switching, instead of jumping to the very top
  const goTab = (next) => {
    setTab(next)
    const box = scroller.current
    const hero = box?.querySelector('.pd-hero')
    if (box && hero && box.scrollTop > hero.offsetHeight) box.scrollTo({ top: hero.offsetHeight })
  }

  // Walang nagbabago sa layout, title lang ang nagfe-fade kaya smooth ang scroll
  const onScroll = (e) => {
    const box = e.currentTarget
    const bar = box.querySelector('.pd-tabs')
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
    <div className={`ap-layer pd-v2${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <div className="pd-screen pd-screen--layer">
      <TopBar patient={patient} compact={compact} stuck={stuck}
        onBack={goBack}
        onAction={(name) => say(`${name}: not connected yet`)} />

      <main className="pd-content" ref={scroller} onScroll={onScroll}>
        {loading ? <DetailsSkeleton /> : (
          <>
            <PatientHero patient={patient}
              onCopyMrn={() => copy(patient.mrn || MRN, 'Record number')}
              onAction={(name) => say(`${name}: not connected yet`)} />
            <ProfileTabs tab={tab} stuck={stuck} onTab={goTab} onMore={() => openSheet('records')} />
            <div className="pd-body" key={tab}>
              {tab === 'Personal Information' ? (
                <InfoSections patient={patient} />
              ) : (
                <div className="pd-empty">
                  <Icon name={record.icon} size={44} />
                  <h2>{record.label}</h2>
                  <p>This record&apos;s contents were not part of the original design.</p>
                </div>
              )}
            </div>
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