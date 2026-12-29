import { useEffect, useRef, useState } from 'react'

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Grows from the button that opened the dialog, and shrinks back into it
function frames(dialog, origin) {
  if (!origin?.isConnected || origin === document.body) {
    return [{ transform: 'scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }]
  }
  const d = dialog.getBoundingClientRect()
  const o = origin.getBoundingClientRect()
  const x = o.left + o.width / 2 - (d.left + d.width / 2)
  const y = o.top + o.height / 2 - (d.top + d.height / 2)
  return [
    { transform: `translate(${x}px, ${y}px) scale(.15, .06)`, opacity: 0 },
    { transform: `translate(${x * 0.3}px, ${y * 0.3}px) scale(.6, .75)`, opacity: 1, offset: 0.45 },
    { transform: 'none', opacity: 1 },
  ]
}

export default function useMacDialog(onClose) {
  const ref = useRef(null)
  const closing = useRef(false)
  const [origin] = useState(() => document.activeElement)

  useEffect(() => {
    const el = ref.current
    if (el.open) return
    el.showModal()
    if (!reduceMotion()) el.animate(frames(el, origin), { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)' })
  }, [origin])

  const close = (then = onClose) => {
    const el = ref.current
    if (closing.current) return
    closing.current = true
    const done = () => { el.close(); then() }
    if (reduceMotion()) return done()
    el.dataset.closing = ''
    el.animate(frames(el, origin).reverse().map(({ offset, ...f }) => f), { duration: 320, easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' })
      .onfinish = done
  }

  return [ref, close]
}