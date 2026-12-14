import { useCallback, useEffect, useRef, useState } from 'react'
import { translate } from './surveyLang'

const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const LABEL = {
  saved: 'Saved on this device',
  syncing: 'Syncing…',
  synced: 'Synced',
  offline: 'Saved · waiting for internet',
}

/* mock auto-sync: palitan ng totoong sync queue.
   Laging naka-save muna sa device, tapos itutulak sa server kapag online (debounced) */
export default function useSurveySync(hasSavedProgress, hasProgress) {
  const [sync, setSync] = useState(() => (hasSavedProgress ? 'synced' : null))
  const timer = useRef(null)
  const progress = useRef(hasProgress)
  progress.current = hasProgress

  const push = useCallback(() => {
    clearTimeout(timer.current)
    if (!navigator.onLine) return setSync('offline')
    setSync('saved')
    timer.current = setTimeout(() => {
      setSync('syncing')
      timer.current = setTimeout(() => setSync('synced'), wait(900))
    }, wait(1200))
  }, [])
  const clear = useCallback(() => { clearTimeout(timer.current); setSync(null) }, [])

  useEffect(() => {
    const online = () => setSync((s) => { if (s === 'offline') { queueMicrotask(push); return 'syncing' } return s })
    const offline = () => setSync((s) => (s ? 'offline' : s))
    const hidden = () => { if (document.visibilityState === 'hidden' && progress.current) push() }
    window.addEventListener('online', online)
    window.addEventListener('offline', offline)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('online', online)
      window.removeEventListener('offline', offline)
      document.removeEventListener('visibilitychange', hidden)
      clearTimeout(timer.current)
    }
  }, [push])

  return { sync, push, clear }
}

export function SyncNote({ status }) {
  return (
    <span className={`cn-sync${status ? ` cn-sync--${status}` : ''}`} role={status ? 'status' : undefined} aria-live={status ? 'polite' : undefined}>
      {status && <><i aria-hidden="true" />{translate(LABEL[status])}</>}
    </span>
  )
}

/* True kapag nakadikit na sa taas ng .ap-scroll ang element */
export function useStuck() {
  const ref = useRef(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const el = ref.current
    const box = el?.closest('.ap-scroll')
    if (!el || !box) return undefined
    const check = () => setStuck(el.getBoundingClientRect().top <= box.getBoundingClientRect().top + 1)
    check()
    box.addEventListener('scroll', check, { passive: true })
    return () => box.removeEventListener('scroll', check)
  }, [])
  return [ref, stuck]
}