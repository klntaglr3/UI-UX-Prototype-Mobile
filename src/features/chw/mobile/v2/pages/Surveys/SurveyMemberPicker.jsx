import { useEffect, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { MEMBERS, MemberBody } from '@/features/chw/mobile/v2/pages/Households/HouseholdDetails'
import { ListRowSkeleton } from '@/features/chw/mobile/v2/pages/Households/HouseholdMembers'
import { HOUSEHOLDS } from '@/features/chw/mobile/v2/pages/Households/HouseholdList'
import { translate as t } from './surveyLang'
import SurveyMemberSearch from './SurveyMemberSearch'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdList.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdMembers.css'

/* Active members lang ang pwedeng isurvey. mock: palitan ng totoong members */
const PAGE = 8
const GIVEN = [['Jose', 'Male'], ['Maria', 'Female'], ['Ana', 'Female'], ['Pedro', 'Male'], ['Liza', 'Female'], ['Carlo', 'Male'], ['Rosa', 'Female'], ['Miguel', 'Male'], ['Grace', 'Female'], ['Noel', 'Male']]
const ROLES = [['Household Head', 'teal'], ['Spouse', 'pink'], ['Child', 'amber']]
/* mock: members galing sa ibang households. Palitan ng totoong data */
const GENERATED = HOUSEHOLDS.filter((h) => h.status === 'Active' && h.id !== HOUSEHOLDS[0].id).flatMap((h, hi) =>
  ROLES.map(([role, color], ri) => {
    const [given, sex] = GIVEN[(hi * 3 + ri) % GIVEN.length]
    return {
      id: `gen-${h.id}-${ri}`,
      name: `${h.name.replace(' Household', '')}, ${given} ${String.fromCharCode(65 + ((hi + ri) % 26))}.`,
      sex, age: role === 'Child' ? 6 + ((hi * 3 + ri) % 12) : 28 + ((hi * 7 + ri) % 30),
      mrn: `MR-${String(200 + hi * 3 + ri).padStart(5, '0')}`, status: 'Active',
      tags: [{ label: role, color }], more: 0, household: h.name, hh: h,    
    }
  }))
/* may photo muna, tapos ang iba (stable sort) */
const POOL = [
  /* ang MEMBERS mock ay galing sa unang household (Dela Cruz) */
  ...MEMBERS.filter((m) => m.status === 'Active' && !/^m(1[5-9]|2[0-5])$/.test(m.id))
    .map((m) => ({ ...m, household: HOUSEHOLDS[0].name, hh: HOUSEHOLDS[0] })),
  ...GENERATED,
].sort((a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)))
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

export default function SurveyMemberPicker({ onPick, onClose, paused = false }) {
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [recent, setRecent] = useState([])
  const [searchHidden, setSearchHidden] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [visible, setVisible] = useState(PAGE)
  const scroller = useRef(null)
  const sentinel = useRef(null)
  const timers = useRef([])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  useEffect(() => { later(() => setLoading(false), 900); return () => timers.current.forEach(clearTimeout) }, [])
  const close = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, wait(340))
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !paused && !searching && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const results = POOL
  const shown = results.slice(0, visible)
  const hasMore = results.length > shown.length

  /* lazy loading: kapareho ng household list */
  useEffect(() => {
    if (loading || !hasMore || !sentinel.current) return undefined
    let timeout
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !timeout) timeout = setTimeout(() => setVisible((n) => n + PAGE), 900)
    }, { root: scroller.current })
    observer.observe(sentinel.current)
    return () => { observer.disconnect(); clearTimeout(timeout) }
  }, [loading, hasMore, visible])

  return (
    <div className={`pl-screen chw-v2 sv-picker${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="sv-mpick-t">
      <header className="pl-topbar">
        <button type="button" className="pl-round" aria-label="Back to surveys" onClick={close}><Icon name="back" size={18} className="pl-chev" /></button>
        <h1 id="sv-mpick-t">{t('Select Member')}</h1>
        <button type="button" className={`pl-round pl-topsearch${searchHidden ? ' is-shown' : ''}`} aria-label="Search" onClick={() => setSearching(true)}>
          <MagnifierIcon size={20} aria-hidden="true" />
        </button>
      </header>

      <main className="pl-content" ref={scroller} onScroll={(e) => setSearchHidden(e.currentTarget.scrollTop > 60)}>
        <div className="pl-tools">
          <p className="sv-pick__label">{t('Which member is this survey for?')}</p>
          <div className="pl-searchrow">
            <label className="pl-search">
              <MagnifierIcon size={20} aria-hidden="true" />
              <input type="search" readOnly value="" placeholder="Search member name, MRN, or household..." aria-label="Search members" onClick={() => setSearching(true)} />
            </label>
          </div>
        </div>

        {loading ? (
          <ul className="pl-list hm-list" aria-busy="true" aria-label="Loading members">{[0, 1, 2, 3].map((i) => <ListRowSkeleton key={i} />)}</ul>
        ) : results.length ? (
          /* .pd-screen display:contents: para gumana ang member card styles */
          <div className="pd-screen" style={{ display: 'contents' }}>
            <ul className="pl-list hm-list">
              {shown.map((m, i) => (
                <li key={m.id} className="hm-item" style={{ '--i': i % 8 }}>
                  <button type="button" className="pl-row hm-row" onClick={() => onPick(m)}>
                    <MemberBody m={m} trailing={<Icon name="right" size={16} className="pl-row__chev" />} />
                  </button>
                </li>
              ))}
              {hasMore && (
                <li ref={sentinel} aria-busy="true" aria-label="Loading more" style={{ display: 'contents' }}>
                  <ul className="pl-list hm-list" style={{ margin: 0 }}><ListRowSkeleton /><ListRowSkeleton /></ul>
                </li>
              )}
            </ul>
          </div>
        ) : (
          <p className="pl-empty" role="status">No active members.</p>
        )}
      </main>

      {searching && (
        <SurveyMemberSearch pool={POOL} recent={recent} onRecentChange={setRecent}
          onPick={onPick} onClose={() => setSearching(false)} />
      )}
    </div>
  )
}