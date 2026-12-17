import gsap from 'gsap'

/* =====================================================================
   Cinematic intro para sa BusinessAnalyticsMap
   Scene 0  clouds na tumatakip sa buong mapa
   Scene 1  bumubukas ang clouds -> buong Pilipinas
   Scene 2  sunod-sunod na lumilitaw ang mga bilog ng barangay sa buong bansa
   Scene 3  rekta ang lipad papuntang Maco (Mindanao), bumabagsak ang mga pin (sa lupa lang)
   Scene 4  mga household card, isa-isa, may Household ID
   Scene 5  umaatras ang camera at nakatutok sa buong barangay (flat, usable)
   ===================================================================== */

/* Buong Pilipinas, at mga sample na barangay (lahat nasa loob ng isla, hindi sa dagat) */
const PH_BOUNDS = [[116.9, 4.9], [126.7, 19.3]]
/* Mga lugar ng kliyente. [lng, lat, households (sample), pangalan, sub, { offset: px (para hindi magpatong), davao }] */
/* kahon ng region [kanluran, timog, silangan, hilaga]: hindi lalabas ang bilog sa kahon niya */
const LUZON = [119.8, 12.0, 124.4, 18.6]
const VISAYAS = [121.8, 9.2, 126.0, 12.5]
const MINDANAO = [121.0, 5.6, 126.6, 9.2]
const NATIONAL = [
  [121.024, 14.554, 6, 'Makati City', 'Metro Manila', { box: LUZON }],
  [121.050, 14.520, 9, 'Taguig City', 'Metro Manila', { box: LUZON }],
  [121.300, 16.900, 4, 'Angeles City', 'Pampanga', { box: LUZON }],
  [120.937, 14.430, 6, 'Imus', 'Cavite', { box: LUZON }],
  [123.195, 13.622, 5, 'Naga City', 'Camarines Sur', { box: LUZON }],
  [123.885, 10.317, 5, 'Cebu City', 'Cebu', { box: VISAYAS }],
  [122.079, 6.910, 3, 'Zamboanga City', 'Zamboanga del Sur', { box: MINDANAO }],
  [125.600, 7.700, 20, 'Davao de Oro', 'Davao Region', { box: MINDANAO, davao: true }],
  [126.300, 7.000, 5, 'Davao Oriental', 'Davao Region', { box: MINDANAO }],
]
const houseSvg = (path) => `<svg viewBox="0 0 640 640" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`

/* lumalabas paglapit sa Mindanao: hiwalay-hiwalay na ang mga lugar sa Davao */
const DAVAO = [
  [125.967, 7.608, 4, 'Nabunturan', 'Davao de Oro'],
  [126.560, 7.574, 4, 'Baganga', 'Davao Oriental'],
  [125.858, 7.362, 7, 'Maco', 'Davao de Oro'],
]

/* paglabas ng pin: maliit -> buo, malambot ang hinto (walang talbog) */
function showPin(body, delay) {
  return gsap.fromTo(body,
    { opacity: 0, y: -16, scale: 0.3 },
    { opacity: 1, y: 0, scale: 1, duration: 0.7, delay, ease: 'expo.out', clearProps: 'transform,opacity' })
}

/* ----- walang pin sa tubig: basahin ang water at road layers ng basemap ----- */
const meters = (a, b) => Math.hypot((a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180), (a.lat - b.lat) * 111320)

function isLand(map, p) {
  const pt = map.project([p.lng, p.lat])
  const { clientWidth: w, clientHeight: h } = map.getContainer()
  if (pt.x < 0 || pt.y < 0 || pt.x > w || pt.y > h) return false // hindi ma-verify kapag labas ng screen
  return !map.queryRenderedFeatures([pt.x, pt.y]).some((f) => f.sourceLayer === 'water')
}
function landSpot(map, lng, lat, taken, box) {
  const { clientWidth: w, clientHeight: h } = map.getContainer()
  const p = map.project([lng, lat])
  const wet = new Map()
  const dry = (x, y, strict) => {
    const k = `${strict}:${Math.round(x / 4)}:${Math.round(y / 4)}`
    if (!wet.has(k)) {
      const offs = strict ? [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]] : [[0, 0]]
      wet.set(k, offs.every(([dx, dy]) => !map.queryRenderedFeatures([x + dx, y + dy]).some((f) => f.sourceLayer === 'water')))
    }
    return wet.get(k)
  }
  const area = (m) => {
    let x0 = 44, x1 = w - 44, y0 = 50, y1 = h - 80
    if (box && m !== null) {
      const sw = map.project([box[0] - m, box[1] - m])
      const ne = map.project([box[2] + m, box[3] + m])
      x0 = Math.max(x0, sw.x); x1 = Math.min(x1, ne.x)
      y0 = Math.max(y0, ne.y); y1 = Math.min(y1, sw.y)
    }
    return (x, y) => x > x0 && x < x1 && y > y0 && y < y1
  }
  const pts = []
  for (let k = 0; k < 3500; k++) {
    const a = k * 2.39996
    const r = 6 * Math.sqrt(k)
    pts.push({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r })
  }
  const clear = (c, dx, dy) => taken.every((q) => Math.abs(q.x - c.x) >= dx || Math.abs(q.y - c.y) >= dy)

  let best = null
  /* walang patong ang pinakamataas na priority. lupa at region ang lumuluwag, hindi ang pagitan */
  search: for (const m of [0, 1, 2.5, null]) {
    const inside = area(m)
    for (const strict of [true, false]) {
      for (const [dx, dy] of [[100, 86], [92, 78]]) {
        best = pts.find((c) => inside(c.x, c.y) && clear(c, dx, dy) && dry(c.x, c.y, strict))
        if (best) break search
      }
    }
  }
  /* huling saklolo: kahit tubig, pero hindi nagpapatong */
  best = best || pts.find((c) => c.x > 44 && c.x < w - 44 && c.y > 50 && c.y < h - 80 && clear(c, 92, 78)) || p
  taken.push(best)
  const ll = map.unproject([best.x, best.y])
  return [ll.lng, ll.lat]
}

/* idinidikit ang bawat household sa pinakamalapit na kalsada (kung saan talaga may bahay) */
function placeOnLand(map, items, center, pins) {
  const roads = []
  map.queryRenderedFeatures().forEach((f) => {
    if (f.sourceLayer !== 'transportation' || f.properties.brunnel || f.properties.class === 'ferry') return
    const g = f.geometry
    const lines = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : []
    lines.forEach((line) => line.forEach(([lng, lat]) => roads.push({ lng, lat })))
  })
  const taken = []
  const free = (p) => taken.every((q) => meters(p, q) >= 85) && isLand(map, p)
  items.forEach((h) => {
    const near = roads.filter((r) => meters(h, r) < 150).sort((a, b) => meters(h, a) - meters(h, b))
    let spot = near.find(free) || (free(h) ? h : null)
    for (let k = 1; !spot && k < 80; k++) { // paikot palabas mula sa gitna ng barangay
      const a = k * 2.39996
      const m = 45 * Math.sqrt(k)
      const p = {
        lng: center.lng + (Math.cos(a) * m) / (111320 * Math.cos((center.lat * Math.PI) / 180)),
        lat: center.lat + (Math.sin(a) * m) / 111320,
      }
      if (free(p)) spot = p
    }
    const { lng, lat } = spot || center
    h.lng = lng
    h.lat = lat
    taken.push({ lng, lat })
    pins.find((x) => x.h.id === h.id)?.marker.setLngLat([lng, lat])
  })
}

const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/* Procedural na ulap: fractal noise para mapulupot ang gilid, may liwanag sa taas at anino sa ilalim */
function cloudSprite(seed) {
  const r = rng(seed)
  const w = 384, h = 224
  const grid = Array.from({ length: 64 * 64 }, r)
  const at = (x, y) => grid[(y & 63) * 64 + (x & 63)]
  const smooth = (t) => t * t * (3 - 2 * t)
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi)
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * u
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * u
    return a + (b - a) * v
  }
  const fbm = (x, y) => {
    let sum = 0, amp = 0.5
    for (let o = 0; o < 5; o++) { sum += noise(x, y) * amp; x = x * 2.03 + 11; y = y * 2.03 + 7; amp *= 0.5 }
    return sum
  }
  const density = (x, y) => {
    const dx = (x - w / 2) / (w / 2), dy = (y - h / 2) / (h / 2)
    const edge = Math.max(0, 1 - (dx * dx + dy * dy))
    const d = edge * 1.25 + (fbm(x / 46, y / 46) - 0.5) * 2.3 * Math.min(1, edge * 3) - 0.22
    return smooth(Math.min(1, Math.max(0, d * 1.7)))
  }
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')
  const img = g.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = density(x, y)
      if (!d) continue
      const shade = Math.min(1, Math.max(0, (density(x, y - 18) - d * 0.35) * 0.9 + (y / h - 0.45) * 0.7)) // makapal sa itaas = madilim
      const i = (y * w + x) * 4
      img.data[i] = 255 - shade * 80
      img.data[i + 1] = 255 - shade * 60
      img.data[i + 2] = 255 - shade * 38
      img.data[i + 3] = d * 250
    }
  }
  g.putImageData(img, 0, 0)
  return c.toDataURL('image/png')
}

function buildClouds(host) {
  const W = host.clientWidth || 390
  const H = host.clientHeight || 800
  const sprites = [11, 23, 37].map(cloudSprite)
  const r = rng(7)

  const sky = document.createElement('div')
  sky.className = 'ba-clouds__sky'
  host.appendChild(sky)

  const layers = [
    { n: 5, depth: 0, w: 1.05, op: 0.85 },
    { n: 5, depth: 0.5, w: 1.3, op: 0.95 },
    { n: 4, depth: 1, w: 1.65, op: 1 },
  ]
  const els = []
  layers.forEach((L, li) => {
    for (let i = 0; i < L.n; i++) {
      const img = document.createElement('img')
      img.className = 'ba-cloud'
      img.alt = ''
      img.draggable = false
      img.src = sprites[(i + li) % 3]
      img.dataset.depth = L.depth
      img.dataset.op = L.op
      const x = ((i + 0.5) / L.n) * W + (r() - 0.5) * W * 0.25
      const y = (((i * 0.618 + li * 0.31) % 1) * 1.05 - 0.02) * H
      img.style.cssText = `width:${Math.round(W * L.w)}px;left:${x}px;top:${y}px`
      host.appendChild(img)
      els.push({ el: img, x, y, depth: L.depth })
    }
  })
  gsap.set(els.map((e) => e.el), { xPercent: -50, yPercent: -50, opacity: 0 })

  /* pumapasok ang mga ulap, dahan-dahang lumulutang habang naghihintay */
  gsap.to(els.map((e) => e.el), { opacity: (i, el) => +el.dataset.op, duration: 0.8, stagger: 0.03, ease: 'power1.out' })
  const idle = els.map(({ el }, i) => gsap.to(el, {
    x: `+=${(i % 2 ? 1 : -1) * (18 + r() * 34)}`, y: `+=${(r() - 0.5) * 16}`,
    duration: 4.5 + r() * 3, repeat: -1, yoyo: true, ease: 'sine.inOut',
  }))

  let tl
  return {
    /* bumubukas: lumalayo palabas, mas mabilis ang malapit (parallax), tapos nawawala */
    open() {
      idle.forEach((t) => t.kill())
      const cx = W / 2, cy = H / 2
      const maxD = Math.hypot(cx, cy)
      tl = gsap.timeline()
      els.forEach(({ el, x, y, depth }) => {
        let dx = x - cx, dy = y - cy
        const len = Math.hypot(dx, dy) || 1
        dx /= len; dy /= len
        if (Math.abs(dx) < 0.3) dx = dx < 0 ? -0.3 : 0.3
        const start = (len / maxD) * 0.25 // mula sa gitna palabas
        const dur = 2 - depth * 0.45
        tl.to(el, { x: `+=${dx * W * (0.8 + depth * 0.75)}`, y: `+=${dy * H * 0.32}`, scale: 1.35 + depth * 0.7, duration: dur, ease: 'power2.inOut' }, start)
        tl.to(el, { opacity: 0, duration: 0.9, ease: 'power1.in' }, start + dur * 0.4)
      }, 0)
      tl.to(sky, { opacity: 0, duration: 1.1, ease: 'power1.inOut' }, 0.35)
      return new Promise((res) => tl.eventCallback('onComplete', res))
    },
    destroy() {
      idle.forEach((t) => t.kill())
      tl?.kill()
      gsap.killTweensOf([sky, ...els.map((e) => e.el)])
      host.replaceChildren()
    },
  }
}

/**
 * ctx: {
 *   map, LngLatBounds, root, host, communities, padding,
 *   getPins, sync, select, clear
 * }
 * returns { done: Promise, abort() }
 *   abort() = tahimik na pagtigil (unmount / map recreate)
 */
export function playMapIntro(ctx) {
  const { map, LngLatBounds, Marker, root, host, communities, padding, homePath } = ctx
  const HOUSE = houseSvg(homePath)
  const national = []
  let spots = []
  let dead = false
  let finish
  const done = new Promise((res) => { finish = res })
  const timers = []
  const tweens = []

  const wait = (s) => new Promise((res) => timers.push(gsap.delayedCall(s, res)))
  const fly = (o) => new Promise((res) => { map.once('moveend', () => res()); map.flyTo({ essential: true, ...o }) })
  const fit = (bounds, o) => new Promise((res) => { map.once('moveend', () => res()); map.fitBounds(bounds, { essential: true, padding, ...o }) })
  /* hintayin munang mag-render ang tiles (o max ms) bago magpakita ng bubbles/pins */
  const settle = (ms = 1200) => new Promise((res) => {
    let d = false
    const f = () => { if (!d) { d = true; res() } }
    map.once('idle', f)
    timers.push(gsap.delayedCall(ms / 1000, f))
  })
  /* lakad: nakahiga ang camera, nakaharap sa pupuntahan, may bahagyang yugyog ng hakbang */
  const walk = (h, eye, dur) => new Promise((res) => {
    const from = map.getCenter()
    const bearing = map.getBearing()
    const pitch = map.getPitch()
    const zoom = map.getZoom()
    const top = map.getPadding().top
    const dx = (h.lng - from.lng) * Math.cos((h.lat * Math.PI) / 180)
    const heading = (Math.atan2(dx, h.lat - from.lat) * 180) / Math.PI
    const turn = ((((heading - bearing) % 360) + 540) % 360) - 180
    const k = { t: 0 }
    tweens.push(gsap.to(k, {
      t: 1, duration: dur, ease: 'sine.inOut', onComplete: res,
      onUpdate: () => {
        const look = Math.min(1, k.t * 1.8) // lumilingon muna bago makarating
        const step = Math.sin(k.t * Math.PI * 6) * Math.sin(k.t * Math.PI)
        map.jumpTo({
          center: [from.lng + (h.lng - from.lng) * k.t, from.lat + (h.lat - from.lat) * k.t],
          bearing: bearing + turn * look * look * (3 - 2 * look),
          pitch: pitch + (60 - pitch) * look,
          zoom: zoom + (17.4 - zoom) * k.t,
          padding: { top: top + (eye - top) * look + step * 4, bottom: 0, left: 0, right: 0 },
        })
      },
    }))
  })
  const boundsOf = (list) => list.reduce((b, p) => b.extend([p.lng, p.lat]), new LngLatBounds())

  const clouds = buildClouds(host)

  const cleanup = () => {
    timers.forEach((t) => t.kill())
    tweens.forEach((t) => t.kill())
    clouds.destroy()
    map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 })
    national.forEach((m) => m.remove())
    ctx.getPins().forEach((p) => {
      const body = p.el.querySelector('.ba-pin__body')
      gsap.killTweensOf(body)
      gsap.set(body, { clearProps: 'transform,opacity,transition' })
    })
    root.removeAttribute('data-intro')
    root.querySelectorAll('.ba-cluster, .ba-bubble').forEach((el) => {
      gsap.set(el.querySelectorAll('.ba-dot, .ba-bubble__label'), { clearProps: 'all' })
    })
  }

  const run = async () => {
    /* Maco lang ang entablado (kung may match sa city/name), kung wala, lahat */
    const re = ctx.place ? new RegExp(ctx.place, 'i') : null
    const local = re ? communities.filter((c) => re.test(`${c.city || ''} ${c.name || ''}`)) : []
    const stage = local.length ? local : communities

    /* ---- Scene 0: nakatakip ang clouds, naka-frame na ang buong Pilipinas ---- */
    const ph = map.cameraForBounds(PH_BOUNDS, { padding: { top: 60, bottom: 20, left: 0, right: 0 } })
    if (ph) map.jumpTo({ ...ph, pitch: 0, bearing: 0 })
    await wait(0.7); if (dead) return

    /* ---- Scene 1: bumubukas ang clouds, buong mapa ng PH ---- */
    await settle(); if (dead) return
    await clouds.open(); if (dead) return

    /* ---- Scene 2: mga bilog ng barangay sa buong bansa ---- */
    const place = ([lng, lat, , name, sub, o = {}], order) => {
      const el = document.createElement('div')
      el.className = 'ba-natl'
      el.setAttribute('aria-hidden', 'true')
      const size = 40 // pare-pareho: wala nang bilang
      el.innerHTML = `<span class="ba-dot" style="width:${size}px;height:${size}px">${HOUSE}</span><span class="ba-bubble__label">${name}<small>${sub}</small></span>`
      national.push(new Marker({ element: el, anchor: 'center' }).setLngLat(landSpot(map, lng, lat, spots, o.box)).addTo(map))
      const [dot, label] = el.children
      gsap.set(label, { xPercent: -50, x: 0 })
      /* morph: tuldok -> bilog -> pill */
      tweens.push(gsap.fromTo(dot, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'expo.out', delay: order * 0.1 }))
      tweens.push(gsap.fromTo(label, { opacity: 0, scaleX: 0.2, scaleY: 0.5, y: -12 }, { opacity: 1, scaleX: 1, scaleY: 1, y: 0, duration: 0.65, ease: 'expo.out', delay: 0.18 + order * 0.1 }))
      return { el, o }
    }
    const hide = (els) => tweens.push(gsap.to(els.flatMap((e) => [...e.children]), { scale: 0, opacity: 0, duration: 0.45, ease: 'power3.in', stagger: 0.015 }))

    spots = []
    const country = NATIONAL.map(place)
    await wait(2.8); if (dead) return

    /* ---- Scene 3: lipad sa Davao; ang iisang bilog ay naghihiwalay sa mga lugar ---- */
    hide(country.map((c) => c.el))
    const davao = DAVAO.reduce((b, p) => b.extend([p[0], p[1]]), new LngLatBounds())
    await fit(davao, { padding: { top: 190, bottom: 190, left: 70, right: 70 }, pitch: 20, bearing: -8, duration: 2600, easing: inOut })
    if (dead) return
    spots = []
    const region = DAVAO.map(place)
    await wait(2.2); if (dead) return
    hide(region.map((c) => c.el))
    await wait(0.45); if (dead) return

    /* ---- Scene 4: baba sa Maco, lalabas ang mga pin ---- */
    const t = [...stage].sort((a, b) => b.count - a.count)[0]
    await fly({ center: [t.lng, t.lat], zoom: 16.4, pitch: 45, bearing: -14, duration: 3200, curve: 1.3, easing: inOut })
    if (dead) return
    national.forEach((m) => m.remove())
    await settle(2500); if (dead) return
    placeOnLand(map, t.items, t, ctx.getPins())
    ctx.sync()
    const bodies = [...t.items]
      .sort((a, b) => meters(a, t) - meters(b, t))
      .map((h) => ctx.getPins().find((x) => x.h.id === h.id).el.querySelector('.ba-pin__body'))
    bodies.forEach((body) => gsap.set(body, { opacity: 0, animation: 'none', transition: 'none' }))
    root.removeAttribute('data-intro')
    bodies.forEach((body, i) => tweens.push(showPin(body, i * 0.14)))
    await wait(1.8); if (dead) return

    /* ---- Scene 5: "naglalakad" ang camera, isa-isang card sa bawat bahay na nadadaanan ---- */
    const left = [...t.items]
    const route = []
    let here = map.getCenter()
    while (route.length < 5 && left.length) { // pinakamalapit na susunod na bahay
      left.sort((a, b) => meters(a, here) - meters(b, here))
      here = left.shift()
      route.push(here)
    }
    const eye = root.clientHeight * 0.36 // itaas na padding: nasa ibabang gitna ang bahay, may puwang ang card
    for (let i = 0; i < route.length; i++) {
      const h = route[i]
      await walk(h, eye, i === 0 ? 2 : 1.8); if (dead) return
      ctx.show(h)
      await wait(1.7); if (dead) return
      ctx.clear()
      await wait(0.25); if (dead) return
    }

    /* ---- Scene 6: tayo ulit ang camera, kita ang buong barangay ---- */
    await fit(boundsOf(t.items), { maxZoom: 16.5, pitch: 0, bearing: 0, duration: 2000, easing: inOut })
    if (dead) return
    ctx.sync()
  }

  run().then(() => { if (!dead) { dead = true; cleanup(); finish() } }).catch((e) => { console.warn('[intro]', e); if (!dead) { dead = true; cleanup(); finish() } })

  return {
    done,
    abort() { dead = true; cleanup() },
  }
}