import { useEffect, useState } from 'react'

export default function useVariant() {
  const [variant, setVariant] = useState(() => {
    try { return localStorage.getItem('am-variant') || 'original' } catch { return 'original' }
  })
  const pick = (v) => {
    setVariant(v)
    try { localStorage.setItem('am-variant', v) } catch { /* storage blocked */ }
  }
  // Hidden shortcut: Alt + Shift + D shows or hides the design switchers
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyD') {
        e.preventDefault()
        document.documentElement.classList.toggle('show-switchers')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return [variant, pick]
}