import { useEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { ArrowsPointingInIcon, ArrowsPointingOutIcon } from '@heroicons/react/24/outline'
import AssessModal from '../modals/AssessModal'
import NoteModal from '../modals/NoteModal'
import { VARIANTS } from '../components/VariantPicker'

const WIDTH = 1440
const HEIGHT = 900
const PATIENT = { name: 'Santos, Maria Andrea', id: 'MR-00003', sex: 'Female', born: 'Apr 12, 2002 (24 y)', tags: ['PWD', 'Philhealth', 'Pregnant'] }
const NOTE = { provider: 'On, Life', specialty: 'Cardiologist', status: 'In Progress', time: '9:18 AM' }
const none = () => {}
const EASE = { duration: 450, easing: 'cubic-bezier(.32, .72, 0, 1)' }
// shrinks the full screen onto the card: same scale on both axes (no stretching), extra height is clipped
const morph = (card, screen) => {
  const k = card.width / screen.width
  return {
    transform: `translate(${card.left - screen.left}px, ${card.top - screen.top}px) scale(${k})`,
    clipPath: `inset(0 0 ${Math.max(0, screen.height - card.height / k)}px 0 round 16px)`,
  }
}
const OPEN = { transform: 'none', clipPath: 'inset(0 0 0px 0 round 0px)' }
const timing = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? { duration: 0 } : EASE)
// the Redesign uses the glass soft containers, the Original keeps the original ones
const GLASS = VARIANTS.find(([key, label]) => /glass/i.test(`${key} ${label}`) && /soft/i.test(`${key} ${label}`))?.[0] ?? 'original'

// [component, original, redesign]
const CHANGES = {
  Assessment: [
    ['Containers', 'Original', 'Glass soft'],
    ['Layout', 'Default modal layout', '380px left column, content and footer on the right'],
    ['Patient info', 'Name, birth date and sex list', 'Patient card replaces the list'],
    ['Encounter Details', 'Regular fields', 'Collapsible card'],
    ['Section nav', 'Default list', 'Numbered cards, check mark when complete'],
    ['Content', 'All sections in one scroll', 'One section at a time, short fade'],
  ],
  Note: [
    ['Containers', 'Original', 'Glass soft'],
    ['Layout', 'Header on top, nav and content below', '380px left column, content and footer on the right'],
    ['Patient card', 'In the header', 'In the left column, 60px photo'],
    ['Actions', 'Row of icons', 'Three-dot menu, or the Icons option'],
    ['Section nav', 'Default list', 'Numbered cards, check mark when complete'],
    ['Content', 'All sections in one scroll', 'One section at a time, short fade'],
  ],
}
export const MODAL_SPECS = [['Modal', 'dialog.am'], ['Title bar', '.nm-title'], ['Patient card', '.nm-pcard'], ['Nav', '.nm-nav'], ['Nav item', '.nm-nav button[aria-current]'], ['Container', '.nm-group'], ['Footer', '.nm-foot']]

export default function ModalContainers({ target }) {
  const [which, setWhich] = useState('Assessment')
  const [layout, setLayout] = useState('redesign')
  const [content, setContent] = useState('With content')
  const [body, setBody] = useState(null)
  const [size, setSize] = useState({ width: 864, height: 540 })
  const [full, setFull] = useState(false)
  const holder = useRef(null)
  const shell = useRef(null)
  const busy = useRef(false)
  const box = useRef(null)

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])

  // card preview: a scaled 1440 × 900 screen. Full screen: the modal at its real size
  const scale = full ? 1 : Math.min(1, size.width / WIDTH)

  // the popover top layer covers the page without moving the iframe, so typed values stay
  // switch mode and size the iframe in the same frame, so the modal never renders at the old size
  const show = (next) => {
    flushSync(() => setFull(next))
    flushSync(() => setSize({ width: box.current.clientWidth, height: box.current.clientHeight }))
  }
  const expand = () => {
    const el = shell.current
    if (busy.current) return
    busy.current = true
    const from = el.getBoundingClientRect()
    holder.current.style.height = `${from.height}px`
    el.popover = 'manual'
    el.showPopover()
    show(true)
    el.animate([{ ...morph(from, el.getBoundingClientRect()), opacity: 0.4 }, { ...OPEN, opacity: 1 }], timing())
      .finished.finally(() => { busy.current = false })
  }
  const collapse = async () => {
    const el = shell.current
    if (busy.current) return
    busy.current = true
    const end = morph(holder.current.getBoundingClientRect(), el.getBoundingClientRect())
    const motion = el.animate([{ ...OPEN, opacity: 1 }, { opacity: 1, offset: 0.6 }, { ...end, opacity: 0 }], { ...timing(), fill: 'forwards' })
    await motion.finished
    el.hidePopover()
    el.removeAttribute('popover')
    holder.current.style.height = ''
    show(false)
    motion.cancel()
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }) // the card fades back in
    busy.current = false
  }

  useEffect(() => {
    if (!full) return
    const key = (e) => { if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); collapse() } }
    const windows = [window, body?.ownerDocument.defaultView].filter(Boolean)
    windows.forEach((w) => w.addEventListener('keydown', key))
    return () => windows.forEach((w) => w.removeEventListener('keydown', key))
  }, [full, body])

  // the iframe gives the modal its own desktop viewport, so its media queries match the real app
  const load = (e) => {
    const doc = e.currentTarget.contentDocument
    document.querySelectorAll('style, link[rel=stylesheet]').forEach((node) => doc.head.appendChild(node.cloneNode(true)))
    const extra = doc.createElement('style')
    extra.textContent = 'body { margin: 0; display: grid; place-items: center; height: 100vh; overflow: hidden; background: #B8C4D0 } .yk { display: contents } .yk dialog.nm.am { position: relative; inset: auto; margin: 0 }'
    doc.head.appendChild(extra)
    target.current = doc.body
    setBody(doc.body)
  }

  const toggle = (label, options, value, onPick) => (
    <div className="cd-toggle" role="group" aria-label={label}>
      {options.map(([key, text]) => <button type="button" key={key} aria-pressed={key === value} onClick={() => onPick(key)}>{text}</button>)}
    </div>
  )
  const preview = { layout, variant: layout === 'redesign' ? GLASS : 'original', onLayout: setLayout, empty: content === 'Empty' }

  return (
    <>
      <div ref={holder}>
      <div ref={shell} className={full ? 'cd-shell cd-full' : 'cd-shell'}>
      <div className="cd-row">
        {toggle('Modal', [['Assessment', 'Assessment'], ['Note', 'Note']], which, setWhich)}
        {toggle('Layout', [['original', 'Original'], ['redesign', 'Redesign']], layout, setLayout)}
        {toggle('Content', [['With content', 'With content'], ['Empty', 'Empty']], content, setContent)}
        <button type="button" className="cd-expand" onClick={full ? collapse : expand}>{full ? <ArrowsPointingInIcon aria-hidden="true" /> : <ArrowsPointingOutIcon aria-hidden="true" />}{full ? 'Exit full screen (Esc)' : 'Full screen'}</button>
      </div>
      <div ref={box} className="cd-frame" style={full ? undefined : { height: HEIGHT * scale }}>
        <iframe title={`${which} modal preview`} srcDoc="<!doctype html><html><head></head><body></body></html>" onLoad={load} width={full ? size.width : WIDTH} height={full ? size.height : HEIGHT} style={{ transform: `scale(${scale})` }} />
      </div>
      </div>
      </div>
      {body && createPortal(
        <div className="yk">
          {which === 'Assessment'
            ? <AssessModal key={content} patient={PATIENT} preview={preview} onClose={full ? collapse : none} />
            : <NoteModal key={content} note={NOTE} date="Nov 3, 2026" patient={PATIENT} preview={preview} onClose={full ? collapse : none} />}
        </div>, body)}
      <div className="cd-changes">
        <table>
          <thead><tr><th>Component</th><th>Original</th><th>Redesign (proposal)</th></tr></thead>
          <tbody>{CHANGES[which].map(([name, before, after]) => <tr key={name}><th scope="row">{name}</th><td>{before}</td><td>{after}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  )
}