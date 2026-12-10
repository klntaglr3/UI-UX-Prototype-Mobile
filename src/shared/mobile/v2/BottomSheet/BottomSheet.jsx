import { useEffect, useRef, useState } from 'react'
import '@/features/chw/mobile/v2/pages/PatientDetails.css'

export default function BottomSheet({ title, onClose, footer, children }) {
  const closingRef = useRef(false)
  const drag = useRef(null)
  const [closing, setClosing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [offset, setOffset] = useState(0)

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
    d.v = (dy - d.lastY) / Math.max(1, now - d.lastT)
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
            <button type="button" className="pd-round pd-sheet__close" aria-label="Close" onClick={() => dismiss()}>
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
