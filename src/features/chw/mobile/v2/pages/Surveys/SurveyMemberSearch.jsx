import { useEffect, useMemo, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { MemberBody } from '@/features/chw/mobile/v2/pages/Households/HouseholdDetails'

const emptyArt = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]
const wait = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220)

const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
const haystack = (m) => `${m.name} ${m.mrn} ${m.household || ''} ${m.tags.map((x) => x.label).join(' ')}`.toLowerCase()

/* Kapareho ng HouseholdSearch: buong screen, recent searches, "Did you mean" */
export default function SurveyMemberSearch({ pool, recent, onRecentChange, onClose, onPick }) {
  const [q, setQ] = useState('')
  const [out, setOut] = useState(false)
  const input = useRef(null)
  const timer = useRef(null)
  const text = q.trim()

  useEffect(() => { input.current?.focus({ preventScroll: true }); return () => clearTimeout(timer.current) }, [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const close = (after) => {
    if (out) return
    setOut(true)
    timer.current = setTimeout(() => { onClose(); after?.() }, wait())
  }

  const results = useMemo(() => {
    const s = text.toLowerCase()
    return s ? pool.filter((m) => haystack(m).includes(s)) : []
  }, [pool, text])

  const suggestions = useMemo(() => {
    const s = text.toLowerCase()
    if (s.length < 3 || results.length) return []
    const words = new Set(pool.flatMap((m) => [...m.name.split(/[\s,]+/), ...(m.household || '').split(/[\s,]+/)]).filter((w) => w.length > 2))
    return [...words]
      .map((w) => [w, lev(s, w.toLowerCase())])
      .filter(([, d]) => d > 0 && d <= 2)
      .sort((a, b) => a[1] - b[1]).slice(0, 3).map(([w]) => w)
  }, [pool, text, results.length])

  const pick = (m) => {
    onRecentChange((r) => [text, ...r.filter((x) => x !== text)].slice(0, 5))
    close(() => onPick(m))
  }

  return (
    <div className={`ps${out ? ' is-out' : ''}`} role="dialog" aria-modal="true" aria-label="Search members">
      <div className="ps-bar">
        <button type="button" className="pl-round" aria-label="Cancel search" onClick={() => close()}>
          <Icon name="back" size={18} className="pl-chev" />
        </button>
        <label className="pl-search">
          <MagnifierIcon size={20} aria-hidden="true" />
          <input ref={input} type="search" value={q} placeholder="Member name, MRN, or household..." aria-label="Search members"
            onChange={(e) => setQ(e.target.value)} />
          {q && <button type="button" className="ps-clear" aria-label="Clear" onClick={() => { setQ(''); input.current?.focus() }}>×</button>}
        </label>
      </div>

      <div className="ps-body">
        {!text && (
          <>
            {recent.length > 0 && (
              <section>
                <div className="ps-rhead">
                  <h3 className="ps-h">Recent Searches</h3>
                  <button type="button" onClick={() => onRecentChange([])}>Clear all</button>
                </div>
                <div className="ps-chips">{recent.map((r) => <button key={r} type="button" onClick={() => setQ(r)}>{r}</button>)}</div>
              </section>
            )}
            <div className="ps-empty">
              {emptyArt && <img src={emptyArt} alt="" />}
              <strong>Search Members</strong>
              <p>Type a member name, MRN, or household.</p>
            </div>
          </>
        )}

        {text && results.length > 0 && (
          <>
            <p className="ps-count" aria-live="polite">{results.length} result{results.length > 1 ? 's' : ''}</p>
            {/* .pd-screen display:contents: para gumana ang member card styles */}
            <div className="pd-screen" style={{ display: 'contents' }}>
              <ul className="pl-list hm-list">
                {results.map((m, i) => (
                  <li key={m.id} className="hm-item" style={{ '--i': i % 8 }}>
                    <button type="button" className="pl-row hm-row" onClick={() => pick(m)}>
                      <MemberBody m={m} trailing={<Icon name="right" size={16} className="pl-row__chev" />} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {text && !results.length && (
          <div className="ps-empty" aria-live="polite">
            {emptyArt && <img src={emptyArt} alt="" />}
            <strong>No results for “{text}”</strong>
            {suggestions.length > 0 ? (
              <p>Did you mean{' '}
                {suggestions.map((s, i) => (
                  <span key={s}>{i > 0 && ', '}<button type="button" className="ps-dym" onClick={() => setQ(s)}>{s}</button></span>
                ))}?
              </p>
            ) : <p>Check the spelling or try a different name, MRN, or household.</p>}
          </div>
        )}
      </div>
    </div>
  )
}