import { useEffect, useRef, useState } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { ArrowDownOnSquareIcon } from '@heroicons/react/20/solid'
import { MinimalisticMagnifierIcon } from '@solar-icons/react/linear/minimalistic-magnifier'
import { Blank } from '../components/NoteFields'
import NoteSections from '../components/NoteSections'
import { PatientCard } from './NoteModal'
import VariantPicker from '../components/VariantPicker'
import useVariant from '../hooks/useVariant'
import './NoteModal.css'
import './AssessModal.css'

const pad = (n) => String(n).padStart(2, '0')

export default function AssessModal({ patient: p, onClose, onAction }) {
  const dialog = useRef(null)
  const [now] = useState(() => new Date())
  const [error, setError] = useState('')
  const [variant, pickVariant] = useVariant()

  const [layout, setLayout] = useState(() => {
    try { return localStorage.getItem('note-layout') || 'original' } catch { return 'original' }
  })
  const pickLayout = (v) => {
    setLayout(v)
    try { localStorage.setItem('note-layout', v) } catch { /* storage blocked */ }
  }
  const [last, first] = p.name.split(', ')
  const born = p.born.split(' (')[0]
  const info = [['Last Name', last], ['First Name', first], ['Middle Name', p.middle], ['Date of Birth', born], ['Sex', p.sex]]

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
    dialog.current.focus() // no focus ring on the X when the modal opens
  }, [])

  const save = (e) => {
    const data = new FormData(e.currentTarget.form)
    const missing = [['date', 'Date'], ['time', 'Time'], ['provider', 'Provider']].filter(([k]) => !data.get(k)?.trim()).map(([, l]) => l)
    if (missing.length) return setError(`Required: ${missing.join(', ')}`)
    onAction?.('Save assessment', p, data)
    onClose()
  }

  return (
    <dialog ref={dialog} tabIndex={-1} className="nm am am-assess" data-variant={variant} data-layout={layout} aria-labelledby="am-title" onClose={(e) => e.target === dialog.current && onClose()}>
      <header className="nm-title"><h1 id="am-title">Health Screening and Assessment</h1>
        <div className="nm-layouts" role="group" aria-label="Modal layout">
          {[['original', 'Original'], ['redesign', 'Redesign']].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={layout === key} onClick={() => pickLayout(key)}>{label}</button>
          ))}
        </div>
        <VariantPicker value={variant} onChange={pickVariant} /><button type="button" aria-label="Close" onClick={onClose}><XMarkIcon /></button></header>
      <form className="am-form" onSubmit={(e) => e.preventDefault()} onChange={() => setError('')}>
        <div className="am-main">
          <aside className="am-side">
            <PatientCard patient={p} full />
            <div className="am-fields">
            <fieldset>
              <legend>Date / Time *</legend>
              <div className="am-when">
                <input type="date" name="date" aria-label="Date" defaultValue={`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`} />
                <input type="time" name="time" aria-label="Time" defaultValue={`${pad(now.getHours())}:${pad(now.getMinutes())}`} />
              </div>
            </fieldset>
            <label><span>Provider *</span>
              <span className="am-search"><input name="provider" placeholder="Search..." autoComplete="off" /><MinimalisticMagnifierIcon aria-hidden="true" /></span>
            </label>
            <label><span>Reason for Consultation</span><textarea name="reason" rows="2" /></label>
            </div>
            <dl>{info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || '-'}</dd></div>)}</dl>
          </aside>
          <div className="nm-body am-body">
            <Blank.Provider value={true}><NoteSections /></Blank.Provider>
          </div>
        </div>
        <footer className="nm-foot">
          {error && <span role="alert">{error}</span>}
          <button type="button" className="nm-btn am-close" onClick={onClose}>Close</button>
          <button type="button" className="nm-btn nm-save" onClick={save}><ArrowDownOnSquareIcon />Save</button>
        </footer>
      </form>
    </dialog>
  )
}   