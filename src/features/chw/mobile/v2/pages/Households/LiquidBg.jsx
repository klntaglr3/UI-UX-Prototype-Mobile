import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// white -> light -> mid -> deep
const CYAN = ['#FFFFFF', '#E3FAFD', '#BCF0F7', '#93E3F0'] 
const GRAY = ['#FFFFFF', '#F3F4F6', '#E5E7EB', '#CBD5E1']
// raw sRGB, para eksakto ang kulay sa design tokens
const rgb = (hex) => new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255))

const vertexShader = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`
const fragmentShader = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime, uAspect;
  uniform vec3 c0, c1, c2, c3;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  // patong-patong na noise: ito ang malambot na hugis ng ulap
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = mat2(1.6, 1.2, -1.2, 1.6) * p;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vec2(vUv.x * uAspect, vUv.y) * 1.3;
    float t = uTime * 0.12;

    vec2 q = vec2(fbm(p + vec2(t, t * 0.5)), fbm(p + vec2(5.2, 1.3) - t * 0.8));
    vec2 r = vec2(fbm(p + 1.5 * q + vec2(1.7, 9.2) + t),
                  fbm(p + 1.5 * q + vec2(8.3, 2.8) - t));

    // diagonal gradient na bahagyang umaalon
    float g = vUv.x * 0.45 + (1.0 - vUv.y) * 0.55 + (q.x - 0.5) * 0.5;
    vec3 col = mix(c0, c2, smoothstep(0.1, 0.65, g));
    col = mix(col, c3, smoothstep(0.55, 1.0, g));

    // malambot na ulap
    col = mix(col, c1, smoothstep(0.35, 0.75, r.x) * 0.5);
    col = mix(col, c0, smoothstep(0.4, 0.8, fbm(p + 1.8 * r)) * 0.8);

    gl_FragColor = vec4(col, 1.0);
  }
`

export default function LiquidBg({ muted }) {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'low-power' })
    } catch {
      return undefined // walang WebGL: CSS gradient ang makikita
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    el.appendChild(renderer.domElement)

    const [c0, c1, c2, c3] = (muted ? GRAY : CYAN).map(rgb)
    const uniforms = {
      uTime: { value: 0 }, uAspect: { value: 1 },
      c0: { value: c0 }, c1: { value: c1 }, c2: { value: c2 }, c3: { value: c3 },
    }
    const scene = new THREE.Scene()
    const camera = new THREE.Camera()
    const geometry = new THREE.PlaneGeometry(2, 2)
    const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader })
    scene.add(new THREE.Mesh(geometry, material))

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = (ms = 0) => {
      uniforms.uTime.value = ms / 1000
      renderer.render(scene, camera)
    }

    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = el
      if (!w || !h) return
      renderer.setSize(w, h, false)
      uniforms.uAspect.value = w / h
      draw(performance.now())
    })
    resize.observe(el)

    // tumitigil kapag na-scroll palabas, tipid sa battery
    const view = new IntersectionObserver(([entry]) => {
      renderer.setAnimationLoop(entry.isIntersecting && !still ? draw : null)
    })
    view.observe(el)

    return () => {
      resize.disconnect()
      view.disconnect()
      renderer.setAnimationLoop(null)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [muted])

  return <span ref={host} className="hh-liquid" aria-hidden="true" />
}