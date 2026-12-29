import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

const fragmentShader = `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}

// few, weak octaves keep the clouds soft and out of focus
float cloud(vec2 p) {
  return 0.68 * noise(p) + 0.24 * noise(p * 1.9 + 4.7) + 0.08 * noise(p * 3.8 + 9.2);
}

void main() {
  float t = uTime;
  vec2 p = vec2(vUv.x * uRes.x / uRes.y, vUv.y) * 1.7;

  // warping the noise with itself gives the liquid movement
  vec2 q = vec2(cloud(p + t * 0.09), cloud(p + vec2(5.2, 1.3) - t * 0.07));
  vec2 r = vec2(cloud(p + 2.4 * q + vec2(1.7, 9.2) + t * 0.11),
                cloud(p + 2.4 * q + vec2(8.3, 2.8) - t * 0.10));
  float f = cloud(p + 2.2 * r);

  vec3 color = vec3(0.975, 0.992, 1.0);
  color = mix(color, vec3(0.81, 0.928, 0.992), smoothstep(0.25, 0.76, q.x));
  color = mix(color, vec3(0.785, 0.965, 0.988), smoothstep(0.35, 0.76, r.y));
  color = mix(color, vec3(0.99, 1.0, 1.0), smoothstep(0.42, 0.80, f) * 0.75);



  // progressive fade: color on the left, pure white before the sign-in side
  // one long fade across the whole page that keeps a hint of color at the far right
  float fade = smoothstep(0.0, 0.9, vUv.x);
  color = mix(color, vec3(0.965, 0.99, 0.998), fade * 0.85);

  color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}`

export default function LoginBackdrop() {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ powerPreference: 'low-power' })
    } catch {
      return undefined // the CSS gradient stays as the fallback
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.Camera()
    const geometry = new THREE.PlaneGeometry(2, 2)
    const uniforms = { uTime: { value: 6 }, uRes: { value: new THREE.Vector2(1, 1) } }
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms })
    scene.add(new THREE.Mesh(geometry, material))

    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = el
      if (!w || !h) return
      renderer.setSize(w, h, false)
      renderer.getDrawingBufferSize(uniforms.uRes.value)
      renderer.render(scene, camera)
    })
    resize.observe(el)

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      renderer.setAnimationLoop((ms) => {
        uniforms.uTime.value = 6 + ms / 1000
        renderer.render(scene, camera)
      })
    }

    return () => {
      resize.disconnect()
      renderer.setAnimationLoop(null)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={host} className="adm-backdrop" aria-hidden="true" />
}