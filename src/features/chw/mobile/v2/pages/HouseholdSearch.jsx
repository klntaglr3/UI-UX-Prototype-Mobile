import { useEffect, useMemo, useRef, useState } from 'react'

const emptyArt = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]

const SCOPES = ['All', 'Active', 'Inactive']
const inScope = (h, scope) => scope === 'All' || h.status === scope

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

function Mark({ text, q }) {
  if (!q) return text
  return text.split(new RegExp(`(${esc(q)})`, 'ig')).map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? <mark key={i}>{part}</mark> : part)
}

const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
    <path d="M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z" />
  </svg>
)

export default function HouseholdSearch({ pool, initialScope = 'All', recent, onRecentChange, onClose, onPick }) {
  const [q, setQ] = useState('')
  const [scope, setScope] = useState(initialScope)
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

  const wait = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220)
  const close = (after) => {
    if (out) return
    setOut(true)
    timer.current = setTimeout(() => { onClose(after ? 'pick' : 'cancel'); after?.() }, wait())
  }

  const matches = useMemo(() => {
    const s = text.toLowerCase()
    if (!s) return []
    return pool.filter((h) => h.name.toLowerCase().includes(s) || h.id.toLowerCase().includes(s) || h.place.toLowerCase().includes(s))
  }, [pool, text])

  const results = matches.filter((h) => inScope(h, scope))
  const count = (value) => matches.filter((h) => inScope(h, value)).length

  const suggestions = useMemo(() => {
    const s = text.toLowerCase()
    if (s.length < 3 || matches.length) return []
    const words = new Set(pool.flatMap((h) => [...h.name.split(/[\s,]+/), ...h.place.split(/[\s,]+/)]).filter((w) => w.length > 2))
    return [...words]
      .map((w) => [w, lev(s, w.toLowerCase())])
      .filter(([, d]) => d > 0 && d <= 2)
      .sort((a, b) => a[1] - b[1]).slice(0, 3).map(([w]) => w)
  }, [pool, text, matches.length])

  const pick = (h) => {
    onRecentChange((r) => [text, ...r.filter((x) => x !== text)].slice(0, 5))
    close(() => onPick(h))
  }

  return (
    <div className={`ps${out ? ' is-out' : ''}`} role="dialog" aria-modal="true" aria-label="Search households">
      <div className="ps-bar">
        <button type="button" className="pl-round" aria-label="Cancel search" onClick={() => close()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <label className="pl-search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input ref={input} type="search" value={q} placeholder="Household name, ID, or location..." aria-label="Search households"
            onChange={(e) => setQ(e.target.value)} />
          {q && <button type="button" className="ps-clear" aria-label="Clear" onClick={() => { setQ(''); input.current?.focus() }}>×</button>}
        </label>
      </div>

      <div className="ps-scope">
        <div className="pl-seg hs-seg" role="tablist" aria-label="Search in" data-active={SCOPES.indexOf(scope)}>
          <span className="pl-seg__thumb" aria-hidden="true" />
          {SCOPES.map((s) => (
            <button key={s} type="button" role="tab" aria-selected={scope === s}
              className={`pl-seg__btn${scope === s ? ' is-on' : ''}`} onClick={() => setScope(s)}>
              {s}{text && <span className="pl-num"> ({count(s)})</span>}
            </button>
          ))}
        </div>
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
              <strong>Search Households</strong>
              <p>Type a household name, ID, or location.</p>
            </div>
          </>
        )}

        {text && results.length > 0 && (
          <>
            <p className="ps-count" aria-live="polite">{results.length} result{results.length > 1 ? 's' : ''}</p>
            <ul className="ps-list" key={scope}>
              {results.map((h, i) => (
                <li key={h.id} style={{ '--i': i }}>
                  <button type="button" className="ps-item" onClick={() => pick(h)}>
                    <span className="pl-avatar pl-avatar--user hl-avatar" aria-hidden="true"><HomeGlyph /></span>
                    <span className="ps-item__txt">
                      <strong><Mark text={h.name} q={text} /></strong>
                      <span><Mark text={h.id} q={text} /> · <Mark text={h.place} q={text} /></span>
                      {h.status === 'Inactive' && <span><span className="pl-tag pl-tag--inactive">Inactive</span></span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {text && !results.length && (
          <div className="ps-empty" aria-live="polite">
            {emptyArt && <img src={emptyArt} alt="" />}
            <strong>No results for “{text}”</strong>
            {matches.length > 0 ? (
              <p>
                <button type="button" className="ps-dym" onClick={() => setScope('All')}>
                  Show {matches.length} match{matches.length > 1 ? 'es' : ''} in All
                </button>
              </p>
            ) : suggestions.length > 0 ? (
              <p>Did you mean{' '}
                {suggestions.map((s, i) => (
                  <span key={s}>{i > 0 && ', '}<button type="button" className="ps-dym" onClick={() => setQ(s)}>{s}</button></span>
                ))}?
              </p>
            ) : <p>Check the spelling or try a different name, ID, or location.</p>}
          </div>
        )}
      </div>
    </div>
  )
}