import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowDown2, ArrowRight2, Category2, Clock, CloseCircle, ExportSquare, Mobile, Monitor, SearchNormal1, Setting4, TickCircle } from 'iconsax-reactjs'
import VelocityBolt from '@/pages/Home/VelocityBolt'
import { HISTORY } from '@/pages/Home/versionData'
import { isSeen } from '@/pages/Home/seen'
import { gsap } from 'gsap'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { features, solutionLogo, solutionAlt } from '@/registry'
import { PRODUCT_STATUS, getDisabledProductIds, getCardStatus, getVersionStatus, isVersionDisabled, subscribeProductVisibility } from '@/productVisibility'
import './responsive.css'
import './Home.css'
import useMacDialog from './useMacDialog'
const PLATFORM_LABEL = { mobile: 'Mobile', desktop: 'Desktop', both: 'Mobile + Desktop' }
const VERSION_TAG = { current: 'Current', approval: 'For approval', pending: 'Not approved' }
// Kapag walang logo file ang solution, gamitin ang title nito
const solutionName = (id) =>
  solutionLogo[id] ? solutionAlt(id) : features.find((f) => f.solution === id)?.title || id
const VIEWS = ['mobile', 'desktop']

const inView = (f, view) => f.platform === view || f.platform === 'both'
// Sa "both", ang version lang na tugma sa view ang ipapakita
const versionsFor = (f, view) => (f.platform === 'both' ? f.versions.filter((v) => v.id === view) : f.versions)

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })

const unseenPatch = (featureId, versions) =>
  latestPatch(featureId, versions.filter((v) => {
    const patch = HISTORY[featureId]?.[v.id]?.[0]
    return patch && !isSeen(featureId, v.id, patch.id)
  }))
// pinakabago ang una sa bawat listahan sa versionData
const latestPatch = (featureId, versions) =>
  versions.map((v) => HISTORY[featureId]?.[v.id]?.[0]).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date))[0]

function PlatformIcon({ platform }) {
  const Icon = platform === 'desktop' ? Monitor : Mobile
  return <Icon size={16} color="currentColor" aria-hidden="true" />
}
/* ---------- Media query hook ---------- */
function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = (e) => setMatch(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return match
}

/* ---------- Custom dropdown ---------- */
function SolutionSelect({ value, onChange, options, counts, compact = false }) {
  const [open, setOpen] = useState(false)
  const [out, setOut] = useState(false)
  const rootRef = useRef(null)
  const closeTimer = useRef(null)

  // Isang daan ng pagsara: may slide-out bago i-unmount, kapareho ng ibang sheets
  const closeMenu = (after) => {
    if (closeTimer.current) return
    setOut(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null
      setOut(false)
      setOpen(false)
      after?.()
    }, wait)
  }
  const drag = useSheetDrag(() => closeMenu())
  const openMenu = () => { drag.reset(); setOpen(true) }
  const toggle = () => (open ? closeMenu() : openMenu())

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) closeMenu()
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        closeMenu(() => rootRef.current?.querySelector('.sd__trigger')?.focus())
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const items = [...rootRef.current.querySelectorAll('.sd__option')]
        const i = items.indexOf(document.activeElement)
        const next = e.key === 'ArrowDown' ? i + 1 : i - 1
        items[(next + items.length) % items.length]?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Sa desktop lang auto-focus. Sa phone, lalabas ang focus ring sa unang option na parang naka-select
  useEffect(() => {
    if (open && window.matchMedia('(min-width: 561px)').matches) {
      rootRef.current?.querySelector('.sd__option.is-selected')?.focus()
    }
  }, [open])

  const pick = (id) => {
    onChange(id)
    closeMenu(() => rootRef.current?.querySelector('.sd__trigger')?.focus())
  }

  return (
    <div className={`sd${compact ? ' sd--compact' : ''}${open ? ' is-open' : ''}`} ref={rootRef}>
      {compact ? (
        <button
          type="button"
          className={`sd__trigger sd__trigger--icon${value !== 'all' ? ' has-filter' : ''}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={value === 'all' ? 'Filter by solution' : `Filter by solution: ${solutionName(value)}`}
          onClick={toggle}
        >
          <Setting4 size={22} color="currentColor" aria-hidden="true" />
          {value !== 'all' && <i className="sd__dot" aria-hidden="true" />}
        </button>
      ) : (
        <button
          type="button"
          className="sd__trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={toggle}
        >
          <span className="sd__value">
            {value === 'all' ? (
              'All solutions'
            ) : (
              solutionLogo[value]
                ? <img className="sd__logo" src={solutionLogo[value]} alt={solutionAlt(value)} />
                : <span className="sd__text">{solutionName(value)}</span>
            )}
          </span>
          <ArrowDown2 className="sd__chev" size={18} color="currentColor" aria-hidden="true" />
        </button>
      )}

      {open && (
        <div className={`sd__scrim${out ? ' is-out' : ''}${drag.cls}`} style={drag.scrimStyle} aria-hidden="true" onClick={() => closeMenu()} />
      )}

      {open && (
        <div className={`sd__menu${out ? ' is-out' : ''}${drag.cls}`} style={drag.sheetStyle} role="listbox" aria-label="Filter by solution">
          {compact && (
            <div className="sd__head" {...drag.handlers}>
              <span className="sd__grab" aria-hidden="true" />
              <strong>Filter by solution</strong>
            </div>
          )}
          <button
            type="button"
            role="option"
            aria-selected={value === 'all'}
            className={`sd__option${value === 'all' ? ' is-selected' : ''}`}
            onClick={() => pick('all')}
          >
            <span className="sd__name">All solutions</span>
            {value === 'all' && <TickCircle size={18} color="currentColor" aria-hidden="true" />}
          </button>

          {options.map((id) => (
            <button
              key={id}
              type="button"
              role="option"
              aria-selected={value === id}
              className={`sd__option${value === id ? ' is-selected' : ''}`}
              onClick={() => pick(id)}
            >
              <span className="sd__name">
                {solutionLogo[id]
                  ? <img className="sd__logo" src={solutionLogo[id]} alt={solutionAlt(id)} />
                  : <span className="sd__text">{solutionName(id)}</span>}
              </span>
              <span className="sd__count">{counts[id]}</span>
              {value === id && <TickCircle size={18} color="currentColor" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
/* ---------- Feature card ---------- */
function FeatureCard({ feature, view, open, onToggle }) {
  const panelId = `${feature.id}-versions`
  const versions = versionsFor(feature, view)
  const count = versions.length
  const logo = solutionLogo[feature.solution]
  const status = useSyncExternalStore(subscribeProductVisibility, () => getCardStatus(feature.id, versions), () => 'live')
  const wip = status !== 'live'
  const latest = latestPatch(feature.id, versions)
  const unseen = unseenPatch(feature.id, versions)

  return (
    <article className={`feature-card${open ? ' is-open' : ''}${wip ? ' is-wip' : ''}`} data-tone={feature.tone}>
      <button
        type="button"
        className="feature-card__trigger"
        aria-expanded={wip ? undefined : open}
        aria-controls={wip ? undefined : panelId}
        disabled={wip}
        onClick={onToggle}
      >
        <span className="feature-card__art" aria-hidden="true">
          {view === 'desktop' ? (
          <span className="feature-card__laptop">
            <span className="fl__screen">
              <i className="fl__side" />
              <span className="fl__body"><i /><i /><i /></span>
            </span>
            <span className="fl__base" />
          </span>
          ) : (
          <span className="feature-card__phone">
            <span className="fp__scroll">
              {[0, 1].map((n) => (
                <span className="fp__set" key={n}>
                  <i className="bar bar--wide" />
                  <i className="bar bar--short" />
                  <i className="row row--one" />
                  <i className="row row--two" />
                  <i className="row row--one" />
                  <i className="row row--two" />
                  <i className="row row--one" />
                </span>
              ))}
            </span>
          </span>
          )}
        </span>
        <span className="feature-card__text">
          {logo && <img className="feature-card__logo" src={logo} alt={solutionAlt(feature.solution)} />}
          <span className="feature-card__title">{feature.title}</span>
          <span className="feature-card__meta">
            {wip ? (
              <span className="status-chip" data-status={status}>
                <i aria-hidden="true" />
                {PRODUCT_STATUS[status]}
              </span>
            ) : (
              <>
                <span>{count} {count === 1 ? 'version' : 'versions'}</span>
                <i className="dot" aria-hidden="true" />
                <time dateTime={latest?.date || feature.updated}>{formatDate(latest?.date || feature.updated)}</time>
                {unseen && <span className="new-badge">New v{unseen.id}</span>}
              </>
            )}
          </span>
        </span>
        {!wip && <ArrowDown2 className="feature-card__chevron" size={20} color="currentColor" aria-hidden="true" />}
      </button>

      <div className="feature-card__panel" id={panelId} role="region" aria-hidden={!open}>
        <div className="feature-card__body">
          <ul className="version-list">
            {versions.map((version) => isVersionDisabled(feature.id, version.id) ? (
              <li key={version.id}>
                <div className="version-link is-locked">
                  <span className="version-link__label">{version.label}</span>
                  <span className="status-chip" data-status={getVersionStatus(feature.id, version.id)}>
                    <i aria-hidden="true" />
                    {PRODUCT_STATUS[getVersionStatus(feature.id, version.id)]}
                  </span>
                </div>
              </li>
            ) : (
              <li key={version.id}>
                <Link className={`version-link${version.tag ? ` is-${version.tag}` : ''}`} to={version.path} tabIndex={open ? 0 : -1}>
                  <span className="version-link__text">
                    <span className="version-link__label">
                      {version.label}
                      {unseenPatch(feature.id, [version]) && <span className="new-badge">New</span>}
                    </span>
                    <span className="version-link__info">
                      {HISTORY[feature.id]?.[version.id]?.[0] && <span>Patch {HISTORY[feature.id][version.id][0].id}</span>}
                      {version.tag && <span className={`version-tag version-tag--${version.tag}`}>{VERSION_TAG[version.tag]}</span>}
                    </span>
                  </span>
                  <ExportSquare className="version-link__arrow" size={20} color="currentColor" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <Link className="vh-open" to={`/history/${feature.id}`} tabIndex={open ? 0 : -1}>
            <Clock size={20} color="currentColor" aria-hidden="true" />
            <span>Version history and feedback</span>
            <ArrowRight2 size={18} color="currentColor" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}
const PROBLEMS = [
  'Figma prototypes are mostly click-through, such as opening a dropdown or moving to another page.',
  'Typing, validation and real form behaviour are hard to show, so people have to imagine them.',
  'Long, repetitive forms take too much time to prototype.',
  'Feedback and versions are harder to keep track of.',
]
const BENEFITS = [
  ['Experience the flow', 'CX and Tech can tap through screens and try the options.'],
  ['Build faster', 'Updated components are reused, especially for new forms.'],
  ['Present with options', 'V1 and V2 are ready to compare, including for the CEO.'],
  ['Test ideas', 'Two versions can be used for A/B testing.'],
  ['Quicker feedback', 'Suggestions go straight to the prototype being reviewed.'],
  ['Clear history', 'Every change is recorded by version and patch.'],
]
const STEPS = [
  ['Draft in Figma', 'Explore ideas and layout.'],
  ['Build the prototype', 'Bring the design and behaviour here.'],
  ['Review and improve', 'Try it, compare and send suggestions.'],
]
function AboutDialog({ onClose }) {
  const [dialog, close] = useMacDialog(onClose)

  return (
    <dialog ref={dialog} className="about" aria-labelledby="about-title" onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => e.target === dialog.current && close()}>
      <div className="about__layout">
        <div className="about__hero" aria-hidden="true">
          <div className="about__devices">
            <span className="feature-card__laptop">
              <span className="fl__screen">
                <i className="fl__side" />
                <span className="fl__body"><i /><i /><i /></span>
              </span>
              <span className="fl__base" />
            </span>
            <span className="feature-card__phone">
              <span className="fp__scroll">
                {[0, 1].map((n) => (
                  <span className="fp__set" key={n}>
                    <i className="bar bar--wide" />
                    <i className="bar bar--short" />
                    <i className="row row--one" />
                    <i className="row row--two" />
                    <i className="row row--one" />
                    <i className="row row--two" />
                    <i className="row row--one" />
                  </span>
                ))}
              </span>
            </span>
          </div>
        </div>

        <div className="about__body">
          <header>
            <span className="about__eyebrow">About</span>
            {/* dito mapupunta ang focus pagbukas, para walang ring sa close button */}
            <h2 id="about-title" tabIndex={-1} ref={(el) => el?.setAttribute('autofocus', '')}>See the idea working before it is built.</h2>
            <p className="about__lead">Velocity previews are front-end prototypes made by the Velocity team for CX and Tech.</p>
          </header>

          <section>
            <h3>The problem</h3>
            <ul className="about__list">
              {PROBLEMS.map((text) => <li key={text}>{text}</li>)}
            </ul>
          </section>

          <section>
            <h3>The solution</h3>
            <p>Working front-end prototypes where people can type, select, see errors and move through the flow like a real app. Figma is still used for drafting and layout.</p>
          </section>

          <section>
            <h3>What we are doing now</h3>
            <p>We are currently recreating the UI/UX of our existing desktop and mobile solutions using front-end development. These are for prototyping only, with no back end or real data connected.</p>
          </section>

          <section>
            <h3>Benefits</h3>
            <dl>
              {BENEFITS.map(([title, text]) => (
                <div key={title}><dt>{title}</dt><dd>{text}</dd></div>
              ))}
            </dl>
          </section>

          <section>
            <h3>How we work</h3>
            <ol>
              {STEPS.map(([title, text]) => (
                <li key={title}><b>{title}</b><span>{text}</span></li>
              ))}
            </ol>
          </section>

          <nav aria-label="Explore">
            <Link to="/yakap-components">Components<ArrowRight2 size={16} color="currentColor" aria-hidden="true" /></Link>
            <Link to="/history/chw">Version history<ArrowRight2 size={16} color="currentColor" aria-hidden="true" /></Link>
          </nav>
        </div>
      </div>

      <button type="button" className="about__close" aria-label="Close" onClick={() => close()}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </dialog>
  )
}

/* ---------- Version history list ---------- */
function HistoryDialog({ onClose }) {
  const [dialog, close] = useMacDialog(onClose)

  return (
    <dialog ref={dialog} className="hx" aria-labelledby="hx-title" onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => e.target === dialog.current && close()}>
      <header>
        <h2 id="hx-title">Version history</h2>
        <p>Choose a version to see its changes and feedback.</p>
      </header>

      <div className="hx__body">
        {features.map((f) => (
          <section key={f.id}>
            <h3>{f.title}</h3>
            <ul>
              {f.versions.map((v) => {
                const patches = HISTORY[f.id]?.[v.id] || []
                const latest = patches[0]
                return (
                  <li key={v.id}>
                    <Link to={`/history/${f.id}?version=${v.id}`}>
                      <span>
                        <b>{v.label}</b>
                        <small>{latest ? `v${latest.id} · ${latest.title}` : 'No patches yet'}</small>
                      </span>
                      {latest && <time dateTime={latest.date}>{formatDate(latest.date)}</time>}
                      <ArrowRight2 size={16} color="currentColor" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      <button type="button" className="about__close" aria-label="Close" onClick={() => close()}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </dialog>
  )
}

/* ---------- Hub ---------- */
function PreviewHub() {
  const [openId, setOpenId] = useState(null)
  const [query, setQuery] = useState('')
  const [about, setAbout] = useState(false)
  const [history, setHistory] = useState(false)
  // nasa URL (?view=desktop) para puwedeng i-share at gumana ang Back
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'desktop' ? 'desktop' : 'mobile'
  const [solution, setSolution] = useState('all')
  const [returning] = useState(() => introPlayed)

  const statuses = useSyncExternalStore(subscribeProductVisibility, getDisabledProductIds, () => '{}')
  const available = useMemo(() => features.filter((f) => inView(f, view)), [view])

  const counts = useMemo(
    () => available.reduce((acc, f) => ({ ...acc, [f.solution]: (acc[f.solution] || 0) + 1 }), {}),
    [available],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return available.filter((f) => {
      if (solution !== 'all' && f.solution !== solution) return false
      if (!q) return true
      return [f.title, solutionAlt(f.solution), ...versionsFor(f, view).flatMap((v) => [v.label, v.description])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    }).sort((a, b) => (getCardStatus(a.id, versionsFor(a, view)) !== 'live') - (getCardStatus(b.id, versionsFor(b, view)) !== 'live'))
  }, [available, view, query, solution, statuses])

  const clearAll = () => {
    setQuery('')
    setSolution('all')
  }
  const switchView = (next) => {
    if (next === view) return
    setParams(next === 'desktop' ? { view: next } : {})
    setSolution('all')
    setOpenId(null)
  }

  return (
    <main className="preview-hub">
      <section className="hub-content" aria-labelledby="hub-title">
        <header className="hub-head">
          <div>
            <h1 id="hub-title">
              <span className="hub-title__brand">Velocity</span>
              <VelocityBolt calm={returning} />
              <span className="hub-title__rest">previews.</span>
            </h1>
            <p className="hub-intro">Prototypes from the Velocity design team.</p>
          </div>
          <div className="hub-actions">
            <button type="button" className="hub-history" onClick={() => setHistory(true)}>
              <Clock size={18} color="currentColor" aria-hidden="true" />
              History
            </button>
            <button type="button" className="hub-about" aria-label="About Velocity previews" title="About" onClick={() => setAbout(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9.2" /><path d="M12 11v5.5M12 7.6v.1" />
              </svg>
            </button>
          </div>
        </header>
        {about && <AboutDialog onClose={() => setAbout(false)} />}
        {history && <HistoryDialog onClose={() => setHistory(false)} />}
        <div className="hub-toolbar">
          <div className="seg seg--two" role="group" aria-label="Preview type" data-active={VIEWS.indexOf(view)}>
            <span className="seg__thumb" aria-hidden="true" />
            {VIEWS.map((v) => (
              <button type="button" key={v} className={`seg__btn${v === view ? ' is-on' : ''}`} aria-pressed={v === view} onClick={() => switchView(v)}>
                <PlatformIcon platform={v} />
                {PLATFORM_LABEL[v]}
              </button>
            ))}
            <Link className="seg__btn seg__link" to="/yakap-components">
              <Category2 size={16} color="currentColor" aria-hidden="true" />
              Components
            </Link>
          </div>
          <div className="hub-searchrow">
          <label className="hub-search">
            <SearchNormal1 size={20} color="currentColor" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search prototypes"
            />
            {query && (
              <button type="button" className="hub-search__clear" onClick={() => setQuery('')} aria-label="Clear search">
                <CloseCircle size={18} color="currentColor" />
              </button>
            )}
          </label>
          <SolutionSelect value={solution} onChange={setSolution} options={Object.keys(counts).sort((a, b) => solutionName(a).localeCompare(solutionName(b)))} counts={counts} compact />
          </div>

          <div className="hub-results" aria-live="polite">
            <span>{filtered.length} {filtered.length === 1 ? 'prototype' : 'prototypes'}</span>
            {(query || solution !== 'all') && <button type="button" className="hub-link" onClick={clearAll}>Clear filters</button>}
          </div>
        </div>

        <div className="feature-list" key={view}>
          {filtered.map((feature) => (
            <FeatureCard
              key={feature.id}
              feature={feature}
              view={view}
              open={openId === feature.id}
              onToggle={() => setOpenId((id) => (id === feature.id ? null : feature.id))}
            />
          ))}
          {filtered.length === 0 && (
            <div className="hub-empty" role="status">
              <span className="hub-empty__icon" aria-hidden="true"><Monitor size={48} color="currentColor" /></span>
              <strong>
                {query ? <>No results for “{query.trim()}”</> : <>No {view} builds yet</>}
              </strong>
              <span>
                {query
                  ? 'Check the spelling or try a different keyword.'
                  : 'The Velocity team will add new prototypes here.'}
              </span>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

/* ---------- Load intro: kidlat, flash, spark ---------- */
const STRIKE = 'M70 0L58 70L84 110L52 190L88 240L60 320L74 400'
const BRANCH = 'M84 110L112 150L100 195'

function LoadIntro({ onReveal, onDone }) {
  const root = useRef(null)
  const tlRef = useRef(null)
  const cb = useRef({ onReveal, onDone })
  const [bolt, setBolt] = useState(false)

  useEffect(() => { cb.current = { onReveal, onDone } })

  useEffect(() => {
    const el = root.current
    const q = (s) => el.querySelector(s)
    const ctx = gsap.context(() => {
      gsap.set(q('.vi__word'), { opacity: 0, y: 8 })
      const tl = gsap.timeline()
      tlRef.current = tl
      tl.fromTo(q('.vi__strike'), { clipPath: 'inset(0 0 100% 0)', opacity: 1 }, { clipPath: 'inset(0 0 0% 0)', duration: 0.16, ease: 'power2.in' }, 0.25)
        .add(() => setBolt(true), 0.41)
        .fromTo(q('.vi__flash'), { opacity: 0 }, { opacity: 0.85, duration: 0.05 }, 0.41)
        .to(q('.vi__flash'), { opacity: 0.1, duration: 0.06 })
        .to(q('.vi__flash'), { opacity: 0.6, duration: 0.04 })
        .to(q('.vi__flash'), { opacity: 0, duration: 0.4, ease: 'power2.out' })
        .to(q('.vi__strike'), { opacity: 0, duration: 0.25 }, 0.6)
        .to(q('.vi__word'), { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 1)
        .add(() => cb.current.onReveal(), 2.1)
        .to(el, { opacity: 0, duration: 0.45, ease: 'power1.out' }, 2.1)
        .add(() => cb.current.onDone(), 2.6)
    }, el)
    return () => ctx.revert()
  }, [])

  // Tap para i-skip
  const skip = () => tlRef.current?.seek(2.05, false)

  return (
    <div className="vi" ref={root} onPointerDown={skip} aria-hidden="true">
      <span className="vi__flash" />
      <svg className="vi__strike" viewBox="0 0 140 400" preserveAspectRatio="none">
        <path className="vi__glow" d={STRIKE} />
        <path className="vi__line" d={STRIKE} />
        <path className="vi__line vi__line--thin" d={BRANCH} />
        <path className="vi__core" d={STRIKE} />
      </svg>
      <div className="vi__logo">
        {bolt && <VelocityBolt firstStrike={140} />}
        <span className="vi__word">Velocity</span>
      </div>
    </div>
  )
}

// Sa reload ng Home lang ang intro. Nare-reset ang flag kapag ni-reload, hindi kapag nag-back.
let introPlayed = window.location.pathname !== '/'

export default function Home() {
  const [playing, setPlaying] = useState(() => !introPlayed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [showHub, setShowHub] = useState(!playing)
  const finish = () => { introPlayed = true; setPlaying(false) }

  return (
    <>
      {showHub && <PreviewHub />}
      {playing && <LoadIntro onReveal={() => setShowHub(true)} onDone={finish} />}
    </>
  )
}