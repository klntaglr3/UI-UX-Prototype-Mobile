import { useEffect, useState } from 'react'
import { ArrowDownTrayIcon, ArrowUpTrayIcon, BanknotesIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, DocumentChartBarIcon, ExclamationTriangleIcon, UsersIcon, XCircleIcon } from '@heroicons/react/24/outline'
import Icon from './Icons'
import { SECTIONS } from './NoteSections'
import { REQUIRED } from '../modals/NoteModal'
import { IssuesModal, ConsultModal } from '../modals/KonsultaModals'

const VIEWS = [['Registered Members', UsersIcon], ['Konsulta Reports', DocumentChartBarIcon]]
const STATUSES = ['All', 'For FPE', 'For Consultation', 'Completed'] // ang New Patient ay nasa Referrals
const ACTIONS = { 'For FPE': ['Assess', 'View Files'], 'For Consultation': ['Assess', 'View Files'], Completed: ['New Consultation', 'View Files'] }
const PAGE_SIZE = 10

// Demo records lang. Ipasa ang totoong data sa `members` prop.
// pcu at mca = 'Not started' | 'Pending' | 'Done', errors = galing sa form validation
const WORDS = ['ONE', 'TWELVE', 'EIGHT', 'ELEVEN', 'TWO', 'SIX']
// Sample lang: dapat galing sa validation ng assessment form
const CONSULT_ERRORS = [
  'At least one Laboratory/Imaging Examination is required',
  'At least one Pertinent Findings per System (HEENT, Chest, Heart, Abdomen, Genitourinary, Rectal, Skin, or Neuro) is required',
  'BMI is required', 'Blood Pressure (Diastolic) is required', 'Blood Pressure (Systolic) is required',
  'Chief Complaint is required', 'Diagnosis is required', 'FPE is not yet submitted', 'Heart Rate (bpm) is required',
  'Height (cm) is required', 'History of Illness is required', 'Management plan is required',
  'No valid enlistment found. The assessment date must be on or after the 2026 enlistment date.',
  'Respiratory Rate (bpm) is required', 'Temperature (C) is required', 'Weight (kg) is required',
]
const FIELDS = {
  Laboratory: 'lab', Pertinent: 'findings', 'Blood Pressure (Diastolic)': 'bp-diastolic', 'Blood Pressure (Systolic)': 'bp-systolic',
  BMI: 'weight', Chief: 'complaint', Diagnosis: 'diagnosis', 'Heart Rate': 'heart-rate', Height: 'height', History: 'history',
  Management: 'plan', Respiratory: 'resp-rate', Temperature: 'temperature', Weight: 'weight',
}
const VITAL = ['weight', 'height', 'bp-systolic', 'bp-diastolic', 'heart-rate', 'resp-rate', 'temperature']
const toIssue = (text) => {
  const field = FIELDS[Object.keys(FIELDS).find((k) => text.includes(k))]
  return { text, field, group: !field ? 'Needs action outside this form' : VITAL.includes(field) ? 'Vital signs and measurements' : 'Consultation details' }
}
export const CONSULT_ISSUES = CONSULT_ERRORS.map(toIssue)
// For FPE: galing sa REQUIRED ng Health Screening and Assessment (wala ang language, may default na)
const LABELS = {
  'service-method': 'Method of service delivery', copayment: 'Co-payment', 'fpe-class': 'FPE classification', pmh: 'Past medical history',
  immunization: 'Immunization history', fmh: 'Family medical history', medications: 'Current medications', 'allergy-food': 'Food allergy',
  'allergy-med': 'Medication allergy', smoking: 'Smoking history', alcohol: 'Alcohol consumption', substance: 'Substance abuse',
  diet: 'Dietary intake', activity: 'Physical activity', fluoride: 'Fluoride toothpaste use', mental: 'Mental health or traumatic life events',
  'ros-general': 'Review of systems: General', 'ros-skin': 'Review of systems: Skin', 'ros-heent': 'Review of systems: HEENT',
  'general-survey': 'General survey', 'bp-systolic': 'Blood pressure (systolic)', 'bp-diastolic': 'Blood pressure (diastolic)',
  'heart-rate': 'Heart rate', 'resp-rate': 'Respiratory rate', temperature: 'Temperature', weight: 'Weight', height: 'Height',
  facilitator: 'Name of FPE facilitator', 'facilitator-role': 'Healthcare provider',
}
export const fpeIssues = () => [
  { text: 'Provider is required', field: 'provider', group: 'Encounter Details' },
  ...Object.entries(REQUIRED).flatMap(([i, names]) => names.filter((n) => LABELS[n]).map((n) => ({ text: `${LABELS[n]} is required`, field: n, group: SECTIONS[i] }))),
]
const shortDate = (iso) => new Date(`${iso}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const STEPS = ['Not started', 'Pending', 'Done']
const DEMO_MEMBERS = Array.from({ length: 36 }, (_, i) => {
  const status = i < 21 ? 'For FPE' : i < 26 ? 'For Consultation' : 'Completed'
  return {
    id: `0325${String(22063508 + i).padStart(8, '0')}`,
    name: `SDSGH LN ${WORDS[i % 6]}, DEPENDENT ${WORDS[i % 6]}`,
    registered: '2026-01-01', status,
    pcu: status === 'Completed' ? 'Done' : STEPS[(i + 2) % 3], mca: status !== 'For FPE' ? 'Done' : STEPS[i % 3],
    errors: status === 'For FPE' && i % 2 === 0 ? fpeIssues() : status === 'For Consultation' && i % 2 === 1 ? CONSULT_ISSUES : [],
    born: 'Jan 1, 2000 (26 y)', sex: 'Female', tags: [],
  }
})

const STEP_ICONS = { 'Not started': XCircleIcon, Pending: ClockIcon, Done: CheckIcon }
function Check({ label, value = 'Not started' }) {
  const Glyph = STEP_ICONS[value]
  return (
    <div className="yk-kn-cell">
      <b>{label}</b>
      <span className="yk-kn-check" data-step={value} role="img" aria-label={`${label}: ${value}`} title={value}><Glyph aria-hidden="true" /></span>
    </div>
  )
}

const dateProps = (label, value, set) => ({
  'aria-label': label, placeholder: label, value, type: value ? 'date' : 'text', className: 'yk-kn-date',
  onChange: (e) => set(e.target.value),
  onFocus: (e) => { e.target.type = 'date' },
  onBlur: (e) => { if (!e.target.value) e.target.type = 'text' },
})

function exportCsv(rows) {
  // unahan ng ' ang mga formula para hindi patakbuhin ng Excel
  const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
  const lines = [['PIN', 'Name', 'Date Registered', 'PCU Liveness', 'MCA', 'Status'], ...rows.map((m) => [m.id, m.name, m.registered, m.pcu, m.status === 'For Consultation' ? '' : m.mca, m.status])]
  const url = URL.createObjectURL(new Blob([lines.map((l) => l.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }))
  Object.assign(document.createElement('a'), { href: url, download: 'members.csv' }).click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export default function Konsulta({ members = DEMO_MEMBERS, pageList, onAssess, onAction }) {
  const [view, setView] = useState(VIEWS[0][0])
  const [status, setStatus] = useState('All')
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [exported, setExported] = useState(false)
  const [issues, setIssues] = useState(null)

  const [consult, setConsult] = useState(null)
  const assess = (m, field) => {
    setIssues(null)
    if (m.status === 'For FPE') return onAssess?.(m, field)
    setConsult({ member: m, field })
  }

  useEffect(() => {
    if (!exported) return
    const t = setTimeout(() => setExported(false), 2000)
    return () => clearTimeout(t)
  }, [exported])

  const q = query.trim().toLowerCase()
  const rows = members.filter((m) =>
    (status === 'All' || m.status === status) && (!q || m.name.toLowerCase().includes(q)) &&
    (!from || m.registered >= from) && (!to || m.registered <= to))
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PAGE_SIZE
  const hasMca = status !== 'For Consultation'
  const rowClass = `yk-row yk-kn ${hasMca ? '' : 'no-mca'}`
  const reset = (set) => (v) => { set(v); setPage(1) }

  return (
    <>
      <div className="yk-title">
        <div><h1>Konsulta</h1><p>View and manage registered members, request slips, and generate tranche reports.</p></div>
        <div className="yk-buttons">
          <button type="button" className="yk-btn yk-btn--primary" onClick={() => onAction?.('Generate Report')}><Icon name="plus" />Generate Report</button>
        </div>
      </div>

      <div className="yk-kn-bar">
        <div className={`yk-kn-views ${view === VIEWS[1][0] ? 'is-second' : ''}`} role="group" aria-label="Konsulta view">
          {VIEWS.map(([name, Glyph]) => (
            <button type="button" key={name} aria-pressed={view === name} onClick={() => setView(name)}><Glyph aria-hidden="true" />{name}</button>
          ))}
        </div>
        {view === VIEWS[0][0] && (
          <div className="yk-kn-tools">
            <label className="yk-btn"><ArrowDownTrayIcon aria-hidden="true" />Import List
              <input type="file" accept=".csv,.xlsx" onChange={(e) => { const file = e.target.files[0]; if (file) onAction?.('Import List', file); e.target.value = '' }} />
            </label>
            <button type="button" className="yk-btn" disabled={!rows.length} onClick={() => { exportCsv(rows); setExported(true) }}>
              {exported ? <CheckIcon className="yk-kn-done" aria-hidden="true" /> : <ArrowUpTrayIcon aria-hidden="true" />}
              <span aria-live="polite">{exported ? 'Exported' : 'Export List'}</span>
            </button>
          </div>
        )}
      </div>

      {view !== VIEWS[0][0] ? <p className="yk-card yk-empty">No reports yet.</p> : (
        <>
          <section className="yk-card">
            <form className="yk-search yk-kn-search" onSubmit={(e) => { e.preventDefault(); reset(setQuery)(draft) }}>
              <input aria-label="Search name" placeholder="Search name..." value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button type="submit"><Icon name="search" />Search</button>
              <input {...dateProps('From date', from, reset(setFrom))} />
              <input {...dateProps('To date', to, reset(setTo))} />
            </form>
            <div className="yk-tabs">
              {STATUSES.map((s) => <button type="button" key={s} aria-pressed={status === s} onClick={() => reset(setStatus)(s)}>{s}</button>)}
            </div>
          </section>

            <section className="yk-card yk-table" aria-label="Registered members">
            <div className={`${rowClass} yk-head`}><span>Name</span><span>Date Registered</span><span>PCU Liveness</span>{hasMca && <span>MCA</span>}<span>Status</span><span>Errors/Warnings</span><span /></div>
            {rows.slice(start, start + PAGE_SIZE).map((m) => (  
              <article className={rowClass} key={m.id}>
                <div><small>PIN: {m.id}</small><strong>{m.name}</strong></div>
                <div>{shortDate(m.registered)}</div>
                <Check label="PCU" value={m.pcu} />
                {hasMca && (m.status === 'For Consultation' ? <div className="yk-kn-cell yk-kn-na">—</div> : <Check label="MCA" value={m.mca} />)}
                <div><em data-status={m.status}>{m.status}</em></div>
                {m.errors?.length > 0
                  ? <div><button type="button" className="yk-kn-issues" title="Errors/Warnings" aria-label={`${m.errors.length} errors and warnings`} onClick={() => setIssues(m)}><ExclamationTriangleIcon aria-hidden="true" /><b>{m.errors.length}</b></button></div>
                  : <div className="yk-kn-na yk-kn-noissue">—</div>}
                <div className="yk-actions">
                  {ACTIONS[m.status]?.map((a) => (
                    <button type="button" className="yk-link" key={a} title={a === 'Assess' && m.status === 'For Consultation' ? 'Add new consultation' : undefined}
                      onClick={() => { if (a === 'Assess' || a === 'New Consultation') assess(m); onAction?.(a, m) }}>{a}</button>
                  ))}
                  {m.status === 'Completed' && <button type="button" className="yk-link" onClick={() => onAction?.('Ready for billing', m)}>Ready for billing</button>}

                </div>
              </article>
            ))}
            {!rows.length && <p className="yk-empty">No members found. Try another name, status, or date.</p>}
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
      {consult && <ConsultModal member={consult.member} focusField={consult.field} onClose={() => setConsult(null)}
        onSave={(data) => { onAction?.('Save consultation', consult.member, data); setConsult(null) }} />}
      {issues && <IssuesModal member={issues.status === 'For FPE' ? issues : { ...issues, errors: issues.errors.map((e) => ({ ...e, field: undefined, group: 'Consultation' })) }} onFix={(field) => assess(issues, field)} onClose={() => setIssues(null)} />}
    </>
  )
}   