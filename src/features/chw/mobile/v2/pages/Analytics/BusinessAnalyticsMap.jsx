import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import mapLibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MagnifierZoomInIcon } from '@solar-icons/react/linear/magnifier-zoom-in'
import { Row } from '@/features/chw/mobile/v2/pages/Households/HouseholdList'
import './BusinessAnalyticsMap.css'

const orbArt = Object.values(import.meta.glob('@/features/chw/**/orb.svg', { eager: true, query: '?url', import: 'default' }))[0]

/* Basemap: MapTiler Dataviz kapag may VITE_MAPTILER_KEY sa .env, kung wala, OpenFreeMap (walang key).
   Kapag naka-block o mabagal ang isa, awtomatikong susubukan ang susunod. */
const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY
const PROVIDERS = [
  MAPTILER_KEY && { style: `https://api.maptiler.com/maps/dataviz-v4/style.json?key=${MAPTILER_KEY}` },
  { style: 'https://tiles.openfreemap.org/styles/positron' },
  { tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], attribution: '© OpenStreetMap contributors' },
].filter(Boolean)
maplibregl.setWorkerUrl(mapLibreWorkerUrl)

const styleFor = (p) => p.style || ({
  version: 8,
  sources: { base: { type: 'raster', tiles: p.tiles, tileSize: 256, maxzoom: 19, attribution: p.attribution } },
  layers: [{ id: 'base', type: 'raster', source: 'base' }],
})

const PAD = { top: 150, bottom: 110, left: 44, right: 44 } // top = floating search + toggle, bottom = FAB + controls
const MAX_CLUSTER_ZOOM = 17
const FOCUS_ZOOM = 19 // lalim ng zoom kapag may napiling pin
const PIN_ZOOM = 14 // mas malayo dito: barangay bubbles (kapareho ng Community). Mas malapit: mga pin ng household
const COMMUNITY_PAD = { top: 120, bottom: 90, left: 50, right: 50 } // top = floating search/views, bottom = FAB
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const HOME_PATH = 'M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z'
export const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true"><path d={HOME_PATH} /></svg>
)

/* Teardrop pin: kulay galing sa CSS (.ba-pin__shape / .ba-pin__home) kaya iisa lang ang markup para sa Active at Inactive */
const PIN_SVG =
  '<svg class="ba-pin__svg" viewBox="0 0 44 56" aria-hidden="true">' +
  '<path class="ba-pin__shape" d="M22 0C10.4 0 1.5 8.9 1.5 20.2c0 8 4.6 14.6 9.6 20.4 3.8 4.4 7.6 8.2 10.9 15.4 3.3-7.2 7.1-11 10.9-15.4 5-5.8 9.6-12.4 9.6-20.4C42.5 8.9 33.6 0 22 0z"/>' +
  '<circle cx="22" cy="20.2" r="12.6" fill="#fff"/>' +
  `<svg class="ba-pin__home" x="14.2" y="12.4" width="15.6" height="15.6" viewBox="0 0 640 640"><path fill="currentColor" d="${HOME_PATH}"/></svg>` +
  '</svg>'

const Svg = ({ d, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

const startView = (list, padding = PAD) => {
  if (!list.length) return { center: [121.03, 14.6], zoom: 11 }
  const bounds = new maplibregl.LngLatBounds()
  list.forEach((h) => bounds.extend([h.lng, h.lat]))
  return { bounds, fitBoundsOptions: { padding, maxZoom: 15 } }
}

/**
 * households:  [{ id, name, place, status, lng, lat, ... }]
 * communities: [{ id, name, city, lng, lat, count, items }]
 * view:        'households' | 'communities'
 * focus:       { kind: 'household' | 'community', id, n } | null  (galing sa search / list)
 */
export default function BusinessAnalyticsMap({ households, communities, view, focus, onOpen, onPickCommunity, mapPadding = PAD, fitKey = null }) {
  const box = useRef(null)
  const mapRef = useRef(null)
  const pins = useRef([])
  const bubbles = useRef([])
  const clusters = useRef([])
  const tip = useRef(null)
  const syncRef = useRef(() => {})
  const selectRef = useRef(() => {})
  const pickRef = useRef(onPickCommunity)
  const viewRef = useRef(view)
  const groupKeys = useRef(new Set())
  const [attempt, setAttempt] = useState(0)
  const [prov, setProv] = useState(0)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [selId, setSelId] = useState(null)
  const [ctrlsOpen, setCtrlsOpen] = useState(false)
  const [legendOpen, setLegendOpen] = useState(true)
  const [pinsOn, setPinsOn] = useState(false) // may nakikitang pin ng household (hindi barangay bubbles)

  pickRef.current = onPickCommunity
  viewRef.current = view
  const sel = view === 'households' ? households.find((h) => h.id === selId) || null : null

  const fit = useCallback((list, duration = 800, maxZoom = 16) => {
    const map = mapRef.current
    if (!map || !list.length) return
    const bounds = new maplibregl.LngLatBounds()
    list.forEach((h) => bounds.extend([h.lng, h.lat]))
    map.fitBounds(bounds, { padding: mapPadding, maxZoom, duration: reduced() ? 0 : duration })
  }, [mapPadding])

  const select = useCallback((h) => {
    const map = mapRef.current
    setSelId((current) => current === h.id ? null : h.id)
    if (!map) return
    const zoom = Math.max(map.getZoom(), FOCUS_ZOOM)
    map.easeTo({
      center: [h.lng, h.lat], zoom, offset: [0, 90],
      duration: reduced() ? 0 : 800 + Math.min(500, (zoom - map.getZoom()) * 140), // mas malayo ang zoom = mas mahaba, pero hindi bibilis
      easing: (t) => 1 - Math.pow(1 - t, 4), // ease-out quart
    })
  }, [])
  selectRef.current = select

  useEffect(() => {
    setFailed(false)
    const map = new maplibregl.Map({
      container: box.current, style: styleFor(PROVIDERS[prov]), ...startView(households, mapPadding),
      attributionControl: false, dragRotate: false, pitchWithRotate: false,
    })
    map.touchZoomRotate.disableRotation()
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left')

    let tilesOk = false
    map.on('load', () => setReady(true))
    map.on('data', (e) => { if (e.tile) tilesOk = true })
    map.on('error', (e) => console.warn('[map]', e.error?.message || e))
    map.on('click', () => setSelId(null))
    /* Walang tiles sa loob ng 10s = naka-block ang network: susunod na provider, tapos retry screen */
    const watchdog = setTimeout(() => {
      if (tilesOk) return
      if (prov < PROVIDERS.length - 1) setProv(prov + 1)
      else setFailed(true)
    }, 10000)

    mapRef.current = map
    const ro = new ResizeObserver(() => { if (box.current?.clientWidth) map.resize() })
    ro.observe(box.current)
    return () => {
      clearTimeout(watchdog)
      ro.disconnect()
      ;[...pins.current, ...bubbles.current].forEach((m) => m.marker.remove())
      clusters.current.forEach((m) => m.remove())
      pins.current = []
      bubbles.current = []
      clusters.current = []
      map.remove()
      mapRef.current = null
      setReady(false)
    }
  }, [attempt, prov, mapPadding]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ----- pins + community bubbles (isang beses per map) ----- */
  useEffect(() => {
    if (!ready) return undefined
    const map = mapRef.current

    pins.current = households.map((h, i) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.className = `ba-pin is-hidden${h.status === 'Inactive' ? ' is-off' : ''}`
      el.style.setProperty('--i', i % 12)
      el.setAttribute('aria-label', `${h.name}, ${h.status}`)
      el.innerHTML = `<span class="ba-pin__body">${PIN_SVG}</span>`
      el.addEventListener('click', (e) => { e.stopPropagation(); selectRef.current(h) })
      /* hindi pa naka-addTo: ang sync() ang mag-a-attach lang ng nasa screen */
      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([h.lng, h.lat])
      return { h, el, marker, mounted: false, timer: 0 }
    })

    bubbles.current = communities.map((c) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'ba-bubble is-hidden'
      const label = `${c.count} ${c.count === 1 ? 'household' : 'households'}`
      el.setAttribute('aria-label', `${c.name}: ${label}`)
      const size = 46 + Math.min(c.count, 12) * 2
      el.innerHTML = `<span class="ba-dot" style="width:${size}px;height:${size}px">${c.count}</span><span class="ba-bubble__label">${esc(c.name)}<small>${label}</small></span>`
      el.addEventListener('click', (e) => {
        e.stopPropagation()
        if (viewRef.current === 'households') { setSelId(null); fit(c.items, 900, 16.5) } else pickRef.current(c)
      })
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([c.lng, c.lat]).addTo(map)
      return { c, el, marker }
    })

    const onMoveEnd = () => syncRef.current()
    map.on('moveend', onMoveEnd)
    map.on('resize', onMoveEnd) // lumabas ulit mula sa hidden: i-sync ang pins
    return () => {
      map.off('moveend', onMoveEnd)
      map.off('resize', onMoveEnd)
      ;[...pins.current, ...bubbles.current].forEach((m) => m.marker.remove())
      pins.current = []
      bubbles.current = []
    }
  }, [ready, households, communities, fit])

  /* ----- walang nag-ooverlap: magkakalapit na pins = isang cluster na may bilang ----- */
  const sync = useCallback(() => {
    const map = mapRef.current
    if (!map || !ready) return
    clusters.current.forEach((m) => m.remove())
    clusters.current = []
    const keys = new Set()
    const mark = (el, key) => { keys.add(key); if (!groupKeys.current.has(key)) el.classList.add('is-new') }

    /* malayo = barangay bubbles (parang Community view). malapit = mga pin ng household */
    const showPins = view === 'households' && map.getZoom() >= PIN_ZOOM
    setPinsOn(showPins)
    bubbles.current.forEach(({ el }) => el.classList.toggle('is-hidden', showPins))

    if (!showPins) {
      const groups = []
      bubbles.current.forEach((b) => {
        const p = map.project([b.c.lng, b.c.lat])
        const near = groups.find((g) => Math.hypot(g.x - p.x, g.y - p.y) < 80)
        if (near) near.list.push(b)
        else groups.push({ x: p.x, y: p.y, list: [b] })
      })
      groups.forEach(({ list }) => {
        list.forEach(({ c, el }) => {
          el.classList.toggle('is-hidden', list.length > 1)
          el.querySelector('.ba-dot').textContent = c.count
          el.querySelector('small').textContent = `${c.count} households`
        })
        if (list.length < 2) return
        const n = list.reduce((s, b) => s + b.c.count, 0)
        const el = document.createElement('button')
        el.type = 'button'
        el.className = 'ba-cluster'
        mark(el, list.map((b) => b.c.id).join('|'))
        el.setAttribute('aria-label', `${list.length} barangays. Zoom in`)
        el.innerHTML = `<span class="ba-dot" style="width:56px;height:56px">${n}</span><span class="ba-bubble__label">${list.length} barangays</span>`
        el.addEventListener('click', (e) => { e.stopPropagation(); fit(list.map((b) => b.c), 700, 14) })
        const lng = list.reduce((s, b) => s + b.c.lng, 0) / list.length
        const lat = list.reduce((s, b) => s + b.c.lat, 0) / list.length
        clusters.current.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([lng, lat]).addTo(map))
      })
    }

    const visible = new Set()
    if (!showPins && view === 'households' && selId) visible.add(selId) // napili habang malayo pa ang zoom: lumalabas agad ang pin niya
    if (showPins) {
      const spread = map.getZoom() >= MAX_CLUSTER_ZOOM
      const cells = new Map()
      const groups = []
      households.forEach((h) => {
        if (spread || h.id === selId) { groups.push({ items: [h] }); return }
        const p = map.project([h.lng, h.lat])
        const k = `${Math.floor(p.x / 44)}:${Math.floor(p.y / 56)}` // isang cell = laki ng isang pin
        const g = cells.get(k)
        if (g) g.items.push(h)
        else { const ng = { items: [h] }; cells.set(k, ng); groups.push(ng) }
      })
      const vw = box.current.clientWidth
      const vh = box.current.clientHeight

      groups.forEach((g) => {
        const n = g.items.length
        if (n === 1) {
          visible.add(g.items[0].id)
          return
        }
        const lng = g.items.reduce((s, h) => s + h.lng, 0) / n
        const lat = g.items.reduce((s, h) => s + h.lat, 0) / n
        const cp = map.project([lng, lat])
        if (cp.x < -60 || cp.x > vw + 60 || cp.y < -60 || cp.y > vh + 60) return // nasa labas ng screen
        const size = Math.round(Math.min(56, 36 + n * 1.5))
        const el = document.createElement('button')
        el.type = 'button'
        el.className = 'ba-cluster'
        mark(el, g.items.map((h) => h.id).join('|'))
        el.setAttribute('aria-label', `${n} households. Zoom in`)
        el.innerHTML = `<span class="ba-dot" style="width:${size}px;height:${size}px">${n}</span>`
        el.addEventListener('click', (e) => { e.stopPropagation(); setSelId(null); fit(g.items, 700, 17) })
        clusters.current.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([lng, lat]).addTo(map))
      })
    }

    groupKeys.current = keys
    const w = box.current.clientWidth
    const hh = box.current.clientHeight
    pins.current.forEach((p) => {
      const { h, el, marker } = p
      let show = visible.has(h.id)
      if (show) {
        const pt = map.project([h.lng, h.lat])
        show = pt.x > -60 && pt.x < w + 60 && pt.y > -20 && pt.y < hh + 120 // viewport culling
      }
      el.classList.toggle('is-on', h.id === selId)
      el.style.zIndex = h.id === selId ? 3 : ''
      if (show && !p.mounted) {
        clearTimeout(p.timer)
        if (el.isConnected) el.classList.remove('is-hidden')
        else {
          el.classList.add('is-hidden')
          marker.addTo(map)
          requestAnimationFrame(() => el.classList.remove('is-hidden')) // para gumana ang pop-in transition
        }
        p.mounted = true
      } else if (!show && p.mounted) {
        el.classList.add('is-hidden')
        p.timer = setTimeout(() => marker.remove(), 260) // tanggalin sa DOM pagkatapos ng fade
        p.mounted = false
      }
    })
  }, [ready, view, selId, households, fit])

  useEffect(() => { syncRef.current = sync; sync() }, [sync])

  useEffect(() => {
    if (!ready || fitKey === null) return
    mapRef.current?.resize()
    setSelId(null)
    fit(view === 'households' ? households : communities, 800, 15)
  }, [ready, fitKey, fit, view, households, communities])

  /* ----- galing sa toggle / search / list ----- */
  useEffect(() => {
    if (!ready) return
    mapRef.current?.resize()
    setSelId(null)
    if (view === 'communities') mapRef.current.fitBounds(households.reduce((b, h) => b.extend([h.lng, h.lat]), new maplibregl.LngLatBounds()), { padding: COMMUNITY_PAD, duration: reduced() ? 0 : 700 })
  }, [ready, view]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready || !focus) return
    mapRef.current?.resize()
    if (focus.kind === 'community') {
      const c = communities.find((x) => x.id === focus.id)
      if (c) { setSelId(null); fit(c.items, 800, 16) }
    } else {
      const h = households.find((x) => x.id === focus.id)
      if (h) select(h)
    }
  }, [ready, focus]) // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const map = mapRef.current
    if (!ready || !sel || !map) return undefined
    const place = () => {
      const el = tip.current
      if (!el || !box.current) return
      const point = map.project([sel.lng, sel.lat])
      const width = box.current.clientWidth
      const half = el.offsetWidth / 2
      const x = Math.min(Math.max(point.x, half + 8), width - half - 8)
      el.style.setProperty('--x', `${x}px`)
      el.style.setProperty('--y', `${point.y}px`)
      el.style.setProperty('--tail', `${Math.max(-half + 24, Math.min(half - 24, point.x - x))}px`)
    }
    place()
    map.on('move', place)
    return () => map.off('move', place)
  }, [ready, selId, view]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || !selId) return
      e.stopPropagation()
      setSelId(null)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [selId])

  const retry = () => { setProv(0); setAttempt((n) => n + 1) }

  return (
    <section className={`ba-map${sel ? ' has-sel' : ''}`} aria-label="Household map">
      <div className="ba-map__canvas" ref={box} />

      {!ready && !failed && <div className="ba-map__state" role="status"><img className="ba-map__orb" src={orbArt} alt="Loading map" /></div>}
      {failed && (
        <div className="ba-map__state is-error" role="alert">
          <strong>Map couldn’t load</strong>
          <span>Check your connection and try again.</span>
          <button type="button" className="ba-map__retry" onClick={retry}>Retry</button>
        </div>
      )}


      {ready && (
        <div className={`ba-map__ctrls${ctrlsOpen ? '' : ' is-min'}`} role="group" aria-label="Map controls">
          <div className="ba-map__stack" id="ba-map-ctrls">
            <div className="ba-map__stack-inner">
              <button type="button" aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn({ duration: reduced() ? 0 : 250 })}>
                <MagnifierZoomInIcon size={20} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut({ duration: reduced() ? 0 : 250 })}><Svg d="M5 12h14" /></button>
              <button type="button" aria-label="Show all" onClick={() => { setSelId(null); fit(view === 'households' ? households : communities, 800, 15) }}>
                <Svg d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4" />
              </button>
            </div>
          </div>
          <button type="button" className="ba-map__toggle" aria-expanded={ctrlsOpen} aria-controls="ba-map-ctrls"
            aria-label={ctrlsOpen ? 'Hide map controls' : 'Show map controls'} onClick={() => setCtrlsOpen((open) => !open)}>
            <span className="ba-map__ti ba-map__ti--zoom"><MagnifierZoomInIcon size={20} aria-hidden="true" /></span>
            <span className="ba-map__ti ba-map__ti--hide"><Svg d="m6 9 6 6 6-6" /></span>
          </button>
        </div>
      )}

      {ready && view === 'households' && pinsOn && (
        <div className={`ba-map__legend${legendOpen ? '' : ' is-min'}`}>
          <button type="button" className="ba-map__legend-btn" aria-expanded={legendOpen}
            aria-label={`Legend: Active, Inactive. ${legendOpen ? 'Collapse' : 'Expand'}`} onClick={() => setLegendOpen((o) => !o)}>
            <span><i className="is-active" /><b>Active</b></span>
            <span><i className="is-off" /><b>Inactive</b></span>
          </button>
        </div>
      )}

      {sel && (
        <div className="ba-tip" ref={tip} key={sel.id}>
          <ul className="pl-list ba-tip__list">
            <Row h={sel} index={0} compact={false} onOpen={onOpen} />
          </ul>
        </div>
      )}
    </section>
  )
}