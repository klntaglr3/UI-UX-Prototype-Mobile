import { useEffect, useId, useRef } from 'react'
import { gsap } from 'gsap'

const NS = 'http://www.w3.org/2000/svg'
const BOLT = 'M40 0 L6 46 L28 46 L16 90 L56 34 L33 34 L46 0 Z'
const VERTS = [[40, 0], [6, 46], [28, 46], [16, 90], [56, 34], [33, 34], [46, 0]]
const CENTER = [31, 45]
const SPARKLES = [
  [12, 18, 5], [54, 16, 4], [6, 72, 4], [56, 66, 6.5], [32, 98, 3.5], [-4, 40, 3.5], [66, 40, 3.5],
]
const rand = (a, b) => a + Math.random() * (b - a)
const outward = ([x, y]) => Math.atan2(y - CENTER[1], x - CENTER[0]) + rand(-0.7, 0.7)
const star = (x, y, r) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`

function jagged([sx, sy], angle, len) {
  const steps = 5
  const nx = -Math.sin(angle)
  const ny = Math.cos(angle)
  let d = `M${sx} ${sy}`
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const j = i === steps ? 0 : rand(-5, 5)
    d += ` L${(sx + Math.cos(angle) * len * t + nx * j).toFixed(1)} ${(sy + Math.sin(angle) * len * t + ny * j).toFixed(1)}`
  }
  return d
}

/* Midpoint displacement: parang totoong kidlat, iba-iba bawat strike */
function lightning([x1, y1], [x2, y2], rough = 12, iters = 4) {
  let pts = [[x1, y1], [x2, y2]]
  let off = rough
  for (let i = 0; i < iters; i++) {
    const next = [pts[0]]
    for (let j = 0; j < pts.length - 1; j++) {
      const [ax, ay] = pts[j]
      const [bx, by] = pts[j + 1]
      const dx = bx - ax
      const dy = by - ay
      const len = Math.hypot(dx, dy) || 1
      const o = rand(-off, off)
      next.push([(ax + bx) / 2 + (-dy / len) * o, (ay + by) / 2 + (dx / len) * o], pts[j + 1])
    }
    pts = next
    off *= 0.55
  }
  return pts
}
const toPath = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

export default function VelocityBolt({ firstStrike = 600, calm = false }) {
  const root = useRef(null)
  const uid = useId().replace(/:/g, '')

  useEffect(() => {
    const el = root.current
    if (!el) return undefined
    const q = (s) => el.querySelector(s)
    const qa = (s) => [...el.querySelectorAll(s)]
    const sparksLayer = q('.vb__sparks')
    const arcs = qa('.vb__arc')
    const stars = qa('.vb__star')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const origin = `${CENTER[0]} ${CENTER[1]}`

    let alive = true
    const timers = new Set()
    const later = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn() }, ms)
      timers.add(id)
    }

    const spark = () => {
      const [x, y] = VERTS[Math.floor(Math.random() * VERTS.length)]
      const c = document.createElementNS(NS, 'circle')
      c.setAttribute('r', rand(0.6, 1.5).toFixed(2))
      c.setAttribute('fill', Math.random() > 0.4 ? '#fde68a' : '#ffffff')
      c.setAttribute('cx', x)
      c.setAttribute('cy', y)
      sparksLayer.appendChild(c)
      const a = outward([x, y])
      const dist = rand(12, 38)
      gsap.to(c, {
        x: Math.cos(a) * dist,
        y: Math.sin(a) * dist + rand(4, 12),
        opacity: 0,
        scale: 0,
        duration: rand(0.4, 0.9),
        ease: 'power2.out',
        onComplete: () => c.remove(),
      })
    }

    const zapGlow = q('.vb__zap-glow')
    const zapMain = q('.vb__zap-main')
    const zapCore = q('.vb__zap-core')
    const branches = qa('.vb__zap-branch')
    const zapAll = [zapGlow, zapMain, zapCore, ...branches]
    const streaks = qa('.vb__streak')

    // Gumagawa ng bagong kidlat na dumadaan mula sa itaas papunta sa bolt
    const buildZap = () => {
      const start = [rand(14, 50), -38]
      const end = Math.random() > 0.5 ? [40, 2] : VERTS[Math.floor(Math.random() * VERTS.length)]
      const main = lightning(start, end, rand(9, 15), 4)
      const d = toPath(main)
      zapGlow.setAttribute('d', d)
      zapMain.setAttribute('d', d)
      zapCore.setAttribute('d', d)
      branches.forEach((b) => {
        const from = main[Math.floor(rand(main.length * 0.2, main.length * 0.75))]
        const ang = Math.PI / 2 + rand(-1.1, 1.1)
        const len = rand(14, 26)
        const to = [from[0] + Math.cos(ang) * len, from[1] + Math.sin(ang) * len]
        b.setAttribute('d', toPath(lightning(from, to, 5, 3)))
      })
    }

    const arcFlash = () => {
      arcs.forEach((p) => {
        const [x, y] = VERTS[Math.floor(Math.random() * VERTS.length)]
        p.setAttribute('d', jagged([x, y], outward([x, y]), rand(14, 30)))
      })
      gsap.fromTo(arcs, { opacity: 1 }, { opacity: 0, duration: 0.14, stagger: 0.02, ease: 'power1.in' })
    }

    const strike = () => {
      buildZap()
      const tl = gsap.timeline()

      // 1) Leader stroke: mabilis na bumababa ang kidlat (~70ms)
      tl.set(zapAll, { opacity: 1, strokeDashoffset: 1 })
        .to(zapAll, { strokeDashoffset: 0, duration: 0.07, ease: 'none', stagger: 0.012 })

        // 2) Return stroke: sabog na liwanag pagtama sa bolt
        .to(q('.vb__core'), { opacity: 1, scale: 1.7, duration: 0.04 }, 0.07)
        .to(q('.vb__glow'), { opacity: 1, scale: 1.45, duration: 0.04 }, 0.07)
        .to(q('.vb__rings'), { opacity: 1, duration: 0.04 }, 0.07)
        .to(q('.vb__bolt'), { x: 'random(-1.2, 1.2)', y: 'random(-0.8, 0.8)', duration: 0.03, repeat: 5, yoyo: true, ease: 'none' }, 0.07)

        // 3) Flicker ng kidlat (parang totoong thunder)
        .to(zapAll, { opacity: 0.15, duration: 0.04 }, 0.12)
        .to(zapAll, { opacity: 1, duration: 0.03 })
        .to(zapAll, { opacity: 0.25, duration: 0.05 })
        .to(zapAll, { opacity: 0.9, duration: 0.03 })
        .to(zapAll, { opacity: 0, duration: 0.22, ease: 'power2.out' })

        // 4) Afterglow
        .to(q('.vb__core'), { opacity: 0.35, scale: 1, duration: 0.6, ease: 'power2.out' }, 0.2)
        .to(q('.vb__glow'), { opacity: 0.5, scale: 1, duration: 0.6, ease: 'power2.out' }, 0.2)
        .to(q('.vb__rings'), { opacity: 0.45, duration: 0.6 }, 0.2)
        .set(q('.vb__bolt'), { x: 0, y: 0 })

      // Velocity: speed streaks sa kaliwa
      gsap.fromTo(
        streaks,
        { x: 12, opacity: 0.9, scaleX: 1 },
        { x: -16, opacity: 0, scaleX: 0.4, duration: 0.35, stagger: 0.035, ease: 'power3.out', svgOrigin: '0 0' },
      )

      later(arcFlash, 70)
      later(arcFlash, 150)
      for (let i = 0; i < 14; i++) later(spark, 70 + i * 16)
      stars.forEach((s) => {
        gsap.fromTo(s, { scale: 0, opacity: 1, rotation: 0 }, { scale: rand(1, 1.6), opacity: 0, rotation: 90, duration: 0.7, ease: 'power2.out', delay: 0.07 })
      })
    }

    const ctx = gsap.context(() => {
      gsap.set(q('.vb__glow'), { svgOrigin: origin, opacity: 0.5 })
      gsap.set(q('.vb__core'), { svgOrigin: origin, opacity: 0.35 })
      gsap.set(q('.vb__rings'), { svgOrigin: origin, opacity: 0.45 })
      gsap.set(arcs, { opacity: 0 })
      gsap.set(zapAll, { opacity: 0, strokeDashoffset: 1 })
      gsap.set(streaks, { opacity: 0 })
      stars.forEach((s, i) => {
        const [x, y] = SPARKLES[i]
        gsap.set(s, { svgOrigin: `${x} ${y}`, scale: reduce ? 1 : 0, opacity: reduce ? 0.8 : 0 })
      })

      if (!calm) gsap.from(q('.vb__bolt'), {
        opacity: 0,
        scale: 0.6,
        y: -8,
        svgOrigin: origin,
        duration: 0.5,
        ease: 'back.out(2.2)',
      })

      if (reduce) return

      gsap.to(q('.vb__rings'), { rotation: 360, duration: 9, repeat: -1, ease: 'none', svgOrigin: origin })
      gsap.to(q('.vb__glow'), { opacity: 0.75, duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut' })
      stars.forEach((s, i) => {
        gsap.to(s, {
          scale: rand(0.9, 1.4),
          opacity: 1,
          rotation: 45,
          duration: rand(0.35, 0.6),
          yoyo: true,
          repeat: -1,
          repeatDelay: rand(0.4, 1.6),
          delay: 0.4 + i * 0.25,
          ease: 'sine.inOut',
        })
      })
    }, el)

    if (!reduce && !calm) {
      later(strike, firstStrike)
      const bigLoop = () => {
        if (!alive) return
        strike()
        // 45% chance ng double strike, gaya ng totoong kidlat
        if (Math.random() < 0.45) later(() => alive && strike(), rand(110, 200))
        later(bigLoop, rand(2200, 4200))
      }
      later(bigLoop, 2400)

      const sparkLoop = () => {
        if (!alive) return
        spark()
        later(sparkLoop, rand(200, 480))
      }
      later(sparkLoop, 900)
    }

    return () => {
      alive = false
      timers.forEach(clearTimeout)
      gsap.killTweensOf(sparksLayer.children)
      ctx.revert()
    }
  }, [])

  return (
    <span className="vb" ref={root} aria-hidden="true">
      <svg viewBox="0 0 62 92" overflow="visible">
        <defs>
          <linearGradient id={`${uid}-base`} x1="0.2" y1="0" x2="0.7" y2="1">
            <stop offset="0" stopColor="#fff6c2" />
            <stop offset="0.35" stopColor="#fcd34d" />
            <stop offset="0.7" stopColor="#f59e0b" />
            <stop offset="1" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0" stopColor="#92400e" stopOpacity="0" />
            <stop offset="1" stopColor="#78350f" stopOpacity="0.6" />
          </linearGradient>
          <radialGradient id={`${uid}-core`}>
            <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="0.4" stopColor="#fff7cc" stopOpacity="0.7" />
            <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${uid}-clip`}>
            <path d={BOLT} />
          </clipPath>
          <filter id={`${uid}-blur`} x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id={`${uid}-soft`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.6" />
          </filter>
        </defs>

        {/* speed streaks (velocity) */}
        <g stroke="#fbbf24" strokeWidth="1.2" strokeLinecap="round" fill="none">
          <path className="vb__streak" d="M-6 22 H-30" />
          <path className="vb__streak" d="M-10 46 H-40" />
          <path className="vb__streak" d="M-4 70 H-26" />
        </g>

        {/* outer glow */}
        <path className="vb__glow" d={BOLT} fill="#fbbf24" filter={`url(#${uid}-blur)`} />

        {/* bolt body */}
        <g className="vb__bolt">
          <path d={BOLT} fill={`url(#${uid}-base)`} />
          <g clipPath={`url(#${uid}-clip)`}>
            {/* two-tone facet: darker right/lower half */}
            <path d="M44 -2 L66 -2 L66 94 L14 94 Z" fill={`url(#${uid}-shade)`} />
            {/* specular edges */}
            <path d="M40 1.5 L8 46" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".9" />
            <path d="M31 36 L54 35" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity=".6" />
            <path d="M26 48 L18 84" stroke="#fff7cc" strokeWidth="1" strokeLinecap="round" opacity=".5" />
            {/* inner shadow line along the split */}
            <path d="M46 0 L33 34" stroke="#92400e" strokeWidth="1" opacity=".5" />
          </g>
          <path d={BOLT} fill="none" stroke="#92400e" strokeWidth="0.7" strokeLinejoin="round" />
          <circle className="vb__core" cx={CENTER[0]} cy={CENTER[1]} r="16" fill={`url(#${uid}-core)`} />
        </g>

        {/* orbiting rings */}
        <g className="vb__rings" fill="none" stroke="#fff" strokeWidth="0.6">
          <ellipse cx={CENTER[0]} cy={CENTER[1]} rx="30" ry="8" transform={`rotate(-35 ${CENTER[0]} ${CENTER[1]})`} />
          <ellipse cx={CENTER[0]} cy={CENTER[1]} rx="24" ry="14" transform={`rotate(25 ${CENTER[0]} ${CENTER[1]})`} opacity=".6" />
        </g>

        {/* realistic lightning strike */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path className="vb__zap-glow" pathLength="1" strokeDasharray="1" stroke="#fbbf24" strokeWidth="5" filter={`url(#${uid}-soft)`} opacity=".7" />
          <path className="vb__zap-main" pathLength="1" strokeDasharray="1" stroke="#fde68a" strokeWidth="1.6" />
          <path className="vb__zap-core" pathLength="1" strokeDasharray="1" stroke="#ffffff" strokeWidth="0.7" />
          <path className="vb__zap-branch" pathLength="1" strokeDasharray="1" stroke="#fde68a" strokeWidth="0.9" />
          <path className="vb__zap-branch" pathLength="1" strokeDasharray="1" stroke="#fde68a" strokeWidth="0.9" />
        </g>

        {/* electric arcs */}
        <g filter={`url(#${uid}-soft)`} fill="none" stroke="#fde68a" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
          <path className="vb__arc" />
          <path className="vb__arc" />
          <path className="vb__arc" />
        </g>

        {/* twinkling sparkles */}
        <g fill="#fff">
          {SPARKLES.map(([x, y, r]) => (
            <path key={`${x}-${y}`} className="vb__star" d={star(x, y, r)} />
          ))}
        </g>

        <g className="vb__sparks" />
      </svg>
    </span>
  )
}