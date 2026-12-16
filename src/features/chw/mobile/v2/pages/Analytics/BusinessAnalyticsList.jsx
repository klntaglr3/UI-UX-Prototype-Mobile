import { useEffect, useMemo, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import { Widget6Icon } from '@solar-icons/react/linear/widget-6'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutListIcon, FilterHorizontalIcon } from '@hugeicons/core-free-icons'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { Row, ListRowSkeleton, PAGE } from '@/features/chw/mobile/v2/pages/Households/HouseholdList'
import { HomeGlyph } from './BusinessAnalyticsMap'

const CHIPS = ['All', 'Active', 'Inactive']

const CheckMark = () => (
  <svg className="ap-checkmark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

function CommunityRow({ c, index, onOpen }) {
  return (
    <li style={{ '--i': index % PAGE }}>
      <button type="button" className="pl-row hl-row" onClick={() => onOpen(c)}>
        <span className="pl-row__top">
          <span className="pl-avatar pl-avatar--user hl-avatar" aria-hidden="true"><HomeGlyph /></span>
          <span className="pl-row__id">
            <strong>{c.name}</strong>
            <span className="pl-row__meta"><span className="pl-tag pl-tag--mrn">{c.count} {c.count === 1 ? 'household' : 'households'}</span></span>
          </span>
          <Icon name="right" size={16} className="pl-row__chev" />
        </span>
        <span className="hl-addr"><Icon name="pin" size={16} />{c.city}</span>
      </button>
    </li>
  )
}

/* Kapareho ng My Households: search + filter, toggle, chips, card/compact, paged na may skeleton */
export default function BusinessAnalyticsList({
  households, communities, view, toggle, places, onFilter, onSearch, onOpenHousehold, onOpenCommunity, onScrolled,
}) {
  const scroller = useRef(null)
  const sentinel = useRef(null)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('All')
  const [layout, setLayout] = useState('cards')
  const [visible, setVisible] = useState(PAGE)
  const isHH = view === 'households'

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => { setVisible(PAGE); scroller.current?.scrollTo({ top: 0 }) }, [view, places])

  const base = useMemo(() => households.filter((h) => !places.length || places.includes(h.place)), [households, places])
  const hh = base.filter((h) => status === 'All' || h.status === status)
  const cm = useMemo(() => communities.filter((c) => !places.length || places.includes(c.id)), [communities, places])
  const total = isHH ? hh.length : cm.length
  const hasMore = total > visible

  useEffect(() => {
    if (loading || !hasMore || !sentinel.current) return undefined
    let timeout
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !timeout) timeout = setTimeout(() => setVisible((n) => n + PAGE), 700)
    }, { root: scroller.current })
    observer.observe(sentinel.current)
    return () => { observer.disconnect(); clearTimeout(timeout) }
  }, [loading, hasMore, visible, status, view, places, layout])

  return (
    <div className="ba-list" ref={scroller} onScroll={(e) => onScrolled(e.currentTarget.scrollTop > 60)}>
      <div className="pl-tools">
        <div className="pl-searchrow">
          <label className="pl-search">
            <MagnifierIcon size={20} aria-hidden="true" />
            <input type="search" readOnly value="" placeholder="Search household name or ID..." aria-label="Search households" onClick={onSearch} />
          </label>
          <button type="button" className={`pl-filterbtn${places.length ? ' has-filter' : ''}`} aria-label="Filter by location" aria-haspopup="dialog" onClick={onFilter}>
            <HugeiconsIcon icon={FilterHorizontalIcon} size={22} aria-hidden="true" />
          </button>
        </div>

        {toggle}

        {isHH && (
          <div className="pl-filters">
            <div className="pl-chips" role="group" aria-label="Status filter">
              {CHIPS.map((c) => (
                <button key={c} type="button" aria-pressed={status === c} className={`pl-chip${status === c ? ' is-on' : ''}`}
                  onClick={() => { setStatus(c); setVisible(PAGE) }}>
                  {c}<span>{base.filter((h) => c === 'All' || h.status === c).length}</span>
                </button>
              ))}
            </div>
            <button type="button" className="pl-switch" data-view={layout}
              aria-label={layout === 'cards' ? 'Switch to list view' : 'Switch to card view'}
              onClick={() => setLayout((v) => (v === 'cards' ? 'compact' : 'cards'))}>
              <span className="pl-switch__icon pl-switch__list"><HugeiconsIcon icon={LayoutListIcon} size={20} aria-hidden="true" /></span>
              <span className="pl-switch__icon pl-switch__grid"><Widget6Icon size={20} aria-hidden="true" /></span>
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <ul className="pl-list" aria-busy="true">{[0, 1, 2, 3, 4].map((i) => <ListRowSkeleton key={i} />)}</ul>
      ) : total ? (
        <>
          <ul key={`${view}-${layout}-${status}-${places.join()}`} className={`pl-list${isHH && layout === 'compact' ? ' pl-list--compact' : ''}`}>
            {isHH
              ? hh.slice(0, visible).map((h, i) => <Row key={h.id} h={h} index={i} compact={layout === 'compact'} onOpen={onOpenHousehold} />)
              : cm.slice(0, visible).map((c, i) => <CommunityRow key={c.id} c={c} index={i} onOpen={onOpenCommunity} />)}
          </ul>
          {hasMore && (
            <ul className="pl-list" ref={sentinel} aria-busy="true" aria-label="Loading more"><ListRowSkeleton /><ListRowSkeleton /></ul>
          )}
        </>
      ) : (
        <p className="pl-empty">{isHH ? 'No households match your filters.' : 'No barangays match your filters.'}</p>
      )}
    </div>
  )
}

/* Filter by location: kopya ng sheet sa My Households */
export function LocationSheet({ allPlaces, places, onToggle, onClear, onClose }) {
  const drag = useSheetDrag(onClose)
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })
  return (
    <div className="ap-sheet-wrap">
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={onClose} />
      <div className={`ap-sheet ap-sheet--pick ba-filter${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="ba-filter-t">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <h2 id="ba-filter-t">Filter by location</h2>
        <div className="ap-pick">
          {allPlaces.map((p) => {
            const on = places.includes(p)
            return (
              <button key={p} type="button" className="ap-pick__row" aria-pressed={on} aria-current={on ? 'true' : undefined} onClick={() => onToggle(p)}>
                <span>{p}</span>{on && <CheckMark />}
              </button>
            )
          })}
        </div>
        <button type="button" className="ap-btn ap-btn--primary" onClick={onClose}>Done</button>
        {places.length > 0 && <button type="button" className="ap-btn ap-btn--ghost" onClick={onClear}>Clear all</button>}
      </div>
    </div>
  )
}