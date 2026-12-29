import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// 3D na speech bubble para sa empty state. Lazy-loaded, kaya hindi bumibigat ang Home.
export default function EmptyBubble() {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return undefined // walang WebGL: text lang ang makikita
    }
    const size = 120
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(size, size)
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    camera.position.z = 8

    const s = new THREE.Shape()
    s.moveTo(-1.1, 1.1)
    s.lineTo(1.1, 1.1)
    s.quadraticCurveTo(1.6, 1.1, 1.6, 0.6)
    s.lineTo(1.6, -0.4)
    s.quadraticCurveTo(1.6, -0.9, 1.1, -0.9)
    s.lineTo(-0.3, -0.9)
    s.lineTo(-1.1, -1.5)
    s.lineTo(-0.9, -0.9)
    s.lineTo(-1.1, -0.9)
    s.quadraticCurveTo(-1.6, -0.9, -1.6, -0.4)
    s.lineTo(-1.6, 0.6)
    s.quadraticCurveTo(-1.6, 1.1, -1.1, 1.1)

    const body = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelThickness: 0.18, bevelSize: 0.14, bevelSegments: 6, curveSegments: 24 })
    body.center()
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xcffafe, roughness: 0.35 })
    const dot = new THREE.SphereGeometry(0.17, 24, 24)
    const dotMat = new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.3 })

    const group = new THREE.Group()
    group.add(new THREE.Mesh(body, bodyMat))
    const dots = [-0.65, 0, 0.65].map((x) => {
      const m = new THREE.Mesh(dot, dotMat)
      m.position.set(x, 0.15, 0.42)
      group.add(m)
      return m
    })
    scene.add(group)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 2.2))
    const sun = new THREE.DirectionalLight(0xffffff, 1.4)
    sun.position.set(2, 3, 4)
    scene.add(sun)

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = (ms) => {
      const t = ms / 1000
      group.rotation.y = still ? -0.35 : Math.sin(t * 0.9) * 0.45
      group.rotation.x = 0.1
      group.position.y = still ? 0 : Math.sin(t * 1.6) * 0.09
      dots.forEach((d, i) => { d.position.y = 0.15 + (still ? 0 : Math.max(0, Math.sin(t * 3 - i * 0.6)) * 0.14) })
      renderer.render(scene, camera)
    }
    if (still) draw(0)
    else renderer.setAnimationLoop(draw)

    return () => {
      renderer.setAnimationLoop(null)
      ;[body, bodyMat, dot, dotMat].forEach((x) => x.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={host} className="vh-3d" aria-hidden="true" />
}