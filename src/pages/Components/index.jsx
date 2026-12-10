import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowUpRight, FiChevronDown, FiGrid, FiSearch, FiX } from 'react-icons/fi'
import VelocityBolt from '@/shared/VelocityBolt'
import './Components.css'

const demoLoaders = import.meta.glob('../../shared/**/*.demo.jsx')

function getEntry(path, loadDemo) {
  const sharedPath = path.replace('../../shared/', '')
  const segments = sharedPath.split('/')
  const mobileIndex = segments.indexOf('mobile')
  const desktopIndex = segments.indexOf('desktop')
  const platform = mobileIndex >= 0 ? 'mobile' : desktopIndex >= 0 ? 'desktop' : 'shared'
  const versionIndex = mobileIndex >= 0 ? mobileIndex + 1 : desktopIndex >= 0 ? desktopIndex + 1 : -1
  const version = versionIndex >= 0 && ['v1', 'v2'].includes(segments[versionIndex])
    ? segments[versionIndex]
    : 'shared'
  return {
    id: sharedPath.replace(/\.demo\.jsx$/, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase(),
    name: segments[segments.length - 2],
    path: sharedPath,
    platform: sharedPath.startsWith('AssistiveTouch/') ? 'mobile' : platform === 'shared' ? 'both' : platform,
    versions: version === 'shared' ? ['v1', 'v2'] : [version],
    loadDemo,
  }
}

const entries = Object.entries(demoLoaders)
  .map(([path, loadDemo]) => getEntry(path, loadDemo))
  .sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path))

const platformOptions = [
  { id: 'all', label: 'All platforms' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'desktop', label: 'Desktop' },
]

const versionOptions = [
  { id: 'all', label: 'All versions' },
  { id: 'v1', label: 'V1' },
  { id: 'v2', label: 'V2' },
]

function FilterGroup({ label, value, options, onChange }) {
  return (
    <div className="cl-filter" role="group" aria-label={label}>
      <span className="cl-filter__label">{label}</span>
      <div className="cl-filter__options">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`cl-filter__option${value === option.id ? ' is-active' : ''}`}
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function PreviewCard({ entry, index, open, onToggle }) {
  const [loadedDemo, setLoadedDemo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [previewKey, setPreviewKey] = useState(0)
  const panelId = `cl-preview-${index}`
  const titleId = `cl-title-${index}`
  const platformLabel = entry.platform === 'both'
    ? 'Mobile and Desktop'
    : entry.platform === 'mobile' ? 'Mobile' : 'Desktop'
  const versionLabel = entry.versions.map((item) => item.toUpperCase()).join(' and ')

  const toggle = async () => {
    onToggle()
    if (!open && !loadedDemo && !loading) {
      setLoading(true)
      setLoadError('')
      try {
        setLoadedDemo(await entry.loadDemo())
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : 'The component preview could not be loaded.')
      } finally {
        setLoading(false)
      }
    }
  }

  const metadata = loadedDemo?.metadata || loadedDemo?.demo
  const Demo = loadedDemo?.default
  const props = metadata?.props
    ? Array.isArray(metadata.props)
      ? metadata.props.map((name) => [name, ''])
      : Object.entries(metadata.props)
    : []

  return (
    <article className={`cl-card${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="cl-card__trigger"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${entry.name}, ${platformLabel}, ${versionLabel}`}
        onClick={toggle}
      >
        <span className="cl-card__heading">
          <span className="cl-card__name" id={titleId}>{entry.name}</span>
          <span className="cl-card__tags">
            <span className="cl-tag">{entry.platform === 'both' ? 'Mobile + Desktop' : platformLabel}</span>
            <span className="cl-tag">{entry.versions.length === 2 ? 'V1 + V2' : versionLabel}</span>
          </span>
        </span>
        <FiChevronDown className="cl-card__chevron" aria-hidden="true" size={18} />
      </button>

      <div
        className="cl-card__panel"
        id={panelId}
        role="region"
        aria-labelledby={titleId}
        hidden={!open}
      >
        <div className="cl-card__content">
          {metadata?.description && <p className="cl-card__description">{metadata.description}</p>}

          <div className={`cl-preview${entry.platform === 'mobile' ? ' is-mobile' : ''}`} role="group" aria-label={`Interactive ${entry.name} preview`}>
            {loading && <p className="cl-preview__message" role="status">Loading preview…</p>}
            {loadError && <p className="cl-preview__error" role="alert">Preview failed: {loadError}</p>}
            {Demo && (
              <div className="cl-preview__surface">
                <Demo key={previewKey} />
              </div>
            )}
          </div>

          <div className="cl-card__tools">
            <button type="button" className="cl-reset" onClick={() => setPreviewKey((key) => key + 1)} disabled={!Demo}>
              Reset preview
            </button>
            <span className="cl-card__source">{entry.path.replace(/\/[^/]+$/, '')}</span>
          </div>

          {props.length > 0 && (
            <details className="cl-api">
              <summary>Props ({props.length})</summary>
              <dl>
                {props.map(([name, description]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{Array.isArray(description) ? description.join(', ') : description}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}

          {(metadata?.states?.length > 0 || metadata?.animations?.length > 0) && (
            <div className="cl-card__notes">
              {metadata.states?.length > 0 && <p><strong>States:</strong> {metadata.states.join(' · ')}</p>}
              {metadata.animations?.length > 0 && <p><strong>Motion:</strong> {metadata.animations.join(' · ')}</p>}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export default function Components() {
  const [query, setQuery] = useState('')
  const [platform, setPlatform] = useState('all')
  const [version, setVersion] = useState('all')
  const [openId, setOpenId] = useState(null)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Velocity · Component Library'
    return () => { document.title = previousTitle }
  }, [])

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase()
    return entries.filter((entry) => {
      if (platform !== 'all' && entry.platform !== platform && entry.platform !== 'both') return false
      if (version !== 'all' && !entry.versions.includes(version)) return false
      if (!search) return true
      return `${entry.name} ${entry.path} ${entry.platform} ${entry.versions.join(' ')}`.toLowerCase().includes(search)
    })
  }, [platform, query, version])

  const clearFilters = () => {
    setQuery('')
    setPlatform('all')
    setVersion('all')
  }

  return (
    <main className="component-library">
      <section className="cl-content" aria-labelledby="cl-title">
        <div className="cl-topline">
          <Link className="cl-back" to="/">
            <FiArrowUpRight aria-hidden="true" size={15} />
            Prototype previews
          </Link>
          <span className="cl-count">{entries.length} component previews</span>
        </div>

        <h1 className="cl-title" id="cl-title">
          <span>Velocity</span>
          <VelocityBolt />
          <span className="cl-title__rest">components.</span>
        </h1>
        <p className="cl-intro">Explore and try the building blocks behind our prototypes.</p>

        <div className="cl-toolbar">
          <label className="cl-search">
            <FiSearch aria-hidden="true" size={19} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search components..."
              aria-label="Search components"
            />
            {query && (
              <button type="button" className="cl-search__clear" onClick={() => setQuery('')} aria-label="Clear search">
                <FiX aria-hidden="true" size={15} />
              </button>
            )}
          </label>

          <div className="cl-filters">
            <FilterGroup label="Platform" value={platform} options={platformOptions} onChange={setPlatform} />
            <FilterGroup label="Version" value={version} options={versionOptions} onChange={setVersion} />
          </div>

          <div className="cl-results" aria-live="polite">
            <span>{filtered.length} {filtered.length === 1 ? 'component preview' : 'component previews'}</span>
            {(query || platform !== 'all' || version !== 'all') && (
              <button type="button" onClick={clearFilters}>Clear filters</button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="cl-grid">
            {filtered.map((entry, index) => (
              <PreviewCard
                key={entry.id}
                entry={entry}
                index={index}
                open={openId === entry.id}
                onToggle={() => setOpenId((current) => current === entry.id ? null : entry.id)}
              />
            ))}
          </div>
        ) : (
          <div className="cl-empty" role="status">
            <FiGrid aria-hidden="true" size={30} />
            <strong>{platform === 'desktop' ? 'No desktop demos yet' : 'No matching components'}</strong>
            <span>
              {platform === 'desktop'
                ? 'Desktop v1 and v2 folders are reserved for future components.'
                : 'Try another search or clear the selected filters.'}
            </span>
            {(query || platform !== 'all' || version !== 'all') && (
              <button type="button" onClick={clearFilters}>Show all components</button>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
