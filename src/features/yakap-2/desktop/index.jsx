import { useEffect, useMemo, useRef, useState } from 'react'
import { UserIcon, Bars3Icon, ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon } from '@heroicons/react/24/outline'
import Icon from './components/Icons'
import PatientProfile from './components/PatientProfile'
import Konsulta from './components/Konsulta'
import Claims from './components/Claims'
import AssessModal from './modals/AssessModal'
import abad from './assets/abad.png'
import orb from './assets/orb.svg'
import amethystLogo from './assets/amethyst-grace-logo.png'
import './YakapDesktop.css'

const NAV = ['Dashboard', 'Referrals', 'Patients', 'Households', 'Appointments', 'Admissions', 'Assessments', 'Claims', 'Surveys', 'Reports', 'Admin']
// Sidebar items with a dropdown: [name, icon]
const CHILDREN = { Patients: [['Patients', 'Patients'], ['YAKAP', 'Assessments']] }
const ACTIONS = ['Schedule Appointment', 'View Face Sheet', 'Deactivate', 'Check CEC Portal']
const PAGE_SIZE = 10

// Fictional sample records. Pass real data through the `patients` prop.
const SAMPLES = [
  { name: 'Abad, Marcellus Theo', born: 'Sep 12, 1998 (28 y)', sex: 'Male', address: ['62 Ilang-Ilang Street', 'Pasig, MMN 1600'], tags: ['PWD', 'Discharged'] },
  { name: 'Reyes, Carlo', born: 'Mar 18, 1992 (34 y)', sex: 'Male', address: ['8 Blk. 2 Mabini St.', 'Bacolod-kalawi, LAS 9316'], tags: ['PWD', 'Admitted'] },
  { name: 'Santos, Maria Andrea', born: 'Apr 12, 2002 (24 y)', sex: 'Female', address: ['20 Rizal Boulevard, Matina', 'Davao City, DAS 8000'], tags: ['Pregnant', 'Discharged', 'Philhealth', 'YAKAP', 'PWD'] },
]
const DEMO = Array.from({ length: 141 }, (_, i) => ({
  ...SAMPLES[i % 3], id: `MR-${String(i + 1).padStart(5, '0')}`, active: true,
  fpe: i % 6 === 2, // kalahati ng may YAKAP badge ay For FPE
}))
// Demo patient
DEMO[0] = { ...DEMO[0], id: 'MR-00111', photo: abad, details: {
  date: '11/25/2026', dob: '09/12/1998', mobile: '998 562 2304', email: 'MT.abad@gmail.com', marital: 'Married',
  city: 'Pasig', province: 'Metro Manila (MMN)', barangay: 'San Antonio', zip: '1600', session: '5', allergies: 'Dust and pollen',
} }

// Shows the placeholder when there is no photo or the photo fails to load
function Avatar({ src }) {
  const [failed, setFailed] = useState(null)
  if (src && failed !== src) return <img src={src} alt="" onError={() => setFailed(src)} />
  return (
    <i aria-hidden="true">
      <UserIcon />
    </i>
  )
}

function pageList(page, total) {
  if (total <= 6) return Array.from({ length: total }, (_, i) => i + 1)
  if (page <= 3) return [1, 2, 3, 4, '…', total]
  if (page >= total - 2) return [1, '…', total - 3, total - 2, total - 1, total]
  return [1, '…', page, '…', total]
}

export default function Yakap2DesktopApp({
  patients = DEMO,
  facilityLogo = amethystLogo,
  facility = 'Amethyst Grace Medical Center',
  user = 'Charelle',
  onNavigate, onAction, onAddPatient, onCheckEligibility, onScan, onChat,
}) {
  const [nav, setNav] = useState('Patients')
  const [menuOpen, setMenuOpen] = useState(false)
  const [tab, setTab] = useState('Active')
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [assessing, setAssessing] = useState(null)
  const quickRef = useRef(null)
  const [openGroup, setOpenGroup] = useState('Patients')

  const goTo = (item) => { setNav(item); setSelected(null); setMenuOpen(false); onNavigate?.(item) }

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        quickRef.current?.focus()
      }
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return patients.filter((p) =>
      (tab === 'All' || p.active === (tab === 'Active')) &&
      (!q || [p.name, p.id, ...p.tags].join(' ').toLowerCase().includes(q)))
  }, [patients, tab, query])

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PAGE_SIZE
  const search = (value) => { setQuery(value); setPage(1) }

  return (
    <div className="yk">
      <header className="yk-top">
        <button type="button" className="yk-menu" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon name="menu" /></button>
        <img className="yk-logo" src={orb} alt="eHealth logo" />
        <form className="yk-quick" onSubmit={(e) => { e.preventDefault(); const v = quickRef.current.value; setDraft(v); search(v) }}>
          <Icon name="search" />
          <input ref={quickRef} aria-label="Quick search" placeholder="Quick search..." />
          <kbd>CtrlK</kbd>
        </form>
        <div className="yk-facility"><span aria-hidden="true">{facilityLogo ? <img src={facilityLogo} alt="" /> : '✚'}</span><p>{facility}</p></div>
        <div className="yk-user"><span>{user}</span><b>{user[0]}</b></div>
      </header>

      <nav className={`yk-side ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        {NAV.map((item) => {
          const children = CHILDREN[item]
          if (!children) return (
            <button type="button" key={item} title={item} aria-current={nav === item ? 'page' : undefined} onClick={() => goTo(item)}>
              <Icon name={item} /><span>{item}</span>
            </button>
          )
          const active = children.some(([child]) => child === nav)
          const open = openGroup === item
          return (
            <div className={`yk-group ${open ? 'is-open' : ''}`} key={item}>
              <button type="button" title={item} className={active ? 'is-active' : undefined} aria-expanded={open} aria-controls={`yk-sub-${item}`}
                onClick={() => {
                  if (active) return setOpenGroup(open ? null : item)
                  setOpenGroup(item)
                  setNav(children[0][0]); setSelected(null); onNavigate?.(children[0][0]) // drawer stays open to show the children
                }}>
                <Icon name={item} /><span>{item}</span><ChevronDownIcon className="yk-caret" aria-hidden="true" />
              </button>
              <div className="yk-sub" id={`yk-sub-${item}`}>
                <div>
                  {children.map(([child, icon]) => (
                    <button type="button" key={child} title={child} aria-current={nav === child ? 'page' : undefined} onClick={() => goTo(child)}>
                      <Icon name={icon} /><span>{child}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </nav>
      {menuOpen && <div className="yk-scrim" onClick={() => setMenuOpen(false)} />}

      <main className={`yk-main ${selected ? 'yk-main--profile' : ''}`}>
        {selected ? <PatientProfile key={selected.id} patient={selected} Avatar={Avatar} /> : nav === 'YAKAP' ? <Konsulta pageList={pageList} onAssess={(member, focusField) => setAssessing({ ...member, focusField })} onAction={onAction} /> : nav === 'Claims' ? <Claims pageList={pageList} onAssess={(member, focusField) => setAssessing({ ...member, focusField })} onAction={onAction} /> : nav !== 'Patients' ? (
          <div className="yk-title"><div><h1>{nav}</h1><p>This section has no content yet.</p></div></div>
        ) : (
          <>
            <div className="yk-title">
              <div><h1>Patients</h1><p>List of all patients in your organization.</p></div>
              <div className="yk-buttons">
                <button type="button" className="yk-btn" onClick={onCheckEligibility}><Icon name="search" />Check Eligibility</button>
                <button type="button" className="yk-btn yk-btn--primary" onClick={onAddPatient}><Icon name="plus" />Add a New Patient</button>
              </div>
            </div>

            <section className="yk-card">
              <form className="yk-search" onSubmit={(e) => { e.preventDefault(); search(draft) }}>
                <input aria-label="Search patients" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={'Search name, record number, or tag like "e-prescription" ...'} />
                <button type="button" aria-label="Scan QR code" onClick={onScan}><Icon name="qr" /></button>
                <button type="submit"><Icon name="search" />Search</button>
              </form>
              <div className="yk-tabs">
                {['All', 'Active', 'Inactive'].map((t) => (
                  <button type="button" key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setPage(1) }}>{t}</button>
                ))}
              </div>
            </section>

            <section className="yk-card yk-table" aria-label="Patient list">
              <div className="yk-row yk-head"><span>Name<Bars3Icon className="yk-sort" /></span><span>Address</span><span>Status</span><span /></div>
              {rows.slice(start, start + PAGE_SIZE).map((p) => (
                <article className="yk-row" key={p.id}>
                  <div className="yk-person">
                    <Avatar src={p.photo} />
                    <div>
                      <small>{p.id}</small>
                      <button type="button" className="yk-link yk-name" onClick={() => { setSelected(p); onAction?.('Open', p) }}>{p.name}</button>
                      <div>{p.born}</div><div>{p.sex}</div>
                      <ul>{p.tags.map((t) => <li key={t} data-tag={t}>{t}</li>)}</ul>
                    </div>
                  </div>
                  <address>{p.address[0]}<br />{p.address[1]}</address>
                  <div className="yk-status">
  <em className={p.active ? '' : 'is-off'}>{p.active ? 'Active' : 'Inactive'}</em>
  {p.fpe && <span>For FPE</span>}
</div>
                  <div className="yk-actions">
{(p.fpe ? [ACTIONS[0], 'Assess', ...ACTIONS.slice(1)] : ACTIONS).map((a) => {
  const label = a === 'Deactivate' && !p.active ? 'Activate' : a
  return (
    <button type="button" className="yk-link" key={a}
      onClick={() => { if (a === 'Assess') setAssessing(p); onAction?.(label, p) }}>
      {label}
    </button>
  )
})}
                  </div>
                </article>
              ))}
              {!rows.length && <p className="yk-empty">No patients found. Try another name, record number, or tag.</p>}
            </section>

            <footer className="yk-foot">
              <p>Showing <b>{rows.length ? start + 1 : 0}</b> to <b>{Math.min(start + PAGE_SIZE, rows.length)}</b> of <b>{rows.length}</b> results</p>
              <div className="yk-pages">
                <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeftIcon /></button>
                {pageList(current, pages).map((n, i) => (
                  <button type="button" key={i} disabled={n === '…'} aria-current={n === current ? 'page' : undefined} onClick={() => setPage(n)}>{n}</button>
                ))}
                <button type="button" aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)}><ChevronRightIcon /></button>
              </div>
            </footer>
          </>
        )}
      </main>
      {assessing && <AssessModal key={assessing.id} patient={assessing} focusField={assessing.focusField} onClose={() => setAssessing(null)} onAction={onAction} />}
      <button type="button" className="yk-chat" aria-label="Open chat, 2 unread" onClick={onChat}><Icon name="chat" /><b>2</b></button>
    </div>
  )
}