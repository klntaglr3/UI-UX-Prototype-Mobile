import { useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { FiCheck, FiChevronDown, FiSearch, FiX } from 'react-icons/fi'
import { HugeiconsIcon } from '@hugeicons/react'
import { FilterHorizontalIcon } from '@hugeicons/core-free-icons'
import { WindowFrameIcon } from '@solar-icons/react/linear/window-frame'
import { SquareBottomUpIcon } from '@solar-icons/react/linear/square-bottom-up'
import VelocityBolt from '@/shared/VelocityBolt'
import { features } from './features/registry'
import { solutionLogo, solutionAlt } from './features/solutions'
import AssistiveTouch from '@/shared/AssistiveTouch/AssistiveTouch'
import './responsive.css'
import './App.css'
import '@/shared/AssistiveTouch/AssistiveTouch.css'

const PLATFORM_LABEL = { mobile: 'Mobile', desktop: 'Desktop', both: 'Mobile + Desktop' }
const PLATFORM_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'desktop', label: 'Desktop' },
]

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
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
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        rootRef.current?.querySelector('.sd__trigger')?.focus()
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

  useEffect(() => {
    if (open) rootRef.current?.querySelector('.sd__option.is-selected')?.focus()
  }, [open])

  const pick = (id) => {
    onChange(id)
    setOpen(false)
    rootRef.current?.querySelector('.sd__trigger')?.focus()
  }

  return (
    <div className={`sd${compact ? ' sd--compact' : ''}${open ? ' is-open' : ''}`} ref={rootRef}>
      {compact ? (
        <button
          type="button"
          className={`sd__trigger sd__trigger--icon${value !== 'all' ? ' has-filter' : ''}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={value === 'all' ? 'Filter by solution' : `Filter by solution: ${solutionAlt(value)}`}
          onClick={() => setOpen((o) => !o)}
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
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sd__value">
            {value === 'all' ? (
              'All solutions'
            ) : (
              <img className="sd__logo" src={solutionLogo[value]} alt={solutionAlt(value)} />
            )}
          </span>
          <FiChevronDown className="sd__chev" size={16} aria-hidden="true" />
        </button>
      )}

      {open && (
        <div className="sd__menu" role="listbox" aria-label="Filter by solution">
          {compact && (
            <div className="sd__head">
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
                <img className="sd__logo" src={solutionLogo[id]} alt={solutionAlt(id)} />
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

  return (
    <article className={`feature-card${open ? ' is-open' : ''}`} data-tone={feature.tone}>
      <button
        type="button"
        className="feature-card__trigger"
        aria-expanded={open}
        aria-controls={panelId}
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
            <span className="platform-chip">
              <PlatformIcon platform={feature.platform} />
              {PLATFORM_LABEL[feature.platform]}
            </span>
            <span>{count} {count === 1 ? 'version' : 'versions'}</span>
            <i className="dot" aria-hidden="true" />
            <time dateTime={feature.updated}>Updated {formatDate(feature.updated)}</time>
          </span>
        </span>
        <FiChevronDown className="feature-card__chevron" size={20} aria-hidden="true" />
      </button>

      <div className="feature-card__panel" id={panelId} role="region" aria-hidden={!open}>
        <ul className="version-list">
          {feature.versions.map((version) => (
            <li key={version.id}>
              <Link className="version-link" to={version.path} tabIndex={open ? 0 : -1}>
                <span className="version-link__text">
                  <span className="version-link__label">{version.label}</span>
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
  const [platform, setPlatform] = useState('all')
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
    })
  }, [query, platform, solution])

  const isFiltering = query || platform !== 'all' || solution !== 'all'
  const clearAll = () => {
    setQuery('')
    setPlatform('all')
    setSolution('all')
  }
  const platformIndex = PLATFORM_FILTERS.findIndex((p) => p.id === platform)
  const mobile = useMedia('(max-width: 560px)')
  const solutionSelect = (
    <SolutionSelect value={solution} onChange={setSolution} options={Object.keys(counts)} counts={counts} compact={mobile} />
  )

  return (
    <main className="preview-hub">
      <section className="hub-content" aria-labelledby="hub-title">
        <h1 id="hub-title">
          <span className="hub-title__brand">Velocity</span>
          <VelocityBolt />
          <span className="hub-title__rest">prototype previews.</span>
        </h1>
        <p className="hub-intro">
          Work-in-progress prototypes from the Velocity team.
        </p>

        <div className="hub-toolbar">
          <div className="hub-searchrow">
          <label className="hub-search">
            <FiSearch size={20} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search prototypes..."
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

          <div className="hub-filters">
            <div className="hub-filter">
              <div className="seg" role="tablist" aria-label="Filter by platform" data-active={platformIndex}>
                <span className="seg__thumb" aria-hidden="true" />
                {PLATFORM_FILTERS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={platform === p.id}
                    className={`seg__btn${platform === p.id ? ' is-on' : ''}`}
                    onClick={() => setPlatform(p.id)}
                  >
                    {p.id !== 'all' && <PlatformIcon platform={p.id} />}
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {!mobile && (
              <div className="hub-filter hub-filter--select">
                {solutionSelect}
              </div>
            )}
          </div>

          <div className="hub-results" aria-live="polite">
            <span>    {filtered.length} {filtered.length === 1 ? 'prototype' : 'prototypes'}</span>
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

export default function App() {
  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route path="/" element={<PreviewHub />} />
          {features.flatMap((feature) =>
            feature.versions.map((version) => {
              const Screen = version.component
              return <Route key={version.path} path={`${version.path}/*`} element={<Screen />} />
            }),
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AssistiveTouch />
      </>
    </BrowserRouter>
  )
}