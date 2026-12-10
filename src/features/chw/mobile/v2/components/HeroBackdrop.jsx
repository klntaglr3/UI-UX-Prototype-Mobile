import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import vectorRaw from '@/features/chw/mobile/v2/assets/Vector.svg?raw'
import dnaRaw from '@/features/chw/mobile/v2/assets/8.svg?raw'
import './HeroBackdrop.css'

const parse = (raw) => new DOMParser().parseFromString(raw, 'image/svg+xml')
const split = (d) => d.split(/(?<=Z)(?=M)/)

// Kaliwa: Vector
const RINGS = split(parse(vectorRaw).querySelector('path').getAttribute('d'))

// Kanan: DNA helix
const [swoosh, ...DOTS] = [...parse(dnaRaw).querySelectorAll('g[style*="hard-light"] > path')]
  .map((p) => p.getAttribute('d'))
const [CURVE_BOTTOM, CURVE_TOP] = split(swoosh)

export default function HeroBackdrop() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root)
      const rings = q('.hb-ringpart').reverse() // gitna palabas
      const dots = q('.hb-dot').reverse() // baba pataas

      // Intro
      gsap.timeline()
        .from(rings, {
          opacity: 0, scale: 0.7, rotation: (i) => (i % 2 ? 70 : -70), svgOrigin: '358 285',
          duration: 1.2, ease: 'power3.out', stagger: 0.14,
        }, 0)
        .from(q('.hb-curve'), { opacity: 0, x: (i) => (i ? 90 : -90), duration: 1.1, ease: 'power3.out', stagger: 0.1 }, 0.1)
        .from(dots, { opacity: 0, duration: 0.4, stagger: 0.06 }, 0.3)

      // Banayad na liwanag, paulit-ulit
      const glow = (targets, each) =>
        gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 2 })
          .to(targets, { keyframes: { opacity: [1, 0.4, 1] }, duration: 1.2, ease: 'none', stagger: each })

      glow(rings, 0.18)
      glow(dots, 0.1)
    })

    return () => mm.revert()
  }, [])

  return (
    <div className="pd-hero__bg" ref={root} aria-hidden="true">
      <svg width="0" height="0">
        <defs>
          <linearGradient id="hb-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#06B6D4" />
            <stop offset="1" stopColor="#0E7490" />
          </linearGradient>
        </defs>
      </svg>

      <svg className="hb-vector" viewBox="0 0 718 571" fill="url(#hb-fill)">
        {RINGS.map((d, i) => <path key={i} className="hb-ringpart" d={d} />)}
      </svg>

      <svg className="hb-dna" viewBox="0 0 1059 1285" fill="url(#hb-fill)">
        <path className="hb-curve" d={CURVE_TOP} />
        <path className="hb-curve" d={CURVE_BOTTOM} />
        {DOTS.map((d) => <path key={d} className="hb-dot" d={d} />)}
      </svg>
    </div>
  )
}