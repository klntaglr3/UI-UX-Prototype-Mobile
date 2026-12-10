import { useCallback, useEffect, useRef, useState } from 'react'

// MOCKUP ONLY: walang camera, walang tunay na sukat.
const SAMPLE = { hr: 74, resp: 14 }
const DURATION = 9000

export function usePpg() {
  const [s, setS] = useState({ state: 'idle', progress: 0, result: null, error: '' })
  const T = useRef({ a: 0, b: 0, raf: 0 })

  const stop = useCallback(() => {
    clearTimeout(T.current.a); clearTimeout(T.current.b); cancelAnimationFrame(T.current.raf)
  }, [])
  useEffect(() => stop, [stop])

  const reset = useCallback(() => { stop(); setS({ state: 'idle', progress: 0, result: null, error: '' }) }, [stop])

  const start = useCallback(() => {
    stop()
    setS({ state: 'requesting', progress: 0, result: null, error: '' })
    T.current.a = setTimeout(() => {
      setS((p) => ({ ...p, state: 'waiting' }))
      T.current.b = setTimeout(() => {
        setS((p) => ({ ...p, state: 'scanning' }))
        const t0 = performance.now()
        let last = -1
        const tick = (now) => {
          const p = Math.min(100, Math.round(((now - t0) / DURATION) * 100))
          if (p !== last) {
            last = p
            if (p >= 100) { setS({ state: 'done', progress: 100, result: SAMPLE, error: '' }); return }
            setS((x) => ({ ...x, progress: p }))
          }
          T.current.raf = requestAnimationFrame(tick)
        }
        T.current.raf = requestAnimationFrame(tick)
      }, 1500)
    }, 700)
  }, [stop])

  return { ...s, start, stop, reset }
}