import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronDownIcon } from '@heroicons/react/20/solid'
import { MinimalisticMagnifierIcon } from '@solar-icons/react/linear/minimalistic-magnifier'
import './Dropdown.css'

// Floats above the page (top layer), so it never stretches the form
export function Menu({ as: Tag = 'span', children, ...props }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const field = el.parentElement
    if (!el.matches(':popover-open')) el.showPopover()
    const place = () => {
      const r = field.getBoundingClientRect()
      const below = window.innerHeight - r.bottom - 12
      const up = below < 200 && r.top > below
      Object.assign(el.style, {
        left: `${r.left}px`,
        width: `${r.width}px`,
        maxHeight: `${Math.min(240, up ? r.top - 12 : below)}px`,
        top: up ? 'auto' : `${r.bottom + 4}px`,
        bottom: up ? `${window.innerHeight - r.top + 4}px` : 'auto',
      })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  })
  return <Tag ref={ref} popover="manual" {...props}>{children}</Tag>
}

export default function Dropdown({ value = '', options, onChange, name, label, placeholder = 'Select...', searchable, className = '' }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const list = searchable ? options.filter((o) => o.toLowerCase().includes(query.trim().toLowerCase())) : options
  const close = () => { setOpen(false); setQuery('') }
  const pick = (o) => { onChange(o); close() }

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && open) { e.preventDefault(); close() }
    if (e.key === 'Enter' && searchable && e.target.tagName === 'INPUT') { e.preventDefault(); if (open && query.trim() && list[0]) pick(list[0]) }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    if (!open) return setOpen(true)
    const items = [...e.currentTarget.querySelectorAll('[role=option]')]
    const next = items.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)
    items[(next + items.length) % items.length]?.focus()
  }

  return (
    <span className={`dd ${open ? 'is-open' : ''} ${className}`} onKeyDown={onKeyDown}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}>
      {searchable ? (
        <input className="dd__field" role="combobox" aria-label={label} aria-expanded={open} autoComplete="off"
          placeholder={open && value ? value : placeholder} value={query || (open ? '' : value)}
          onFocus={(e) => { e.target.select(); setOpen(true) }} onClick={() => setOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setOpen(true) }} />
      ) : (
        <button type="button" className={`dd__field ${value ? '' : 'is-empty'}`} aria-label={`${label}: ${value || 'none'}`}
          aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
          {value || placeholder}
        </button>
      )}
      {searchable
        ? <MinimalisticMagnifierIcon className="dd__chevron" aria-hidden="true" />
        : <ChevronDownIcon className="dd__chevron" aria-hidden="true" />}
      {name && <input type="hidden" name={name} value={value} />}
      {open && (
        <Menu className="dd__menu" role="listbox" onMouseDown={(e) => e.preventDefault()}>
          {list.map((o) => <button type="button" role="option" aria-selected={o === value} key={o} onClick={() => pick(o)}>{o}</button>)}
          {!list.length && <span className="dd__none">No results.</span>}
        </Menu>
      )}
    </span>
  )
}