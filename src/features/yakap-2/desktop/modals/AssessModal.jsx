import { useEffect, useRef, useState } from 'react'
import { XMarkIcon, ChevronDownIcon } from '@heroicons/react/24/outline'
import { ArrowDownOnSquareIcon } from '@heroicons/react/20/solid'
import { MinimalisticMagnifierIcon } from '@solar-icons/react/linear/minimalistic-magnifier'
import { Blank } from '../components/NoteFields'
import EmptySections from '../components/EmptySections'
import NoteSections, { SECTIONS, sectionLabel } from '../components/NoteSections'
import { PatientCard, REQUIRED } from './NoteModal'
import { CheckIcon as SolarCheckIcon } from '@solar-icons/react/linear/check'
import VariantPicker from '../components/VariantPicker'
import useVariant from '../hooks/useVariant'
import './NoteModal.css'
import './AssessModal.css'

const pad = (n) => String(n).padStart(2, '0')

export default function AssessModal({ patient: p, focusField, onClose, onAction, preview }) {
  const dialog = useRef(null)
  const [now] = useState(() => new Date())
  const [error, setError] = useState('')
  const [tab, setTab] = useState(0)
  const [folded, setFolded] = useState(false)
  const body = useRef(null)
  const [done, setDone] = useState([])
  const check = () => {
    const data = new FormData(body.current.closest('form'))
    setDone(Object.keys(REQUIRED).filter((i) => REQUIRED[i].every((n) => String(data.get(n) || '').trim())).map(Number))
  }
  const openTab = (i) => { setTab(i); body.current.scrollTop = 0 }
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
  const [last, first] = p.name.split(', ')
  const born = p.born.split(' (')[0]
  const info = [['Last Name', last], ['First Name', first], ['Middle Name', p.middle], ['Date of Birth', born], ['Sex', p.sex]]

  useEffect(() => {
    if (preview) return // embedded preview: no modal, no focus stealing
    if (!dialog.current.open) dialog.current.showModal()
    dialog.current.focus() // no focus ring on the X when the modal opens
  }, [])

  // galing sa Errors/Warnings: buksan ang section at i-focus ang field
  useEffect(() => {
    if (!focusField) return
    const find = (name) => dialog.current.querySelector(`[name="${name}"]`)
    // lumalabas lang ang facilitator kapag may napili nang healthcare provider
    let el = find(focusField) || (focusField === 'facilitator' && find('facilitator-role'))
    if (!el) return
    if (el.type === 'hidden') el = el.closest('.nm-field').querySelector('.dd__field') // Dropdown
    const i = [...body.current.querySelectorAll('[data-section]')].indexOf(el.closest('[data-section]'))
    if (i >= 0) setTab(i)
    const t = setTimeout(() => { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }) }, 100)
    return () => clearTimeout(t)
  }, [])

  const save = (e) => {
    const data = new FormData(e.currentTarget.form)
    const missing = [['date', 'Date'], ['time', 'Time'], ['provider', 'Provider']].filter(([k]) => !data.get(k)?.trim()).map(([, l]) => l)
    if (missing.length) { setFolded(false); return setError(`Required: ${missing.join(', ')}`) }
    onAction?.('Save assessment', p, data)
    onClose()
  }

  return (
    <dialog ref={dialog} open={preview ? true : undefined} tabIndex={-1} className="nm am am-assess" data-variant={preview?.variant ?? variant} data-layout={layout} aria-labelledby="am-title" onClose={(e) => e.target === dialog.current && onClose()}>
      <header className="nm-title"><h1 id="am-title">Health Screening and Assessment</h1>
        <div className="nm-layouts" role="group" aria-label="Modal layout">
          {[['original', 'Original'], ['redesign', 'Redesign']].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={layout === key} onClick={() => pickLayout(key)}>{label}</button>
          ))}
        </div>
        {!preview && <VariantPicker value={variant} onChange={pickVariant} />}<button type="button" aria-label="Close" onClick={onClose}><XMarkIcon /></button></header>
      <form className="am-form" onSubmit={(e) => e.preventDefault()} onChange={() => { setError(''); check() }} onClick={() => requestAnimationFrame(check)}>
        <div className="am-main">
          <aside className="am-side">
            <PatientCard patient={p} full />
            <div className={`am-fields ${folded ? 'is-folded' : ''}`}>
            <button type="button" className="am-fold" aria-expanded={!folded} onClick={() => setFolded(!folded)}>Encounter Details<ChevronDownIcon aria-hidden="true" /></button>
            <div className="am-clip"><div className="am-inner">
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
            </div></div>
            </div>
            <dl>{info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || '-'}</dd></div>)}</dl>
            <nav className="nm-nav" aria-label="Note sections">
              {SECTIONS.map((s, i) => <button type="button" key={s} aria-current={i === tab ? 'step' : undefined} data-done={done.includes(i) || undefined} onClick={() => openTab(i)}>{done.includes(i) && <span className="nm-done" role="img" aria-label="Complete"><SolarCheckIcon aria-hidden="true" /></span>}{sectionLabel(s, p.sex)}</button>)}
            </nav>
          </aside>
          <div className="nm-body am-body" ref={body} data-tab={tab}>

            <Blank.Provider value={true}>{preview?.empty ? <EmptySections /> : <NoteSections patient={p} />}</Blank.Provider>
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