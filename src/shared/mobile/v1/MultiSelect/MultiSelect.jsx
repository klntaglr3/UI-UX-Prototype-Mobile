import { useEffect, useMemo, useRef, useState } from 'react'
import '@/features/chw/mobile/v1/pages/AddPatient.css'

export default function MultiSelect({
  id, options, value, onChange, placeholder = 'Search...',
  exclusive, allowCustom, maxLength = 60, invalid, describedBy,
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const root = useRef(null)
  const list = useRef(null)
  const text = q.trim()

  useEffect(() => {
    const away = (e) => { if (!root.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [])

  useEffect(() => {
    if (open) list.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [open])

  const shown = useMemo(() => options.filter((o) => o.toLowerCase().includes(text.toLowerCase())), [options, text])
  const exact = [...options, ...value].some((o) => o.toLowerCase() === text.toLowerCase())
  const canAdd = allowCustom && text && !exact

  const toggle = (o) => {
    if (value.includes(o)) return onChange(value.filter((x) => x !== o))
    onChange(o === exclusive ? [o] : [...value.filter((x) => x !== exclusive), o])
  }
  const pick = (o) => { toggle(o); setQ('') }
  const add = () => {
    if (!text) return
    const match = [...options, ...value].find((o) => o.toLowerCase() === text.toLowerCase())
    const item = match ?? text
    if (!value.includes(item)) toggle(item)
    setQ('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (canAdd) add()
      else if (shown.length === 1) pick(shown[0])
    } else if (e.key === 'Backspace' && !q && value.length) {
      onChange(value.slice(0, -1))
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className={`ms${open ? ' is-open' : ''}`} ref={root}>
      <div className={`ms__box${invalid ? ' is-invalid' : ''}`} onClick={() => setOpen(true)}>
        <div className="ms__row">
          <input
            id={id}
            className="ms__input"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            autoComplete="off"
            maxLength={maxLength}
            placeholder={placeholder}
            value={q}
            onFocus={() => setOpen(true)}
            onChange={(e) => { setQ(e.target.value); setOpen(true) }}
            onKeyDown={onKeyDown}
          />
          <button type="button" tabIndex={-1} className="ms__chev" aria-label={open ? 'Close list' : 'Open list'}
            onClick={(e) => { e.stopPropagation(); setOpen((o) => !o) }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
        </div>

        {value.length > 0 && (
          <div className="ms__tags">
            {value.map((v) => (
              <span key={v} className="ms__tag">
                {v}
                <button type="button" aria-label={`Remove ${v}`} onClick={(e) => { e.stopPropagation(); toggle(v) }}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {open && (
        <ul className="ms__list" id={`${id}-list`} ref={list} role="listbox" aria-multiselectable="true">
          {shown.map((o) => {
            const on = value.includes(o)
            return (
              <li key={o}>
                <button type="button" role="option" aria-selected={on} className={`ms__opt${on ? ' is-on' : ''}`} onClick={() => pick(o)}>
                  <span>{o}</span>
                  {on && (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  )}
                </button>
              </li>
            )
          })}
          {canAdd && (
            <li><button type="button" className="ms__opt ms__opt--add" onClick={add}>Add “{text}”</button></li>
          )}
          {!shown.length && !canAdd && <li className="ms__empty">No results</li>}
        </ul>
      )}
    </div>
  )
}