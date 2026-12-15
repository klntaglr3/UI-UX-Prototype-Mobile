import { useEffect, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import Icon from '@/features/chw/_shared/components/Icon/Icon'

const searchArt = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

/* Kapareho ng SurveySearch sa HouseholdSurveys: buong screen, recent searches */
export default function MemberSurveySearch({ surveys, recent, onRecent, onPick, onClose, renderCard }) {
  const [q, setQ] = useState('')
  const [out, setOut] = useState(false)
  const input = useRef(null)
  const timer = useRef(null)
  const text = q.trim()
  const results = surveys.filter((s) => `${s.title} ${s.text}`.toLowerCase().includes(text.toLowerCase()))
  const close = (after) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(() => { onClose(); after?.() }, wait(220))
  }
  useEffect(() => { input.current?.focus({ preventScroll: true }); return () => clearTimeout(timer.current) }, [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const pick = (s) => {
    onRecent((r) => [text, ...r.filter((x) => x !== text)].slice(0, 5))
    close(() => onPick(s))
  }

  return (
    <div className={`ps${out ? ' is-out' : ''}`} role="dialog" aria-modal="true" aria-label="Search surveys">
      <div className="ps-bar">
        <button type="button" className="pl-round" aria-label="Cancel search" onClick={() => close()}><Icon name="back" size={18} className="pl-chev" /></button>
        <label className="pl-search">
          <MagnifierIcon size={20} aria-hidden="true" />
          <input ref={input} type="search" value={q} placeholder="Search survey..." aria-label="Search surveys" onChange={(e) => setQ(e.target.value)} />
          {q && <button type="button" className="ps-clear" aria-label="Clear" onClick={() => { setQ(''); input.current?.focus() }}>×</button>}
        </label>
      </div>
      <div className="ps-body">
        {!text ? (
          <>
            {recent.length > 0 && (
              <section>
                <div className="ps-rhead">
                  <h3 className="ps-h">Recent Searches</h3>
                  <button type="button" onClick={() => onRecent([])}>Clear all</button>
                </div>
                <div className="ps-chips">{recent.map((r) => <button key={r} type="button" onClick={() => setQ(r)}>{r}</button>)}</div>
              </section>
            )}
            <div className="ps-empty">
              {searchArt && <img src={searchArt} alt="" />}
              <strong>Search Surveys</strong>
              <p>Type a survey name or topic.</p>
            </div>
          </>
        ) : results.length ? (
          <>
            <p className="ps-count" aria-live="polite">{results.length} result{results.length > 1 ? 's' : ''}</p>
            <ul className="sv-items">{results.map((s) => <li key={s.key}>{renderCard(s, () => pick(s))}</li>)}</ul>
          </>
        ) : (
          <div className="ps-empty" aria-live="polite">
            {searchArt && <img src={searchArt} alt="" />}
            <strong>No results for “{text}”</strong>
            <p>Check the spelling or try another topic.</p>
          </div>
        )}
      </div>
    </div>
  )
}