import { useState } from 'react'
import { CalendarIcon, ClockIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import NoteModal from '../modals/NoteModal'
import './MDNotes.css'

const SECTIONS = ['Assessments', 'Wound History', 'Vital Signs', 'Vital Sign Thresholds']
const ACTIONS = ['Edit', 'Manage Superbill', 'Upload', 'Preview']
const GASTRO = 'Gastrostomy tube replacement due to routine maintenance and to ensure proper tube function and safe feeding.'

// Demo records. `date` is ISO so the date filter can compare strings.
export const DEMO_NOTES = [
  ['Gastrostomy tube Replacement', GASTRO, '2026-11-04', '8:00 AM'],
  ['New Patient', '', '2026-11-03', '11:13 AM'],
  ['YAKAP FPE', '', '2026-11-03', '9:18 AM'],
  ['Gastrostomy tube Replacement', GASTRO, '2026-10-28', '8:00 AM'],
  ['Consultation', 'Headache', '2026-10-19', '8:00 AM'],
].map(([title, text, date, time], id) => ({ id, title, text, date, time, provider: 'On, Life', specialty: 'Cardiologist', status: 'In Progress' }))

const pretty = (iso) => new Date(`${iso}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function MDNotes({ notes = [], patient, onAction }) {
  const [section, setSection] = useState(SECTIONS[0])
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [open, setOpen] = useState(null)
  const q = query.trim().toLowerCase()
  const rows = notes.filter((n) =>
    (!q || `${n.title} ${n.text} ${n.provider}`.toLowerCase().includes(q)) &&
    (!from || n.date >= from) && (!to || n.date <= to))

  const dateInput = (label, value, set) => (
    <input className="md-date" aria-label={label} placeholder={label} value={value}
      type={value ? 'date' : 'text'} onChange={(e) => set(e.target.value)}
      onFocus={(e) => { e.target.type = 'date' }} onBlur={(e) => { if (!e.target.value) e.target.type = 'text' }} />
  )

  return (
    <div className="md">
      <nav className="md-nav" aria-label="MD notes sections">
        {SECTIONS.map((s) => <button type="button" key={s} aria-current={s === section ? 'true' : undefined} onClick={() => setSection(s)}>{s}</button>)}
      </nav>

      {section !== SECTIONS[0] ? <p className="md-empty">{section} has no records yet.</p> : (
        <div className="md-body">
          <form className="md-search" onSubmit={(e) => { e.preventDefault(); setQuery(draft) }}>
            <div>
              <input aria-label="Search note or provider" placeholder="Search note or provider..." value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button type="submit"><MagnifyingGlassIcon />Search</button>
            </div>
            {dateInput('From date', from, setFrom)}
            {dateInput('To date', to, setTo)}
          </form>

          <div className="md-table">
            <div className="md-row md-head"><span>Note</span><span>Provider</span><span>Status</span><span /></div>
            {rows.map((n) => (
              <article className="md-row" key={n.id}>
                <div>
                  <h3>{n.title}</h3>
                  {n.text && <p>{n.text}</p>}
                  <time dateTime={n.date}><CalendarIcon />{pretty(n.date)}</time>
                  <time><ClockIcon />{n.time}</time>
                </div>
                <div className="md-provider">{n.provider}</div>
                <div><em>{n.status}</em></div>
                <div>{ACTIONS.map((a) => <button type="button" className="yk-link" key={a} onClick={() => { if (a === 'Edit' && n.title === 'YAKAP FPE') setOpen(n); onAction?.(a, n) }}>{a}</button>)}</div>
              </article>
            ))}
            {!rows.length && <p className="md-empty">No notes found.</p>}
          </div>
        </div>
      )}
      {open && <NoteModal note={open} patient={patient} date={pretty(open.date)} onClose={() => setOpen(null)} onAction={onAction} />}
    </div>
  )
}