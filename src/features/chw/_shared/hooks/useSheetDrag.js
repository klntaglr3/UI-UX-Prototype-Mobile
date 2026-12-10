import { useRef, useState } from 'react'

export default function useSheetDrag(onDismiss) {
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
    d.v = (dy - d.lastY) / Math.max(1, now - d.lastT)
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
