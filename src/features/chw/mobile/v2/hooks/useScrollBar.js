import { useCallback, useEffect, useRef, useState } from 'react'

/* Scroll-linked topbar: --p (0 → 1) sa .pd-topbar, kinukuwenta mula sa posisyon ng tabs.
   Nagre-render lang ang React kapag nagbago ang stuck (para sa shadow ng tabs / aria). */
export default function useScrollBar(barHeight = 61, range = 56) {
  const bar = useRef(null)
  const raf = useRef(0)
  const [stuck, setStuck] = useState(false)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const onScroll = useCallback((e) => {
    const box = e.currentTarget
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      const tabs = box.querySelector('.pd-tabs')
      if (!tabs) return
      // distansya ng tabs mula sa pinagdidikitan nila
      const gap = tabs.getBoundingClientRect().top - box.getBoundingClientRect().top - barHeight
      const p = Math.min(1, Math.max(0, 1 - gap / range))
      bar.current?.style.setProperty('--p', p.toFixed(3))
tabs.style.setProperty('--p', p.toFixed(3))
      setStuck(gap <= 1)
    })
  }, [barHeight, range])

  return { bar, stuck, onScroll }
}