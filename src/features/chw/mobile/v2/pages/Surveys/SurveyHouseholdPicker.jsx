import { useEffect, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import OrbLoader from '@/features/chw/_shared/components/OrbLoader/OrbLoader'
import HouseholdSearch from '@/features/chw/mobile/v2/pages/Households/HouseholdSearch'
import { HOUSEHOLDS, PAGE, Row, ListRowSkeleton } from '@/features/chw/mobile/v2/pages/Households/HouseholdList'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdList.css'

/* Active households lang ang pwedeng isurvey */
const ACTIVE = HOUSEHOLDS.filter((h) => h.status === 'Active')
const SCOPES = ['All']
const searchIcon = <MagnifierIcon size={20} aria-hidden="true" />
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

/* Pumili ng household para sa survey. Kapareho ng My Households (scroll, search, pull to refresh)
   pero active households lang, walang filter at walang list/card switch. */
export default function SurveyHouseholdPicker({ onPick, onClose, paused = false }) {
  const scroller = useRef(null)
  const sentinel = useRef(null)
  const startY = useRef(null)
  const timers = useRef([])
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(PAGE)
  const [leaving, setLeaving] = useState(false)
  const [searching, setSearching] = useState(false)
  const [recent, setRecent] = useState([])
  const [searchHidden, setSearchHidden] = useState(false)
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [ready, setReady] = useState(false)
  const holding = pull >= 40

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => { later(() => setLoading(false), 1100); return () => timers.current.forEach(clearTimeout) }, [])
  useEffect(() => {
    if (!holding) return undefined
    const t = setTimeout(() => setReady(true), 900)
    return () => clearTimeout(t)
  }, [holding])

  const close = (after) => {
    if (leaving) return
    setLeaving(true)
    later(() => { onClose(); after?.() }, wait(340))
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !searching && !paused && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const results = ACTIVE
  const shown = results.slice(0, visible)
  const hasMore = results.length > shown.length
  const pick = (h) => onPick(h)

  useEffect(() => {
    if (loading || refreshing || !hasMore || !sentinel.current) return undefined
    let timeout
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !timeout) timeout = setTimeout(() => setVisible((n) => n + PAGE), 900)
    }, { root: scroller.current })
    observer.observe(sentinel.current)
    return () => { observer.disconnect(); clearTimeout(timeout) }
  }, [loading, refreshing, hasMore, visible])

  const onTouchStart = (e) => {
    startY.current = !loading && !refreshing && scroller.current.scrollTop <= 0 ? e.touches[0].clientY : null
  }
  const onTouchMove = (e) => {
    if (startY.current === null) return
    const next = Math.min(80, Math.max(0, (e.touches[0].clientY - startY.current) / 2))
    setPull(next)
    if (ready && next < 40) setReady(false)
  }
  const onTouchEnd = () => {
    if (startY.current === null) return
    startY.current = null
    const go = ready
    setReady(false); setPull(0)
    if (!go) return
    setRefreshing(true)
    later(() => { setVisible(PAGE); setRefreshing(false) }, 1200)
  }

  return (
    <div className={`pl-screen chw-v2 sv-picker${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="sv-pick-t">
      <header className="pl-topbar">
        <button type="button" className="pl-round" aria-label="Back to surveys" onClick={() => close()}><Icon name="back" size={18} className="pl-chev" /></button>
        <h1 id="sv-pick-t">Select Household</h1>
        <button type="button" className={`pl-round pl-topsearch${searchHidden ? ' is-shown' : ''}`} aria-label="Search" onClick={() => setSearching(true)}>{searchIcon}</button>
      </header>

      <main className="pl-content" ref={scroller}
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}
        onScroll={(e) => setSearchHidden(e.currentTarget.scrollTop > 60)}>
        <div className={`pl-ptr${pull ? ' is-pulling' : ''}`} style={{ height: refreshing ? 56 : pull }} role="status">
          {(pull > 0 || refreshing) && <OrbLoader mode={refreshing ? 'loading' : holding ? 'hold' : 'idle'} />}
        </div>

        <div className="pl-tools">
          <p className="sv-pick__label">Which household is this survey for?</p>
          <div className="pl-searchrow">
            <label className="pl-search">
              {searchIcon}
              <input type="search" readOnly value="" placeholder="Search household name or ID..." aria-label="Search households" onClick={() => setSearching(true)} />
            </label>
          </div>
        </div>

        {loading ? (
          <ul className="pl-list" aria-busy="true">{[0, 1, 2, 3, 4].map((i) => <ListRowSkeleton key={i} />)}</ul>
        ) : results.length ? (
          <>
            <ul className="pl-list">
              {shown.map((h, i) => <Row key={h.id} h={h} index={i} onOpen={pick} />)}
            </ul>
            {hasMore && (
              <ul className="pl-list" ref={sentinel} aria-busy="true" aria-label="Loading more"><ListRowSkeleton /><ListRowSkeleton /></ul>
            )}
          </>
        ) : (
          <p className="pl-empty">No households match.</p>
        )}
      </main>

      {searching && (
        <HouseholdSearch pool={ACTIVE} scopes={SCOPES} recent={recent} onRecentChange={setRecent}
          onPick={pick} onClose={() => setSearching(false)} />
      )}
    </div>
  )
}