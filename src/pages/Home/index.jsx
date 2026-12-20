import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiCheck, FiChevronDown, FiSearch, FiX } from 'react-icons/fi'
import { HugeiconsIcon } from '@hugeicons/react'
import { FilterHorizontalIcon } from '@hugeicons/core-free-icons'
import { WindowFrameIcon } from '@solar-icons/react/linear/window-frame'
import { SquareBottomUpIcon } from '@solar-icons/react/linear/square-bottom-up'
import VelocityBolt from '@/pages/Home/VelocityBolt'
import { gsap } from 'gsap'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { features, solutionLogo, solutionAlt } from '@/registry'
import './responsive.css'
import './Home.css'

const PLATFORM_LABEL = { mobile: 'Mobile', desktop: 'Desktop', both: 'Mobile + Desktop' }
const VERSION_TAG = { current: 'Current', pending: 'Not approved yet' }
// Kapag walang logo file ang solution, gamitin ang title nito
const solutionName = (id) =>
  solutionLogo[id] ? solutionAlt(id) : features.find((f) => f.solution === id)?.title || id
// Mobile lang muna: naka-hide ang platform filter
// const PLATFORM_FILTERS = [
//   { id: 'all', label: 'All' },
//   { id: 'mobile', label: 'Mobile' },
//   { id: 'desktop', label: 'Desktop' },
// ]

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })

const iconProps = {
  width: 14,
  height: 14,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

function PlatformIcon({ platform }) {
  const mobile = (
    <svg {...iconProps} key="m">
      <rect x="6.5" y="2" width="11" height="20" rx="3" />
      <path d="M10.5 18.5h3" />
    </svg>
  )
  const desktop = (
    <svg {...iconProps} key="d">
      <rect x="3" y="3.5" width="18" height="12.5" rx="3" />
      <path d="M12 16v4M8 20.5h8" />
    </svg>
  )
  if (platform === 'desktop') return desktop
  if (platform === 'both') return <>{mobile}{desktop}</>
  if (platform === 'mobile') return mobile
  return null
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
          <HugeiconsIcon icon={FilterHorizontalIcon} size={22} aria-hidden="true" />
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
          <FiChevronDown className="sd__chev" size={16} aria-hidden="true" />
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
            {value === 'all' && <FiCheck size={16} aria-hidden="true" />}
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
              {value === id && <FiCheck size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
/* ---------- Feature card ---------- */
function FeatureCard({ feature, open, onToggle }) {
  const panelId = `${feature.id}-versions`
  const count = feature.versions.length
  const logo = solutionLogo[feature.solution]
  const wip = feature.status === 'wip'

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
        </span>
        <span className="feature-card__text">
          {logo && <img className="feature-card__logo" src={logo} alt={solutionAlt(feature.solution)} />}
          <span className="feature-card__title">{feature.title}</span>
          <span className="feature-card__meta">
            {wip && (
              <span className="status-chip">
                <i aria-hidden="true" />
                In progress
              </span>
            )}
            {/* Platform chip: naka-hide muna, mobile lang. Ibalik kapag bumalik ang desktop.
            <span className="platform-chip">
              <PlatformIcon platform={feature.platform} />
              {PLATFORM_LABEL[feature.platform]}
            </span>
            */}
            <span>{count} {count === 1 ? 'version' : 'versions'}</span>
            <i className="dot" aria-hidden="true" />
            <time dateTime={feature.updated}>{formatDate(feature.updated)}</time>
          </span>
        </span>
        {!wip && <FiChevronDown className="feature-card__chevron" size={20} aria-hidden="true" />}
      </button>

      <div className="feature-card__panel" id={panelId} role="region" aria-hidden={!open}>
        <ul className="version-list">
          {feature.versions.map((version) => (
            <li key={version.id}>
              <Link className={`version-link${version.tag ? ` is-${version.tag}` : ''}`} to={version.path} tabIndex={open ? 0 : -1}>
                <span className="version-link__text">
                  <span className="version-link__label">
                    {version.label}
                    {version.tag && <span className={`version-tag version-tag--${version.tag}`}>{VERSION_TAG[version.tag]}</span>}
                  </span>
                  <span className="version-link__desc">{version.description}</span>
                </span>
                <SquareBottomUpIcon className="version-link__arrow" size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

/* ---------- Hub ---------- */
function PreviewHub() {
  const [openId, setOpenId] = useState(null)
  const [query, setQuery] = useState('')
  const [platform, setPlatform] = useState('all') // mobile lang muna
  const [solution, setSolution] = useState('all')

  const counts = useMemo(
    () => features.reduce((acc, f) => ({ ...acc, [f.solution]: (acc[f.solution] || 0) + 1 }), {}),
    [],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return features.filter((f) => {
      if (platform !== 'all' && f.platform !== 'both' && f.platform !== platform) return false
      if (solution !== 'all' && f.solution !== solution) return false
      if (!q) return true
      return [f.title, solutionAlt(f.solution), ...f.versions.flatMap((v) => [v.label, v.description])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    }).sort((a, b) => (a.status === 'wip') - (b.status === 'wip')) // naka-WIP, laging nasa baba
  }, [query, platform, solution])

  const isFiltering = query || platform !== 'all' || solution !== 'all'
  const clearAll = () => {
    setQuery('')
    setPlatform('all')
    setSolution('all')
  }
  // const platformIndex = PLATFORM_FILTERS.findIndex((p) => p.id === platform)
  // Mobile-only muna. Ibalik ang useMedia('(max-width: 560px)') kapag bumalik ang desktop.
  const mobile = true
  const solutionSelect = (
    <SolutionSelect value={solution} onChange={setSolution} options={Object.keys(counts)} counts={counts} compact={mobile} />
  )

  return (
    <main className="preview-hub">
      <section className="hub-content" aria-labelledby="hub-title">
        <h1 id="hub-title">
          <span className="hub-title__brand">Velocity</span>
          <VelocityBolt />
          <span className="hub-title__rest">mobile previews.</span>
        </h1>
        <p className="hub-intro">Mobile Designers team, led by Russell Aguilar.</p>
        <div className="hub-toolbar">
          <div className="hub-searchrow">
          <label className="hub-search">
            <FiSearch size={20} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search prototypes"
            />
            {query && (
              <button type="button" className="hub-search__clear" onClick={() => setQuery('')} aria-label="Clear search">
                <FiX size={15} />
              </button>
            )}
          </label>
          {mobile && solutionSelect}
          </div>

          {/* Platform filter (All / Mobile / Desktop): naka-hide muna
          <div className="hub-filter">
            <div className="seg" role="tablist" aria-label="Filter by platform" data-active={platformIndex}>
              ...
            </div>
          </div>
          */}
          {!mobile && (
            <div className="hub-filters">
              <div className="hub-filter hub-filter--select">{solutionSelect}</div>
            </div>
          )}

          <div className="hub-results" aria-live="polite">
            <span>{filtered.length} {filtered.length === 1 ? 'prototype' : 'prototypes'}</span>
          </div>
        </div>

        <div className="feature-list">
          {filtered.map((feature) => (
            <FeatureCard
              key={feature.id}
              feature={feature}
              open={openId === feature.id}
              onToggle={() => setOpenId((id) => (id === feature.id ? null : feature.id))}
            />
          ))}
          {filtered.length === 0 && (
            <div className="hub-empty" role="status">
              <span className="hub-empty__icon" aria-hidden="true"><WindowFrameIcon size={48} /></span>
              <strong>
                {query
                  ? <>No results for “{query.trim()}”</>
                  : platform !== 'all'
                    ? <>No {PLATFORM_LABEL[platform].toLowerCase()} builds yet</>
                    : 'No builds here yet'}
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

export default function Home() {
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [showHub, setShowHub] = useState(!playing)

  return (
    <>
      {showHub && <PreviewHub />}
      {playing && <LoadIntro onReveal={() => setShowHub(true)} onDone={() => setPlaying(false)} />}
    </>
  )
}