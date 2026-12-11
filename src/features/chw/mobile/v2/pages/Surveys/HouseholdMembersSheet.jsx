import { useEffect, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { MemberBody } from '@/features/chw/mobile/v2/pages/Households/HouseholdDetails'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdMembers.css'

const FILTERS = ['Active', 'Inactive', 'Transferred']

/* Sheet at member cards na galing sa Households: walang sariling disenyo */
export default function HouseholdMembersSheet({ household, members, onClose }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('Active')
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const close = () => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(onClose, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220)
  }
  const drag = useSheetDrag(close)
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const text = q.trim().toLowerCase()
  const base = members.filter((m) => !text || `${m.name} ${m.mrn} ${m.tags.map((t) => t.label).join(' ')}`.toLowerCase().includes(text))
  const list = base.filter((m) => m.status === filter)

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={close} />
      <div className={`ap-sheet hc-pick sv-msheet${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="sv-m-t">
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-pick__head">
            <div className="hc-pick__title">
              <h2 id="sv-m-t">Household Members</h2>
              <p>{household.name}</p>
            </div>
            <button type="button" className="pl-round" aria-label="Close" onClick={close}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>

        <label className="pl-search hc-pick__search">
          <MagnifierIcon size={20} aria-hidden="true" />
          <input type="search" value={q} placeholder="Search household member..." aria-label="Search household member" onChange={(e) => setQ(e.target.value)} />
        </label>

        <div className="pl-chips" role="group" aria-label="Member status">
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} className={`pl-chip${filter === f ? ' is-on' : ''}`} onClick={() => setFilter(f)}>
              {f}<span>{base.filter((m) => m.status === f).length}</span>
            </button>
          ))}
        </div>

        <div className="mem-scroll">
          {/* .pd-screen: para gumana ang member card styles ng Household Details (display: contents, walang layout) */}
          <div className="pd-screen" style={{ display: 'contents' }}>
            {list.length ? (
              <ul className="pl-list hm-list" key={filter}>
                {list.map((m, i) => (
                  <li key={m.id} className={`hm-item${m.status !== 'Active' ? ' is-off' : ''}`} style={{ '--i': i % 8 }}>
                    <div className={`pl-row hm-row${m.status !== 'Active' ? ' is-off' : ''}`}><MemberBody m={m} /></div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="pl-empty" role="status">{text ? `No results for “${q.trim()}”.` : `No ${filter.toLowerCase()} members.`}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}