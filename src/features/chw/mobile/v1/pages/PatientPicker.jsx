import { useEffect, useRef, useState } from 'react'
import { MinimalisticMagnifierIcon } from '@solar-icons/react/linear/minimalistic-magnifier'
import { Widget6Icon } from '@solar-icons/react/linear/widget-6'
import { HugeiconsIcon } from '@hugeicons/react'
import { LayoutListIcon } from '@hugeicons/core-free-icons'
import OrbLoader from '@/features/chw/_shared/components/OrbLoader/OrbLoader'
import { PATIENTS, Row, ListRowSkeleton } from './PatientList'

const searchArt = Object.values(import.meta.glob('@/features/chw/mobile/v1/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]
const PAGE = 10
const ACTIVE = PATIENTS.filter((p) => p.status === 'Active')

// Parehong ugali ng Patient List (skeleton, lazy load, pull to refresh), active lang, walang status filter
export default function PatientPicker({ selected, onSelect, searchRef, onScrolledPast }) {
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [view, setView] = useState('cards')
  const [visible, setVisible] = useState(PAGE)
  const [scrolled, setScrolled] = useState(false)
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [ready, setReady] = useState(false)
  const scroller = useRef(null)
  const sentinel = useRef(null)
  const startY = useRef(null)
  const refreshTimer = useRef(null)
  const holding = pull >= 40
  const compact = view === 'compact'

  const q = query.trim().toLowerCase()
  const results = ACTIVE.filter((p) => !q || p.name.toLowerCase().includes(q) || p.mrn.toLowerCase().includes(q) || p.tags.some((t) => t.label.toLowerCase().includes(q)))
  const shown = results.slice(0, visible)
  const hasMore = results.length > shown.length

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1100)
    return () => { clearTimeout(t); clearTimeout(refreshTimer.current); onScrolledPast(false) }
  }, [])

  // Puno na ang orb pagkatapos ng 0.9s na hold
  useEffect(() => {
    if (!holding) return setReady(false)
    const t = setTimeout(() => setReady(true), 900)
    return () => clearTimeout(t)
  }, [holding])

  useEffect(() => {
    if (loading || refreshing || !hasMore) return undefined
    let t
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !t) t = setTimeout(() => setVisible((n) => n + PAGE), 900)
    }, { root: scroller.current })
    io.observe(sentinel.current)
    return () => { io.disconnect(); clearTimeout(t) }
  }, [loading, refreshing, hasMore, visible, view, query])

  const onTouchStart = (e) => {
    startY.current = !loading && !refreshing && scroller.current.scrollTop <= 0 ? e.touches[0].clientY : null
  }
  const onTouchMove = (e) => {
    if (startY.current === null) return
    setPull(Math.min(80, Math.max(0, (e.touches[0].clientY - startY.current) / 2)))
  }
  const onTouchEnd = () => {
    if (startY.current === null) return
    startY.current = null
    setPull(0)
    if (!ready) return
    setRefreshing(true)
    refreshTimer.current = setTimeout(() => { setVisible(PAGE); setRefreshing(false) }, 1200) // palitan ng totoong fetch
  }

  return (
    <main className="pl-content" ref={scroller}
      onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}
      onScroll={(e) => { const top = e.currentTarget.scrollTop; setScrolled(top > 4); onScrolledPast(top > 54) }}>
      <div className={`pl-ptr${pull ? ' is-pulling' : ''}`} style={{ height: refreshing ? 56 : pull }} role="status">
        {(pull > 0 || refreshing) && <OrbLoader mode={refreshing ? 'loading' : holding ? 'hold' : 'idle'} />}
      </div>

      <div className={`pl-tools${scrolled ? ' is-stuck' : ''}`}>
        <div className="pl-searchrow">
          <label className="pl-search">
            <MinimalisticMagnifierIcon size={20} aria-hidden="true" />
            <input ref={searchRef} type="search" value={query} placeholder="Search patient, MRN, or tag..." aria-label="Search patients"
              onChange={(e) => { setQuery(e.target.value); setVisible(PAGE) }} />
          </label>
          <button type="button" className="pl-switch" data-view={view}
            aria-label={compact ? 'Switch to card view' : 'Switch to list view'}
            onClick={() => setView(compact ? 'cards' : 'compact')}>
            <span className="pl-switch__icon pl-switch__list"><HugeiconsIcon icon={LayoutListIcon} size={22} aria-hidden="true" /></span>
            <span className="pl-switch__icon pl-switch__grid"><Widget6Icon size={22} aria-hidden="true" /></span>
          </button>
        </div>
      </div>

      {loading ? (
        <ul className={`pl-list${compact ? ' pl-list--compact' : ''}`} aria-busy="true">{[0, 1, 2, 3, 4].map((i) => <ListRowSkeleton key={i} compact={compact} />)}</ul>
      ) : results.length ? (
        <>
          <ul key={view} className={`pl-list${compact ? ' pl-list--compact' : ''}`}>
            {shown.map((p, i) => <Row key={p.mrn} patient={p} index={i} compact={compact} selectable selected={selected?.mrn === p.mrn} onOpen={onSelect} />)}
          </ul>
          {hasMore && (
            <ul className={`pl-list${compact ? ' pl-list--compact pl-list--more' : ''}`} ref={sentinel} aria-busy="true" aria-label="Loading more">
              <ListRowSkeleton compact={compact} /><ListRowSkeleton compact={compact} />
            </ul>
          )}
        </>
      ) : (
        <div className="pl-empty" role="status">
          {searchArt && <img className="pl-empty__art" src={searchArt} alt="" />}
          <h2>No results for “{query.trim()}”</h2>
          <p>Check the spelling or try a different name, ID, or tag.</p>
        </div>
      )}
    </main>
  )
}