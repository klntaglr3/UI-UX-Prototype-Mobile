import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import { HugeiconsIcon } from '@hugeicons/react'
import { FilterHorizontalIcon } from '@hugeicons/core-free-icons'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import './ProviderSearch.css'

export default function ProviderSearch({ query, onQueryChange, location, onLocationChange, locations }) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [sheetHost, setSheetHost] = useState(null)
  const filterButtonRef = useRef(null)
  const closeTimer = useRef(null)

  const closeFilter = useCallback(() => {
    if (!open || closing) return
    setClosing(true)
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220
    closeTimer.current = setTimeout(() => {
      setOpen(false)
      setClosing(false)
    }, delay)
  }, [open, closing])
  const drag = useSheetDrag(closeFilter)

  useEffect(() => {
    if (!open) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeFilter()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, closeFilter])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const chooseLocation = (value) => {
    onLocationChange(value)
    closeFilter()
  }

  const openFilter = () => {
    const screen = filterButtonRef.current?.closest('.ap-screen')
    if (!screen) throw new Error('ProviderSearch must be rendered inside an .ap-screen.')
    drag.reset()
    setSheetHost(screen)
    setClosing(false)
    setOpen(true)
  }

  return (
    <div className="rp-search-tools">
      <label className="pl-search rp-search">
        <MagnifierIcon size={20} aria-hidden="true" />
        <input
          type="search"
          value={query}
          placeholder="Search provider or address..."
          aria-label="Search providers"
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>
      <button
        ref={filterButtonRef}
        type="button"
        className={`rp-filter-button${location ? ' is-active' : ''}`}
        aria-label="Filter providers by location"
        aria-expanded={open}
        aria-controls="rp-provider-filter-sheet"
        onClick={() => {
          if (open) closeFilter()
          else openFilter()
        }}
      >
        <HugeiconsIcon icon={FilterHorizontalIcon} size={20} aria-hidden="true" />
      </button>
      {open && sheetHost && createPortal(
        <div className={`ap-sheet-wrap${closing ? ' is-out' : ''}`}>
          <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={closeFilter} />
          <div className={`ap-sheet ap-sheet--pick rp-filter-sheet${drag.cls}`} style={drag.sheetStyle} id="rp-provider-filter-sheet" role="dialog" aria-modal="true" aria-labelledby="rp-filter-title">
            <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
            <h2 id="rp-filter-title">Filter by location</h2>
            <div className="ap-pick" role="group" aria-label="Provider locations">
              <button type="button" className="ap-pick__row" aria-current={!location ? 'true' : undefined} onClick={() => chooseLocation('')}>
                <span>All locations</span>
                {!location && <FilterCheck />}
              </button>
              {locations.map((item) => (
                <button key={item} type="button" className="ap-pick__row" aria-current={location === item ? 'true' : undefined} onClick={() => chooseLocation(item)}>
                  <span>{item}</span>
                  {location === item && <FilterCheck />}
                </button>
              ))}
            </div>
          </div>
        </div>,
        sheetHost
      )}
    </div>
  )
}

function FilterCheck() {
  return (
    <svg className="ap-checkmark ap-checkmark--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}
