import { useEffect, useRef, useState } from 'react'
import { XMarkIcon, UserIcon, CalendarIcon, ClockIcon, CheckIcon, ArrowsRightLeftIcon, PaperClipIcon, CalendarDaysIcon, EllipsisVerticalIcon } from '@heroicons/react/24/outline'
import { DocumentDuplicateIcon, UsersIcon, PrinterIcon, ArrowDownOnSquareIcon } from '@heroicons/react/20/solid'
import { CheckIcon as SolarCheckIcon } from '@solar-icons/react/linear/check'
import NoteSections, { SECTIONS } from '../components/NoteSections'
import VariantPicker from '../components/VariantPicker'
import useVariant from '../hooks/useVariant'
import './NoteModal.css'
import './AssessModal.css'

// halimbawa lang: section number (0 = una) : `name` ng required fields
export const REQUIRED = {
  1: ['language'],
  2: ['surgery', 'family-known', 'smoking', 'alcohol', 'drugs', 'active'],
  5: ['fatsalt', 'vegetables', 'fruits', 'activity', 'diabetes', 'risk'],
}

const TOOLS = [['Transfer', ArrowsRightLeftIcon], ['Copy', DocumentDuplicateIcon], ['Care team', UsersIcon], ['Attachments', PaperClipIcon], ['Schedule', CalendarDaysIcon], ['Print', PrinterIcon]]

// Same design as the patient list card
export function PatientCard({ patient, full }) {
  if (!patient) return null
  const shown = full ? 1 : 2
  const extra = patient.tags.length - shown
  return (
    <div className="nm-pcard">
      {patient.photo ? <img className="nm-pcard__photo" src={patient.photo} alt="" /> : <span className="nm-pcard__photo" aria-hidden="true"><UserIcon /></span>}
      <div className="nm-pcard__id">
        <strong>{patient.name}{full && patient.middle ? ` ${patient.middle}` : ''}</strong>
        <div className="nm-pcard__tags">
          <span className="nm-tag nm-tag--mrn">{patient.id}</span>
          {patient.tags.slice(0, shown).map((t) => <span className="nm-tag" data-tag={t} key={t}>{t}</span>)}
          {extra > 0 && <span className="nm-tag nm-tag--more">+{extra}</span>}
        </div>
        <span className="nm-pcard__sub">{patient.sex} · {patient.born.match(/\((\d+)/)?.[1]} yrs old</span>
      </div>
    </div>
  )
}

export default function NoteModal({ note, date, patient, onClose, onAction }) {
  const dialog = useRef(null)
  const body = useRef(null)
  const nav = useRef(null)
  const [active, setActive] = useState(0)
  const [done, setDone] = useState('')
  const check = () => {
    const data = new FormData(body.current)
    setDone(Object.keys(REQUIRED).filter((i) => REQUIRED[i].every((n) => String(data.get(n) || '').trim())).join(','))
  }
  useEffect(check)
  const [variant, pickVariant] = useVariant()
  const [layout, setLayout] = useState(() => {
    try { return localStorage.getItem('note-layout') || 'original' } catch { return 'original' }
  })
  const pickLayout = (v) => {
    setLayout(v)
    try { localStorage.setItem('note-layout', v) } catch { /* storage blocked */ }
  }
  const [error, setError] = useState(false)
  const [more, setMore] = useState(false)
  const [updated, setUpdated] = useState('11/3/2026 9:29:37 AM')

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
    dialog.current.focus() // no focus ring on the X when the modal opens
  }, [])

  // Keeps the active item visible when the nav is a horizontal strip
  useEffect(() => {
    const item = nav.current.children[active]
    nav.current.scrollTo({ left: item.offsetLeft - nav.current.offsetLeft - 16 })
  }, [active])

  const sections = () => body.current.querySelectorAll('[data-section]')
  const spy = () => {
    const el = body.current
    if (el.scrollTop > 0) setError(true) // the original shows the notice once the form is scrolled
    if (tabbed()) return
    const top = el.getBoundingClientRect().top + 80
    let current = 0
    sections().forEach((s, i) => { if (s.getBoundingClientRect().top <= top) current = i })
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) current = SECTIONS.length - 1
    setActive(current)
  }
  const tabbed = () => layout === 'redesign' && window.matchMedia('(min-width: 1101px)').matches
  const go = (i) => {
    if (!tabbed()) return sections()[i].scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActive(i)
    body.current.scrollTop = 0
  }
  const submit = (action) => {
    setError(true) // demo: replace with real required-field validation
    if (action === 'Save') setUpdated(new Date().toLocaleString('en-US').replace(',', ''))
    onAction?.(action, note)
  }

  return (
    <dialog ref={dialog} tabIndex={-1} className="nm am md-note" data-variant={variant} data-layout={layout} aria-labelledby="nm-title" onClose={(e) => e.target === dialog.current && onClose()}>
      <header className="nm-title"><h1 id="nm-title">Note</h1>
        <div className="nm-layouts" role="group" aria-label="Modal layout">
          {[['original', 'Original'], ['redesign', 'Redesign']].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={layout === key} onClick={() => pickLayout(key)}>{label}</button>
          ))}
        </div>
        <VariantPicker value={variant} onChange={pickVariant} /><button type="button" aria-label="Close" onClick={onClose}><XMarkIcon /></button></header>
      <div className="nm-head">
        <PatientCard patient={patient} />
        <div className="nm-side">
          <p className="nm-side__title">Health Screening and Assessment</p>
          <p className="nm-when"><span>{note.provider}</span><em className="nm-status-inline">{note.status}</em><i className="nm-break" /><CalendarIcon />{date}<ClockIcon />{note.time}</p>
          <div className="nm-more"
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMore(false)}
            onKeyDown={(e) => { if (e.key === 'Escape' && more) { e.preventDefault(); setMore(false) } }}>
            <button type="button" className="nm-more__btn" aria-label="More actions" aria-expanded={more} onClick={() => setMore(!more)}><EllipsisVerticalIcon /></button>
            {more && (
              <div className="nm-more__menu" onMouseDown={(e) => e.preventDefault()}>
                {TOOLS.map(([label, Tool]) => <button type="button" key={label} onClick={() => { setMore(false); onAction?.(label, note) }}><Tool />{label}</button>)}
              </div>
            )}
          </div>
          <div className="nm-side__row">
            <em>{note.status}</em>
            <div className="nm-tools">{TOOLS.map(([label, Tool]) => <button type="button" key={label} aria-label={label} title={label} onClick={() => onAction?.(label, note)}><Tool /></button>)}</div>
          </div>
        </div>
      </div>

      <div className="nm-main">
        <nav ref={nav} className="nm-nav" aria-label="Note sections">
          {SECTIONS.map((s, i) => <button type="button" key={s} aria-current={i === active ? 'step' : undefined} data-done={done.split(',').includes(String(i)) || undefined} onClick={() => go(i)}>{done.split(',').includes(String(i)) && <span className="nm-done" role="img" aria-label="Complete"><SolarCheckIcon aria-hidden="true" /></span>}{s}</button>)}
        </nav>
        <form className="nm-body am-body" data-tab={active} ref={body} onScroll={spy} onChange={check} onSubmit={(e) => e.preventDefault()}>
          <NoteSections />
        </form>
      </div>

      <footer className="nm-foot">
        <i>Last updated: {updated}</i>
        {error && <span role="alert">1 required field is missing.</span>}
        <button type="button" className="nm-btn" onClick={() => submit('Mark reviewed')}><CheckIcon />Mark reviewed</button>
        <button type="button" className="nm-btn nm-save" onClick={() => submit('Save')}><ArrowDownOnSquareIcon />Save</button>
      </footer>
    </dialog>
  )
}