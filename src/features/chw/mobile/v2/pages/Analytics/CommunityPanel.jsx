import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import './CommunityPanel.css'

/* isang maliit na button sa ibabaw ng mapa: bubukas ang buong listahan ng barangay */
export default function CommunityPanel({ count, onBrowse }) {
  return (
    <button type="button" className="cp__browse" onClick={onBrowse} aria-label={`Browse all ${count} barangays`}>
      Browse all<b>{count}</b>
    </button>
  )
}

/* bottom sheet: search + buong listahan. Pansara: X, scrim, Esc */
export function CommunityBrowse({ communities, onOpen, onClose }) {
  const [q, setQ] = useState('')
  const panel = useRef(null)

  useEffect(() => {
    const opener = document.activeElement
    panel.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', onKey, true)
    return () => { window.removeEventListener('keydown', onKey, true); opener?.focus?.() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase()
    return communities
      .filter((c) => !s || `${c.name} ${c.city}`.toLowerCase().includes(s))
      .sort((a, b) => b.count - a.count)
  }, [communities, q])

  return (
    <div className="cb" role="dialog" aria-modal="true" aria-labelledby="cb-title">
      <button type="button" className="cb__scrim" aria-label="Close" tabIndex={-1} onClick={onClose} />
      <div className="cb__panel" ref={panel} tabIndex={-1}>
        <span className="cb__grab" aria-hidden="true" />
        <header className="cb__head">
          <div>
            <h2 id="cb-title">All barangays</h2>
            <p aria-live="polite">{rows.length} of {communities.length} · most households first</p>
          </div>
          <button type="button" className="cb__x" aria-label="Close all barangays" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>

        <div className="cb__tools">
          <input type="search" className="cb__find" placeholder="Search barangay or city" aria-label="Search barangays" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {rows.length ? (
          <ul className="cb__list">
            {rows.map((c) => (
              <li key={c.id}>
                <button type="button" className="cb__row" onClick={() => onOpen(c)}>
                  <span className="cb__name"><strong>{c.name}</strong><small>{c.city}</small></span>
                  <span className="cb__n"><b>{c.count}</b>{c.count === 1 ? 'household' : 'households'}</span>
                  <Icon name="right" size={16} />
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="cb__empty">No barangay matches “{q}”.</p>}
      </div>
    </div>
  )
}