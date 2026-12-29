import { useEffect, useRef, useState } from 'react'
import { XMarkIcon, UserIcon, CalendarIcon, ClockIcon, CheckIcon, ArrowsRightLeftIcon, PaperClipIcon, CalendarDaysIcon, EllipsisVerticalIcon } from '@heroicons/react/24/outline'
import { DocumentDuplicateIcon, UsersIcon, PrinterIcon, ArrowDownOnSquareIcon } from '@heroicons/react/20/solid'
import { CheckIcon as SolarCheckIcon } from '@solar-icons/react/linear/check'
import EmptySections from '../components/EmptySections'
import NoteSections, { SECTIONS, sectionLabel } from '../components/NoteSections'
import VariantPicker from '../components/VariantPicker'
import useVariant from '../hooks/useVariant'
import TagList from '../components/TagList'
import { Squares2X2Icon, PencilSquareIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline'
import './NoteModal.css'
import './AssessModal.css'

// halimbawa lang: section number (0 = una) : `name` ng required fields
export const REQUIRED = {
  1: ['language'],
  2: ['service-method', 'copayment'],
  3: ['fpe-class', 'pmh', 'immunization', 'fmh', 'medications', 'allergy-food', 'allergy-med'],
  4: ['smoking', 'alcohol', 'substance', 'diet', 'activity', 'fluoride', 'mental'],
  6: ['ros-general', 'ros-skin', 'ros-heent'],
  7: ['general-survey', 'bp-systolic', 'bp-diastolic', 'heart-rate', 'resp-rate', 'temperature', 'weight', 'height', 'facilitator', 'facilitator-role'],
}

const TOOLS = [
  ['Change Template', ArrowsRightLeftIcon],
  ['Copy from Previous Assessment', DocumentDuplicateIcon],
  ['Cosign', UsersIcon],
  ['Upload File', PaperClipIcon],
  ['Schedule Appointment', CalendarDaysIcon],
  ['Print', PrinterIcon],
]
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
  <TagList tags={patient.tags} max={full ? 1 : 2} />
</div>
        <span className="nm-pcard__sub">{patient.sex} · {patient.born.match(/\((\d+)/)?.[1]} yrs old<span className="nm-dob"> · {patient.born.split(' (')[0]}</span></span>
      </div>
    </div>
  )
}

export default function NoteModal({ note, date, patient, onClose, onAction, preview }) {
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
  const [saved, setLayout] = useState(() => {
    try { return localStorage.getItem('note-layout') || 'original' } catch { return 'original' }
  })
  const layout = preview?.layout ?? saved
  const pickLayout = (v) => {
    if (preview) return preview.onLayout(v)
    setLayout(v)
    try { localStorage.setItem('note-layout', v) } catch { /* storage blocked */ }
  }
  const [error, setError] = useState(false)
  const [actions, setActions] = useState(() => {
    try { return localStorage.getItem('note-actions') || 'dots' } catch { return 'dots' }
  })
  const pickActions = (v) => {
    setActions(v)
    try { localStorage.setItem('note-actions', v) } catch { /* storage blocked */ }
  }
  const [more, setMore] = useState(false)
  const [updated, setUpdated] = useState('11/3/2026 9:29:37 AM')

  useEffect(() => {
    if (preview) return // embedded preview: no modal, no focus stealing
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
    <dialog ref={dialog} open={preview ? true : undefined} tabIndex={-1} className="nm am md-note" data-variant={preview?.variant ?? variant} data-layout={layout} data-actions={actions} aria-labelledby="nm-title" onClose={(e) => e.target === dialog.current && onClose()}>
      <header className="nm-title"><h1 id="nm-title">Note</h1>
        <div className="nm-layouts" role="group" aria-label="Modal layout">
          {[['original', 'Original'], ['redesign', 'Redesign']].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={layout === key} onClick={() => pickLayout(key)}>{label}</button>
          ))}
        </div>
        <div className="nm-layouts nm-actions" role="group" aria-label="Actions style">
          {[['dots', 'Three dots'], ['icons', 'Icons']].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={actions === key} onClick={() => pickActions(key)}>{label}</button>
          ))}
        </div>
        {!preview && <VariantPicker value={variant} onChange={pickVariant} />}<button type="button" aria-label="Close" onClick={onClose}><XMarkIcon /></button></header>
      <div className="nm-head">
        <PatientCard patient={patient} />
        <div className="nm-side">
          <p className="nm-side__title">Health Screening and Assessment</p>
          
          <p className="nm-when"><span>{note.provider}</span>{note.specialty && <small className="nm-spec">{note.specialty}</small>}<i className="nm-break" /><span className="nm-when-status">{note.status}</span><CalendarIcon />{date}<ClockIcon />{note.time}</p>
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
          
            <div className="nm-tools">{TOOLS.map(([label, Tool]) => <button type="button" key={label} aria-label={label} data-tip={label} onClick={() => onAction?.(label, note)}><Tool /></button>)}</div> 
          </div>
        </div>
      </div>

      <div className="nm-main">
        <nav ref={nav} className="nm-nav" aria-label="Note sections">
          {SECTIONS.map((s, i) => <button type="button" key={s} aria-current={i === active ? 'step' : undefined} data-done={done.split(',').includes(String(i)) || undefined} onClick={() => go(i)}>{done.split(',').includes(String(i)) && <span className="nm-done" role="img" aria-label="Complete"><SolarCheckIcon aria-hidden="true" /></span>}{sectionLabel(s, patient?.sex)}</button>)}
        </nav>
        <form className="nm-body am-body" data-tab={active} ref={body} onScroll={spy} onChange={check} onClick={() => requestAnimationFrame(check)} onSubmit={(e) => e.preventDefault()}>
          {preview?.empty ? <EmptySections /> : <NoteSections patient={patient} />}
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