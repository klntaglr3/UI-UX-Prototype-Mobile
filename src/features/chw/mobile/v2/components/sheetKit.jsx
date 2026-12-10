import { useRef, useState } from 'react'
import SOLAR from '@/features/chw/_shared/components/solarIcons'

/* Small pieces shared by the Create Household screen and its sheets */
export const Icon = ({ name, size = 18, className }) => (
  <svg className={className} aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOLAR[name] }} />
)
export const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
)
export const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
    <path d="M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z" />
  </svg>
)
export const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
)

/* Drag a sheet down to close it (same behavior as the Patient Details sheets) */
export function useSheetDrag(onDismiss) {
  const drag = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [offset, setOffset] = useState(0)

  const onPointerDown = (e) => {
    if (e.target.closest('button')) return
    drag.current = { startY: e.clientY, lastY: 0, lastT: performance.now(), v: 0 }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const dy = Math.max(0, e.clientY - d.startY)
    const now = performance.now()
    d.v = (dy - d.lastY) / Math.max(1, now - d.lastT) // px/ms
    d.lastY = dy
    d.lastT = now
    setOffset(dy)
  }
  const onPointerUp = () => {
    const d = drag.current
    if (!d) return
    drag.current = null
    setDragging(false)
    if (d.lastY > 120 || d.v > 0.6) onDismiss()
    else setOffset(0)
  }

  return {
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
    reset: () => { drag.current = null; setDragging(false); setOffset(0) },
    cls: dragging ? ' is-dragging' : '',
    sheetStyle: offset ? { transform: `translateY(${offset}px)` } : undefined,
    scrimStyle: offset ? { opacity: Math.max(0, 1 - offset / 360) } : undefined,
  }
}