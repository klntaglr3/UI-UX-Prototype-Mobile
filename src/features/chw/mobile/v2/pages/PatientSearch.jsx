import { useEffect, useMemo, useRef, useState } from 'react'

const emptyArt = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]

const SCOPES = [
  { value: 'patients', label: 'Patients' },
  { value: 'intake', label: 'Intake' },
]

const inScope = (p, scope) => (scope === 'intake') === (p.status === 'Intake')
const badgeOf = (p) => {
  if (p.status === 'Intake') {
    const color = { Completed: 'emerald', Incomplete: 'inactive' }[p.stage] || 'yellow'
    return { label: p.stage, color }
  }
  return p.status === 'Inactive' ? { label: 'Inactive', color: 'inactive' } : null
}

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

export default function PatientSearch({ pool, initialScope = 'patients', recent, onRecentChange, onClose, onPick }) {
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
    return pool.filter((p) => p.name.toLowerCase().includes(s) || p.mrn.toLowerCase().includes(s) || p.tags.some((t) => t.label.toLowerCase().includes(s)))
  }, [pool, text])

  const results = matches.filter((p) => inScope(p, scope))
  const count = (value) => matches.filter((p) => inScope(p, value)).length

  const suggestions = useMemo(() => {
    const s = text.toLowerCase()
    if (s.length < 3 || matches.length) return []
    const words = new Set(pool.filter((p) => inScope(p, scope))
      .flatMap((p) => [...p.name.split(/[\s,]+/), ...p.tags.map((t) => t.label)]).filter((w) => w.length > 2))
    return [...words]
      .map((w) => [w, lev(s, w.toLowerCase())])
      .filter(([, d]) => d > 0 && d <= 2)
      .sort((a, b) => a[1] - b[1]).slice(0, 3).map(([w]) => w)
  }, [pool, scope, text, matches.length])

  const pick = (p) => {
    onRecentChange((r) => [text, ...r.filter((x) => x !== text)].slice(0, 5))
    close(() => onPick(p))
  }

  return (
    <div className={`ps${out ? ' is-out' : ''}`} role="dialog" aria-modal="true" aria-label="Search patients">
      <div className="ps-bar">
        <button type="button" className="pl-round" aria-label="Cancel search" onClick={() => close()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <label className="pl-search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input ref={input} type="search" value={q} placeholder="Name, MRN, or tag..." aria-label="Search patients"
            onChange={(e) => setQ(e.target.value)} />
          {q && <button type="button" className="ps-clear" aria-label="Clear" onClick={() => { setQ(''); input.current?.focus() }}>×</button>}
        </label>
      </div>

      <div className="ps-scope">
        <div className="pl-seg" role="tablist" aria-label="Search in" data-active={SCOPES.findIndex((s) => s.value === scope)}>
          <span className="pl-seg__thumb" aria-hidden="true" />
          {SCOPES.map((s) => (
            <button key={s.value} type="button" role="tab" aria-selected={scope === s.value}
              className={`pl-seg__btn${scope === s.value ? ' is-on' : ''}`} onClick={() => setScope(s.value)}>
              {s.label}{text && <span className="pl-num"> ({count(s.value)})</span>}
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
              <strong>{scope === 'intake' ? 'Search Intake' : 'Search Patients'}</strong>
              <p>Type a name, MRN, or tag.</p>
            </div>
          </>
        )}

        {text && results.length > 0 && (
          <>
            <p className="ps-count" aria-live="polite">{results.length} result{results.length > 1 ? 's' : ''}</p>
            <ul className="ps-list" key={scope}>
              {results.map((p, i) => {
                const badge = badgeOf(p)
                return (
                  <li key={p.mrn} style={{ '--i': i }}>
                    <button type="button" className="ps-item" onClick={() => pick(p)}>
                      <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>
                      <span className="ps-item__txt">
                        <strong><Mark text={p.name} q={text} /></strong>
                        <span><Mark text={p.mrn} q={text} /> · {p.sex} · <span className="pl-num">{p.age} yrs old</span></span>
                        {badge && <span><span className={`pl-tag pl-tag--${badge.color}`}>{badge.label}</span></span>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        {text && !results.length && (
          <div className="ps-empty" aria-live="polite">
            {emptyArt && <img src={emptyArt} alt="" />}
            <strong>No results for “{text}”</strong>
            {matches.length > 0 ? (
              <p>
                <button type="button" className="ps-dym" onClick={() => setScope(scope === 'intake' ? 'patients' : 'intake')}>
                  Show {matches.length} match{matches.length > 1 ? 'es' : ''} in {scope === 'intake' ? 'Patients' : 'Intake'}
                </button>
              </p>
            ) : suggestions.length > 0 ? (
              <p>Did you mean{' '}
                {suggestions.map((s, i) => (
                  <span key={s}>{i > 0 && ', '}<button type="button" className="ps-dym" onClick={() => setQ(s)}>{s}</button></span>
                ))}?
              </p>
            ) : <p>Check the spelling or try a different name, ID, or tag.</p>}
          </div>
        )}
      </div>
    </div>
  )
}