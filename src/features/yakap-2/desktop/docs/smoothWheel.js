import { gsap } from 'gsap'

// an inner box (dropdown, table, textarea) that can still scroll keeps the native behavior
function innerScroll(node, root, down) {
  for (; node && node !== root; node = node.parentElement) {
    const room = down ? node.scrollHeight - node.clientHeight - node.scrollTop > 1 : node.scrollTop > 0
    if (room && /auto|scroll/.test(getComputedStyle(node).overflowY)) return true
  }
  return false
}

// eases mouse wheel scrolling; touch, keyboard, scrollbar and trackpads stay native
export default function smoothWheel(el) {
  if (matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return () => {}
  let target = 0
  let tween = null
  const stop = () => { tween?.kill(); tween = null }
  const wheel = (e) => {
    const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY
    // small deltas come from trackpads, which are already smooth
    if (e.defaultPrevented || e.target.closest(':popover-open') || e.ctrlKey || Math.abs(delta) < 50 || Math.abs(e.deltaX) > Math.abs(delta) || innerScroll(e.target, el, delta > 0)) return stop()
    e.preventDefault()
    const from = tween?.isActive() ? target : el.scrollTop
    target = Math.max(0, Math.min(el.scrollHeight - el.clientHeight, from + delta))
    tween?.kill()
    tween = gsap.to(el, { scrollTop: target, duration: 0.6, ease: 'power3.out' })
  }
  el.addEventListener('wheel', wheel, { passive: false })
  el.addEventListener('pointerdown', stop)
  window.addEventListener('pointerdown', stop)
  window.addEventListener('keydown', stop)
  return () => {
    stop()
    el.removeEventListener('wheel', wheel)
    el.removeEventListener('pointerdown', stop)
    window.removeEventListener('pointerdown', stop)
    window.removeEventListener('keydown', stop)
  }
}