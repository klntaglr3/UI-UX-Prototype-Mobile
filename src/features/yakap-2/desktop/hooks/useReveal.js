import { useEffect, useRef } from 'react'

// Ina-animate ang mga field na bagong lumabas (conditional) sa loob ng container ng marker
// Kinukulayan ang bawat "*" (required) nang hindi ginagalaw ang DOM. Kulay: ::highlight(required)
function markRequired(root) {
  if (!window.CSS?.highlights) return
  const ranges = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (let i = node.data.indexOf('*'); i !== -1; i = node.data.indexOf('*', i + 1)) {
      const range = new Range()
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      ranges.push(range)
    }
  }
  window.CSS.highlights.set('required', new window.Highlight(...ranges))
}

export default function useReveal() {
  const marker = useRef(null)

  useEffect(() => {
    const dialog = marker.current?.closest('dialog')
    if (!dialog) return
    markRequired(dialog)
    const observer = new MutationObserver(() => markRequired(dialog))
    observer.observe(dialog, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const root = marker.current?.parentElement
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new MutationObserver((changes) => {
      changes.forEach(({ addedNodes }) => addedNodes.forEach((el) => {
        if (!(el instanceof HTMLElement) || el.matches('.dd__menu, .dd__menu *, option')) return
        el.animate(
          [
            { opacity: 0, translate: '0 -10px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 350, easing: 'ease-out' },
        )
      }))
    })
    observer.observe(root, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  return marker
}