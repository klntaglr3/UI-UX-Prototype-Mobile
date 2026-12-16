import { useEffect, useRef, useState } from 'react'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { REGIONS, GEO, ORDER, LABEL, SELECT, WAIT } from './HouseholdCreate'
import { LocationSheet } from './HouseholdActions'

export const EMPTY_FILTER = { region: '', province: '', city: '', barangay: '', street: '', house: '', building: '' }

const short = (r = '') => r.split(' (')[0]
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

/* Mock households: "place" lang ang meron, kaya hinahanap sa GEO ang region at province */
function locate(h) {
  if (h.province) return h
  const [barangay, city] = h.place.split(', ')
  for (const [region, provinces] of Object.entries(GEO)) {
    for (const [province, cities] of Object.entries(provinces)) {
      if (cities[city]) return { region: short(region), province, city, barangay, street: h.street }
    }
  }
  return { barangay, city, street: h.street }
}

export function matchesFilter(h, f) {
  if (!f.region) return true
  const at = locate(h)
  const street = (at.street || '').toLowerCase()
  return ['region', 'province', 'city', 'barangay'].every((k) => !f[k] || short(at[k]) === f[k])
    && ['street', 'house', 'building'].every((k) => !f[k] || street.includes(f[k].toLowerCase()))
}

export default function HouseholdFilter({ value, onApply, onClose }) {
  const [draft, setDraft] = useState(value)
  const [level, setLevel] = useState(null)
  const [out, setOut] = useState(false)
  const timer = useRef(null)

  const close = (after) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(() => { after?.(); onClose() }, wait(220))
  }
  const drag = useSheetDrag(() => close())
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !level && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const regionKey = REGIONS.find((r) => short(r) === draft.region)
  const options = {
    region: REGIONS,
    province: Object.keys(GEO[regionKey] || {}),
    city: Object.keys(GEO[regionKey]?.[draft.province] || {}),
    barangay: GEO[regionKey]?.[draft.province]?.[draft.city] || [],
  }

  const choose = (key, picked) => {
    const next = key === 'region' ? short(picked) : picked
    setDraft((d) => {
      if (d[key] === next) return d
      const below = ORDER.slice(ORDER.indexOf(key) + 1)
      return { ...d, [key]: next, ...Object.fromEntries([...below, 'house', 'building'].map((k) => [k, ''])) }
    })
  }

  const streetText = [draft.house, draft.street].filter(Boolean).join(' ') + (draft.building ? `, ${draft.building}` : '')

  return (
    <>
      <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
        <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
        <div className={`ap-sheet hc-pick hf-sheet${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="hf-title">
          <div className="hc-drag">
            <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
            <div className="hc-pick__head">
              <div className="hc-pick__title"><h2 id="hf-title">Filter Households</h2></div>
              <button type="button" className="pl-round" aria-label="Close" onClick={() => close()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          </div>

          <div className="hf-body">
            {ORDER.map((key, i) => {
              const locked = i > 0 && !draft[ORDER[i - 1]]
              const text = key === 'street' ? streetText : draft[key]
              return (
                <div className="ap-field" key={key}>
                  <label className="ap-label" htmlFor={`hf-${key}`}>{LABEL[key]}</label>
                  <button type="button" id={`hf-${key}`} disabled={locked} aria-haspopup="dialog"
                    className={`ap-input ap-select${text ? '' : ' is-placeholder'}`} onClick={() => setLevel(key)}>
                    <span>{text || (locked ? WAIT[key] : SELECT[key])}</span>
                    <SolarIcon name="right" size={16} focusable={false} />
                  </button>
                </div>
              )
            })}
          </div>

          <div className="hf-foot">
            {draft.region && (
              <button type="button" className="ap-btn ap-btn--ghost" onClick={() => setDraft(EMPTY_FILTER)}>Clear all</button>
            )}
            <button type="button" className="ap-btn ap-btn--primary" disabled={!draft.region && !value.region}
              onClick={() => close(() => onApply(draft))}>Show Households</button>
          </div>
        </div>
      </div>

      {level && (
        <LocationSheet level={level} draft={draft} options={options} onLevel={setLevel} onChoose={choose}
          onStreet={(s) => setDraft((d) => ({ ...d, ...s }))} onClose={() => setLevel(null)} />
      )}
    </>
  )
}