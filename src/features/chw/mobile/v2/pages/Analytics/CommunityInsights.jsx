import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { Row } from '@/features/chw/mobile/v2/pages/Households/HouseholdList'
import { OptionSheet } from '@/features/chw/mobile/v2/pages/Households/HouseholdActions'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import '@/features/chw/mobile/v2/pages/Households/HouseholdMembers.css'

import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import '@/features/chw/mobile/v2/pages/CHW/PatientDetails.css'
import './CommunityInsights.css'

const SECTIONS = ['Overview', 'Demographics', 'Health & Social Services', 'Community Needs and Vulnerability', 'Planning and Comparison']
const PRIMARY = SECTIONS.slice(0, 3) // ang iba ay nasa "More"
const TAB_LABELS = { 'Health & Social Services': 'Health' }
/* aling KPI ang lalabas sa bawat section (index sa KPIS) */
const SECTION_KPIS = [[0, 1, 2, 3, 4], [0, 1, 4], [2, 3, 4], [1, 2, 4], [0, 2, 3]]
const FILTERS = ['All', 'Active', 'Inactive']
const PERIODS = [['Week', 'Feb 2 – 8, 2026'], ['Month', 'February 2026'], ['Year', '2026']]
/* mock data: palitan ng galing backend */
const KPIS = [['Total Population', '128,560', '↑ 2.8%', 'ok'], ['Total Households', '28,420', '↑ 3.1%', 'ok'],
  ['High Risk Households', '4,215', '↑ 6.4%', 'bad'], ['PhilHealth Enrollment Gaps', '18.7%', '↓ 1.6 pp', 'ok'],
  ['Vulnerable Residents', '9,842', '↑ 5.2%', 'bad']]
const ALERTS = [['red', '412 households have no active PhilHealth enrollment'], ['red', '3 barangays have high flood vulnerability'],
  ['rose', 'Barangay 4 has the most high-risk households'], ['orange', 'Drainage improvement recommended for Barangay 2'],
  ['yellow', 'Livelihood assistance needed in Barangay 5']]
const SEVERITY = { red: 'Urgent', rose: 'High', orange: 'Medium', yellow: 'Low' }
const SEV_FILTERS = ['All', ...Object.values(SEVERITY)]
const CONCERNS = [['Flooding', '2,450', 48], ['Employment', '1,980', 39], ['Healthcare', '1,620', 32], ['Drainage', '1,210', 24], ['Roads', '980', 19]]
const MAPS = {
  Population: [12340, 15890, 21845, 18760, 9450, 11230, 8920, 14380, 9375, 8000],
  'Health Risk': [320, 410, 665, 665, 480, 290, 350, 520, 260, 210],
  Vulnerability: [22, 41, 58, 64, 47, 19, 33, 38, 25, 17],
}
/* [name, residents, tone, highRiskHouseholds, mainConcern] */
const PRIORITIES = [['Barangay 4', '23,650', 'red', 665, 'Flooding'], ['Barangay 3', '21,845', 'red', 640, 'Flooding'],
  ['Barangay 5', '18,845', 'orange', 480, 'Flooding'], ['Barangay 7', '18,845', 'yellow', 350, 'Flooding']]
const RISK_MAX = Math.max(...PRIORITIES.map((p) => p[3]))
const FULL_AT = 12 // lampas dito: mas mataas na sheet + search
/* [label, count, percent, color] */
const AGES = [['Adults (18–59)', '78,230', 60.9, 'var(--emerald-500)'], ['Children (0–17)', '28,450', 22.1, 'var(--red-500)'],
  ['Seniors (60+)', '15,210', 11.8, 'var(--cyan-500)'], ['Not specified', '6,678', 5.2, 'var(--gray-300)']]

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron' // palitan ng style ng BusinessAnalyticsMap kung gusto
/* mock na pwesto ng mga barangay, palayo sa gitna ng community (degrees) */
const OFFSETS = [[-.009, .008], [0, .01], [.01, .007], [.004, .002], [-.005, .001], [-.012, -.002], [-.008, -.009], [.001, -.006], [.011, -.004], [.004, -.011]]
const UNITS = { Population: 'residents', 'Health Risk': 'high-risk households', Vulnerability: 'vulnerability score' }
const short = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)

/* show more / show less na may slide */
function Collapse({ open, children }) {
  return <div className={`ci-collapse${open ? ' is-open' : ''}`} aria-hidden={!open}><div>{children}</div></div>
}

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
)
/* Drawer: kopya ng OptionSheet / HeadSheet ng Households.
   top = nakapirming bahagi sa ibabaw ng scroll (search, chips). children = ang nag-i-scroll. */
function Sheet({ title, subtitle, top, tall, onClose, children }) {
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const panel = useRef(null)
  const close = (after) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(() => { onClose(); after?.() }, reduced() ? 0 : 220)
  }
  const drag = useSheetDrag(() => close())

  useEffect(() => {
    const opener = document.activeElement
    panel.current?.focus({ preventScroll: true })
    return () => { clearTimeout(timer.current); opener?.focus?.() }
  }, [])
  useEffect(() => {
    /* capture + stopPropagation: Esc ay isasara lang ang sheet, hindi ang buong Insights */
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close() } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet hc-pick mem-sheet mem-sheet--types${tall ? '' : ' mem-sheet--details'}${drag.cls}`} style={drag.sheetStyle}
        ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="ci-sheet-title">
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-pick__head">
            <div className="hc-pick__title"><h2 id="ci-sheet-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
            <button type="button" className="pl-round" aria-label={`Close ${title}`} onClick={() => close()}><CloseIcon /></button>
          </div>
        </div>
        {top}
        <div className="mem-scroll">{children}</div>
      </div>
    </div>
  )
}

/* severity = maliit na label sa ibabaw ng title (hindi malaking dot) */
function Alert({ tone, text }) {
  return (
    <li className="ci-row ci-row--alert">
      <span className={`ci-sev is-${tone}`}>{SEVERITY[tone]}</span>
      <strong>{text}</strong>
    </li>
  )
}

/* ranked row na may data bar: pareho ang itsura kahit 4 o 400 ang laman */
function Priority({ rank, name, pop, tone, risk, issue }) {
  return (
    <li className="ci-row">
      <span className="ci-row__rank" aria-hidden="true">{rank}</span>
      <div className="ci-row__main">
        <div className="ci-row__top"><strong>{name}</strong><span className={`ci-sev is-${tone}`}>{SEVERITY[tone]}</span></div>
        <small>{pop} residents · {issue}</small>
        <div className="ci-row__bar">
          <i aria-hidden="true"><em className={`is-${tone}`} style={{ width: `${(risk / RISK_MAX) * 100}%` }} /></i>
          <span><b>{risk.toLocaleString('en-US')}</b> high-risk</span>
        </div>
      </div>
    </li>
  )
}

function BrgySheet({ onClose }) {
  const [q, setQ] = useState('')
  const many = PRIORITIES.length > FULL_AT
  const rows = PRIORITIES.map((p, i) => [p, i + 1]).filter(([p]) => p[0].toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <Sheet title="Barangay priorities" subtitle={`${PRIORITIES.length} barangays · highest priority first`} onClose={onClose} tall={many}
      top={many && (
        <>
          <label className="pl-search hc-pick__search">
            <MagnifierIcon size={20} aria-hidden="true" />
            <input type="search" value={q} placeholder="Search barangay..." aria-label="Search barangays" onChange={(e) => setQ(e.target.value)} />
          </label>
          <p className="mem-count" aria-live="polite">{rows.length} {rows.length === 1 ? 'barangay' : 'barangays'}</p>
        </>
      )}>
      {rows.length ? (
        <ol className="ci-list ci-list--rank">
          {rows.map(([[name, pop, tone, risk, issue], rank]) => <Priority key={name} rank={rank} name={name} pop={pop} tone={tone} risk={risk} issue={issue} />)}
        </ol>
      ) : <p className="ci-empty">No barangay matches “{q}”.</p>}
    </Sheet>
  )
}

function AlertsSheet({ onClose }) {
  const [f, setF] = useState('All')
  const list = ALERTS.filter(([tone]) => f === 'All' || SEVERITY[tone] === f)
  const count = (s) => (s === 'All' ? ALERTS.length : ALERTS.filter(([tone]) => SEVERITY[tone] === s).length)
  return (
    <Sheet title="Priority alerts" subtitle={`${ALERTS.length} alerts · most urgent first`} onClose={onClose} tall={ALERTS.length > 6}
      top={(
        <div className="ci-chips" role="group" aria-label="Filter by severity">
          {SEV_FILTERS.map((s) => (
            <button key={s} type="button" className="ci-chip" aria-pressed={f === s} onClick={() => setF(s)}>{s}<b>{count(s)}</b></button>
          ))}
        </div>
      )}>
      {list.length
        ? <ul key={f} className="ci-list">{list.map(([tone, text]) => <Alert key={text} tone={tone} text={text} />)}</ul>
        : <p className="ci-empty">No {f.toLowerCase()} alerts.</p>}
    </Sheet>
  )
}

function Card({ title, note, className = '', children }) {
  return (
    <section className={`pd-block${className ? ` ${className}` : ''}`}>
      <div className="pd-block__head"><h2>{title}</h2></div>
      {note && <p className="ci-note">{note}</p>}
      <div className="pd-box ci-box">{children}</div>
    </section>
  )
}

/* parehong toggle switch ng Community Intelligence */
function Toggle({ label, items, value, onChange }) {
  const i = items.indexOf(value)
  return (
    <div className="ps-scope ci-toggle">
      <div className="pl-seg hs-seg" role="tablist" aria-label={label} data-active={i}>
        <span className="pl-seg__thumb" aria-hidden="true" style={{ transform: `translateX(${i * 100}%)` }} />
        {items.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={t === value}
            className={`pl-seg__btn${t === value ? ' is-on' : ''}`} onClick={() => onChange(t)}>{t}</button>
        ))}
      </div>
    </div>
  )
}

/* parehong underline tabs ng Patient Details, may "More" */
function SectionTabs({ value, onChange, onMore }) {
  const list = useRef(null)
  const [line, setLine] = useState({ x: 0, w: 0 })
  const secondary = !PRIMARY.includes(value)
  useLayoutEffect(() => {
    const measure = () => {
      const on = list.current?.querySelector('.is-on')
      if (on) setLine({ x: on.offsetLeft, w: on.offsetWidth })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [value])
  return (
    <div className="pd-tabs">
      <div className="pd-tabs__list" role="tablist" aria-label="Insight sections" ref={list}>
        {PRIMARY.map((s) => (
          <button key={s} type="button" role="tab" aria-selected={s === value}
            className={`pd-tab${s === value ? ' is-on' : ''}`} onClick={() => onChange(s)}>{TAB_LABELS[s] || s}</button>
        ))}
        <button type="button" role="tab" aria-selected={secondary} aria-haspopup="dialog"
          className={`pd-tab${secondary ? ' is-on' : ''}`} onClick={onMore}>More<Icon name="down" size={12} /></button>
        <span className="pd-tabs__line" aria-hidden="true" style={{ width: line.w, transform: `translateX(${line.x}px)` }} />
      </div>
    </div>
  )
}

function Kpis({ items, vs }) {
  const track = useRef(null)
  const drag = useRef(null)
  const [active, setActive] = useState(0)
  const [dragging, setDragging] = useState(false)
  const step = () => track.current.children[0].offsetWidth + 12
  const go = (i) => track.current.scrollTo({ left: i * step(), behavior: 'smooth' })
  const onScroll = () => {
    const el = track.current
    setActive(el.scrollLeft >= el.scrollWidth - el.clientWidth - 2 ? items.length - 1 : Math.round(el.scrollLeft / step()))
  }
  const down = (e) => { if (e.pointerType !== 'touch') drag.current = { x: e.clientX, left: track.current.scrollLeft } }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    if (Math.abs(e.clientX - d.x) > 4) { d.moved = true; setDragging(true); track.current.setPointerCapture(e.pointerId) }
    if (d.moved) track.current.scrollLeft = d.left - (e.clientX - d.x)
  }
  const up = () => {
    const moved = drag.current?.moved
    drag.current = null
    if (!moved) return
    setDragging(false)
    go(Math.round(track.current.scrollLeft / step()))
  }
  return (
    <div className="ci-kpi">
      <ul ref={track} className={dragging ? 'is-dragging' : ''} tabIndex={0} aria-label="Key figures. Swipe to see more"
        onScroll={onScroll} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
        {items.map(([label, value, trend, tone]) => (
          <li key={label}>
            <span>{label}</span>
            <b>{value}</b>
            <p><em className={`is-${tone}`}>{trend}</em>{vs}</p>
          </li>
        ))}
      </ul>
      <div className="ci-dots">
        {items.map(([label], i) => (
          <button key={label} type="button" aria-label={`Show ${label}`} aria-current={i === active} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  )
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const tierOf = (v, max) => (v / max > 0.7 ? 'high' : v / max > 0.45 ? 'mid' : 'low')
const rankedOf = (layer) => MAPS[layer].map((v, i) => [i, v]).sort((a, b) => b[1] - a[1])

/* layer → pangalan → numero → rank */
function Answer({ layer, active, rank }) {
  const v = MAPS[layer]
  return (
    <div className="ci-answer">
      <p className="ci-answer__txt">
        <small>{layer}</small>
        <strong>Barangay {active + 1}</strong>
        <span><b>{v[active].toLocaleString('en-US')}</b>{UNITS[layer]}</span>
      </p>
      <em className="ci-answer__rank">#{rank}<small> of {v.length}</small></em>
    </div>
  )
}

const Legend = () => (
  <div className="ci-legend"><span><i className="is-high" />High</span><span><i className="is-mid" />Medium</span><span><i className="is-low" />Low</span></div>
)

function RankRows({ list, max, active, onPick }) {
  return list.map(([i, v]) => (
    <li key={i}>
      <button type="button" aria-pressed={active === i} onClick={() => onPick(i)}>
        <span>B{i + 1}</span><i><em className={`is-${tierOf(v, max)}`} style={{ width: `${(v / max) * 100}%` }} /></i><b>{short(v)}</b>
      </button>
    </li>
  ))
}

const ExpandIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4" /></svg>
)

/* iisang map component para sa card at sa fullscreen */
function BarangayMap({ layer, active, onPick, center, full = false, preview = false, getPadding, sheetOpen }) {
  const box = useRef(null)
  const mapRef = useRef(null)
  const pins = useRef([])
  const spots = useRef([])
  const pick = useRef(onPick)
  const mounted = useRef(false)
  pick.current = onPick
  const values = MAPS[layer]
  const max = Math.max(...values)

  useEffect(() => {
    const pts = OFFSETS.map(([x, y]) => [center[0] + x, center[1] + y])
    spots.current = pts
    const bounds = pts.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(pts[0], pts[0]))
    const map = new maplibregl.Map({ container: box.current, style: MAP_STYLE, bounds,
      fitBoundsOptions: { padding: full ? getPadding() : 36 },
      interactive: !preview, attributionControl: { compact: true } })
    mapRef.current = map
    map.once('load', () => {
      const attr = map.getContainer().querySelector('.maplibregl-ctrl-attrib')
      attr?.classList.remove('maplibregl-compact-show')
      attr?.removeAttribute('open')
    })
    /* sa card: laging kasya ang lahat ng pin kapag nagbago ang laki */
    const ro = new ResizeObserver(() => { map.resize(); if (!full) map.fitBounds(bounds, { padding: 36, duration: 0 }) })
    ro.observe(box.current)
    pins.current = pts.map((p, i) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.addEventListener('click', () => pick.current(i))
      new maplibregl.Marker({ element: el }).setLngLat(p).addTo(map)
      return el
    })
    return () => { ro.disconnect(); map.remove(); mapRef.current = null }
  }, [center[0], center[1]])

  useEffect(() => {
    pins.current.forEach((el, i) => {
      el.classList.add('ci-pin')
      el.classList.remove('is-high', 'is-mid', 'is-low')
      el.classList.add(`is-${tierOf(values[i], max)}`)
      el.classList.toggle('is-on', i === active)
      el.innerHTML = `<b>B${i + 1}</b><small>${short(values[i])}</small>`
      el.setAttribute('aria-label', `Barangay ${i + 1}: ${values[i]} ${UNITS[layer]}`)
      el.setAttribute('aria-pressed', i === active)
    })
  }, [layer, active, center[0], center[1]])

  /* fullscreen lang: lumilipat ang mapa sa napiling barangay, sumusunod sa taas ng sheet */
  useEffect(() => {
    if (!full || !mounted.current) return
    mapRef.current?.easeTo({ center: spots.current[active], padding: getPadding(), duration: reduced() ? 0 : 450 })
  }, [active])
  useEffect(() => {
    if (!full) return undefined
    if (!mounted.current) { mounted.current = true; return undefined }
    const t = setTimeout(() => mapRef.current?.easeTo({ center: spots.current[active], padding: getPadding(), duration: reduced() ? 0 : 350 }), reduced() ? 0 : 470)
    return () => clearTimeout(t)
  }, [sheetOpen])

  return <div className="ci-realmap__map" ref={box} />
}
const FULL_CLIP = 'inset(0px 0px 0px 0px round 0px)'
/* hiwa na kasing-laki at kasing-pwesto ng preview card */
const clipFrom = (el, host) => {
  if (!el || !host) return FULL_CLIP
  const r = el.getBoundingClientRect()
  const h = host.getBoundingClientRect()
  return `inset(${r.top - h.top}px ${h.right - r.right}px ${h.bottom - r.bottom}px ${r.left - h.left}px round 8px)`
}

/* TUNAY NA fullscreen: lumalaki mula sa card, nasa ibabaw ng header, tabs at lahat ng sheet */
function MapOverlay({ layer, onLayer, center, active, onPick, onClose, onOpenMap, origin, host }) {
  const [list, setList] = useState(false)
  const [open, setOpen] = useState(false)
  const [clip, setClip] = useState(() => clipFrom(origin.current, host.current))
  const closing = useRef(false)
  const sheet = useRef(null)
  const closeBtn = useRef(null)
  const max = Math.max(...MAPS[layer])
  const ranked = rankedOf(layer)
  const rank = ranked.findIndex(([i]) => i === active) + 1

  useEffect(() => {
    let b
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => { setClip(FULL_CLIP); setOpen(true) }) })
    closeBtn.current?.focus({ preventScroll: true })
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b) }
  }, [])

  const close = () => {
    if (closing.current) return
    closing.current = true
    setOpen(false)
    setClip(clipFrom(origin.current, host.current))
    setTimeout(onClose, reduced() ? 0 : 440)
  }
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close() } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })
  const padding = () => ({ top: 112, bottom: (sheet.current?.offsetHeight ?? 220) + 24, left: 32, right: 32 })

  return (
    <div className={`ci-fs${open ? ' is-open' : ''}`} style={{ clipPath: clip }} role="dialog" aria-modal="true" aria-label="Distribution and risk map">
      <BarangayMap full layer={layer} active={active} center={center} onPick={onPick} getPadding={padding} sheetOpen={list} />

      <div className="ci-fs__top">
        <button type="button" className="ci-fs__close" ref={closeBtn} aria-label="Close map" onClick={close}><CloseIcon /></button>
        <Toggle label="Map layer" items={Object.keys(MAPS)} value={layer} onChange={onLayer} />
      </div>

      <div className="ci-fs__sheet" ref={sheet}>
        <span className="ci-fs__grab" aria-hidden="true" />
        <div aria-live="polite"><Answer layer={layer} active={active} rank={rank} /></div>
        <div className="ci-fs__row">
          <Legend />
          <button type="button" className="ci-fs__more" aria-expanded={list} onClick={() => setList(!list)}>
            All barangays<span>{ranked.length}</span><Icon name="down" size={14} />
          </button>
        </div>
        <Collapse open={list}>
          <div className="ci-fs__scroll">
            <ol className="ci-rank" aria-label={`All barangays by ${layer}`}><RankRows list={ranked} max={max} active={active} onPick={onPick} /></ol>
          </div>
        </Collapse>
        <button type="button" className="ci-fs__cta" onClick={onOpenMap}>Open household map<Icon name="right" size={14} /></button>
      </div>
    </div>
  )
}
function HeatMap({ layer, onLayer, center, full, onFull, onOpenMap, host }) {
  const [sel, setSel] = useState(null)
  const ranked = rankedOf(layer)
  const top = ranked[0][0]
  const previewRef = useRef(null)
  const active = sel ?? top

  return (
    <>
      <div className="ci-preview" ref={previewRef} inert={full}>
        <div className="ci-realmap">
          <BarangayMap preview layer={layer} active={top} onPick={() => {}} center={center} />
        </div>
        <button type="button" className="ci-preview__hit" aria-label="Open full map" onClick={() => onFull(true)}>
          <span className="ci-preview__chip"><small>Highest {layer.toLowerCase()}</small><b>Barangay {top + 1}</b></span>
          <span className="ci-preview__open"><ExpandIcon />Open map</span>
        </button>
      </div>
      <Legend />

      {full && host.current && createPortal(
        <MapOverlay layer={layer} onLayer={onLayer} center={center} active={active} onPick={setSel}
          onClose={() => onFull(false)} onOpenMap={onOpenMap} origin={previewRef} host={host} />,
        host.current,
      )}
    </>
  )
}
function Compare() {
  const [metric, setMetric] = useState('Population')
  const rows = MAPS[metric].map((v, i) => [i, v]).sort((a, b) => b[1] - a[1])
  return (
    <>
      <Toggle label="Compare by" items={Object.keys(MAPS)} value={metric} onChange={setMetric} />
      <ol>
        {rows.map(([i, v]) => (
          <li key={i} className="ci-meter">
            <span>Barangay {i + 1}</span><p><b>{v.toLocaleString('en-US')}</b></p>
            <i aria-hidden="true"><em style={{ width: `${(v / rows[0][1]) * 100}%`, background: 'var(--cyan-600)' }} /></i>
          </li>
        ))}
      </ol>
    </>
  )
}

function Donut() {
  const [sel, setSel] = useState(null)
  let start = 0
  return (
    <div className="ci-demo">
      <div className="ci-donut">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          {AGES.map(([name, , pct, color], i) => {
            const offset = -start
            start += pct
            return <circle key={name} cx="60" cy="60" r="48" pathLength="100" stroke={color} strokeDasharray={`${pct - 1.2} ${101.2 - pct}`}
              strokeDashoffset={offset} className={sel === null || sel === i ? '' : 'is-dim'} />
          })}
        </svg>
        <p aria-live="polite"><b>{sel === null ? '128,568' : AGES[sel][1]}</b>{sel === null ? 'residents' : `${AGES[sel][2]}%`}</p>
      </div>
      <ul>
        {AGES.map(([name, n, pct, color], i) => (
          <li key={name}>
            <button type="button" aria-pressed={sel === i} onClick={() => setSel(sel === i ? null : i)}>
              <i style={{ background: color }} /><span>{name}</span><b>{n}</b><small>{pct}%</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function CommunityInsights({ community: c, onBack, onMap, onOpen }) {
  const [section, setSection] = useState(SECTIONS[0])
  const [filter, setFilter] = useState('All')
  const [allHomes, setAllHomes] = useState(false)
  const [period, setPeriod] = useState('Week')
  const [layer, setLayer] = useState('Population')
  const [sheet, setSheet] = useState(null) // 'alerts' | 'brgy'
  const [more, setMore] = useState(false)
  const [fullMap, setFullMap] = useState(false)
  const root = useRef(null)
  const body = useRef(null)
  const all = section === SECTIONS[0]
  const demo = section === SECTIONS[1]
  const health = section === SECTIONS[2]
  const needs = section === SECTIONS[3]
  const plan = section === SECTIONS[4]
  const homes = [...c.items].sort((a, b) => (b.status === 'Inactive') - (a.status === 'Inactive'))
    .filter((h) => filter === 'All' || (h.status === 'Inactive') === (filter === 'Inactive'))
  const kpis = SECTION_KPIS[SECTIONS.indexOf(section)].map((i) => KPIS[i])
  /* --p (0 → 1) ang lakas ng shadow habang umaakyat ang tabs */
  /* --p (0 → 1): lumalakas ang shadow ng tabs habang nag-i-scroll */
  const onScroll = (e) => root.current.style.setProperty('--p', Math.min(1, e.currentTarget.scrollTop / 40))
  const choose = (s) => {
    setSection(s)
    body.current.scrollTo({ top: 0 })
  }

  return (
    <section className="ci" ref={root} aria-labelledby="ci-title">
      <header className="pl-topbar">
        <button type="button" className="pl-round" aria-label="Back" onClick={onBack}><Icon name="back" size={18} className="pl-chev" /></button>
<h1 id="ci-title" className="ci-title"><strong>{c.name}</strong><small>{c.city}</small></h1>
        <span className="pl-topbar__spacer" aria-hidden="true" />
      </header>
      <div className="ci__scroll" ref={body} onScroll={onScroll}>
        <SectionTabs value={section} onChange={choose} onMore={() => setMore(true)} />

        <div className="ci__body" key={section}>
        <div className="ci-stats">
          <div className="ci-period">
            <p>{PERIODS.find(([p]) => p === period)[1]}</p>
            <Toggle label="Period" items={PERIODS.map(([p]) => p)} value={period} onChange={setPeriod} />
          </div>
          <Kpis items={kpis} vs={`vs. last ${period.toLowerCase()}`} />
        </div>

        {(all || health) && (
          <Card title="Priority alerts" note="Most urgent first">
            <ul className="ci-list">{ALERTS.slice(0, 3).map(([tone, text]) => <Alert key={text} tone={tone} text={text} />)}</ul>
            {ALERTS.length > 3 && (
              <button type="button" className="ci-link" onClick={() => setSheet('alerts')}>View all alerts ({ALERTS.length})<Icon name="right" size={14} /></button>
            )}
          </Card>
        )}

        {(all || health || needs) && (
          <Card className="ci-mapcard" title="Distribution and risk map" note="Tap the map to explore each barangay">
            <HeatMap layer={layer} onLayer={setLayer} center={[c.lng, c.lat]} host={root}
              full={fullMap} onFull={setFullMap} onOpenMap={() => onMap(c)} />
          </Card>
        )}

        {(all || needs) && (
          <Card title="Top community concerns" note="Households reporting each concern">
            <ol>
              {CONCERNS.map(([name, n, pct], i) => (
                <li key={name} className="ci-meter">
                  <span>{name}</span><p><b>{n}</b>{pct}%</p>
                  <i aria-hidden="true"><em style={{ width: `${pct * 1.75}%`, background: `var(--cyan-${[600, 500, 400, 300, 200][i]})` }} /></i>
                </li>
              ))}
            </ol>
          </Card>
        )}

        {(all || needs || plan) && (
          <Card title="Barangay priorities">
            <ol className="ci-list ci-list--rank">
              {PRIORITIES.slice(0, 3).map(([name, pop, tone, risk, issue], i) => (
                <Priority key={name} rank={i + 1} name={name} pop={pop} tone={tone} risk={risk} issue={issue} />
              ))}
            </ol>
            {PRIORITIES.length > 3 && (
              <button type="button" className="ci-link" onClick={() => setSheet('brgy')}>View all barangays ({PRIORITIES.length})<Icon name="right" size={14} /></button>
            )}
          </Card>
        )}

        {(all || demo) && <Card title="Demographic snapshot" note="Tap a group to highlight it"><Donut /></Card>}
        {plan && <Card title="Compare barangays" note="Highest first"><Compare /></Card>}

        {all && (
          <section className="pd-block">
            <div className="pd-block__head"><h2>Households</h2><span className="pd-count">{c.items.length}</span></div>
            <p className="ci-note">{c.name}. Inactive households are listed first.</p>
            <Toggle label="Household status" items={FILTERS} value={filter} onChange={(f) => { setFilter(f); setAllHomes(false) }} />
            {homes.length ? (
              <ul className="pl-list ci-homes" key={filter}>
                {homes.slice(0, 4).map((h, i) => <Row key={h.id} h={h} index={i} compact={false} onOpen={onOpen} />)}
              </ul>
            ) : <p className="ci-empty">No {filter.toLowerCase()} households in this barangay.</p>}
            {homes.length > 4 && (
              <>
                <Collapse open={allHomes} key={`more-${filter}`}>
                  <ul className="pl-list ci-homes">
                    {homes.slice(4).map((h, i) => <Row key={h.id} h={h} index={i} compact={false} onOpen={onOpen} />)}
                  </ul>
                </Collapse>
                <button type="button" className="ci-more" aria-expanded={allHomes} onClick={() => setAllHomes(!allHomes)}>
                  {allHomes ? 'Show less' : `Show more (${homes.length - 4})`}<Icon name="down" size={16} />
                </button>
              </>
            )}
          </section>
        )}
        </div>
      </div>
      {sheet === 'alerts' && <AlertsSheet onClose={() => setSheet(null)} />}
      {sheet === 'brgy' && <BrgySheet onClose={() => setSheet(null)} />}
      {more && <OptionSheet title="More insights" items={SECTIONS.slice(3)} value={section} onChoose={choose} onClose={() => setMore(false)} />}
    </section>
  )
}