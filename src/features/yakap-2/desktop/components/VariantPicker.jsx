import { useEffect, useRef, useState } from 'react'
import { SwatchIcon, CheckIcon } from '@heroicons/react/24/outline'
import './VariantPicker.css'

export const VARIANTS = [['original', 'Original'], ['glass', 'Glass'], ['frost', 'Frost'], ['mist', 'Mist'], ['soft', 'Soft'], ['delight', 'Delight'], ['glass-soft', 'Glass Soft']]

export default function VariantPicker({ value, onChange }) {
  const root = useRef(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const outside = (e) => { if (!root.current.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  return (
    <div className="vp" ref={root}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false) } }}>
      <button type="button" className="vp-btn" aria-label="Container style" title="Container style" aria-expanded={open} onClick={() => setOpen(!open)}>
        <SwatchIcon aria-hidden="true" />
      </button>
      {open && (
        <div className="vp-menu">
          {VARIANTS.map(([key, label]) => (
            <button type="button" key={key} aria-pressed={key === value} onClick={() => { onChange(key); setOpen(false) }}>
              <i className={`vp-dot vp-dot--${key}`} />{label}
              {key === value && <CheckIcon aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}