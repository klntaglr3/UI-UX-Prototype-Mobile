import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }
const smooth = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
const lerp = (a, b, t) => a + (b - a) * t

const rounded = (w, h, r) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}
const radial = (stops) => {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  stops.forEach(([o, col]) => gr.addColorStop(o, col))
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

const LENS = { x: -0.5, y: 1.8 }           // world position ng main lens
const TARGET = { x: -0.5, y: 1.8 }         // kung saan dapat ang tip ng daliri
const FAR = new THREE.Vector3(0.7, -4.2, 0.3)
const HOVER = 0.55
const HAND_IMG = new URL('../../assets/hand-point.svg', import.meta.url).href
const TIP_UV = { x: 0.41, y: 0.12 } // dulo ng daliri, fraction mula top-left ng cutout
const HAND_H = 4.6                  // taas ng kamay sa scene
const IDX_REST = [0.02, 0.03, 0.03]
const IDX_PRESS = [0.12, 0.18, 0.14]

export default function HandScene({ pressed }) {
  const host = useRef(null)
  const live = useRef(pressed)
  live.current = pressed
  const [off, setOff] = useState(false)

  useEffect(() => {
    if (!webgl()) { setOff(true); return }
    const el = host.current
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40)
    camera.position.set(0, 0.25, 10.5); camera.lookAt(0, 0.25, 0)

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8aa0b8, 1.5))
    const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(-2.5, 3, 5); scene.add(key)
    const rim = new THREE.DirectionalLight(0x67e8f9, 1.1); rim.position.set(3, -1, 2); scene.add(rim)
    /* ---------- Phone (iPhone Pro style, cyan-white glass) ---------- */
    const pmrem = new THREE.PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.environmentIntensity = 0.85

    const gradTex = () => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 512
      const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 256, 512)
      gr.addColorStop(0, '#8EEBF8'); gr.addColorStop(0.45, '#E8FCFF'); gr.addColorStop(1, '#FFFFFF')
      g.fillStyle = gr; g.fillRect(0, 0, 256, 512)
      const hl = g.createRadialGradient(60, 60, 0, 60, 60, 260)
      hl.addColorStop(0, 'rgba(255,255,255,.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = hl; g.fillRect(0, 0, 256, 512)
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
    }
    const fitUV = (geo, w, h) => {
      const p = geo.attributes.position, uv = geo.attributes.uv
      for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h)
      return geo
    }

    const phone = new THREE.Group(); phone.position.y = 0.35; scene.add(phone)

    // Frame (metal)
    const frameGeo = new THREE.ExtrudeGeometry(rounded(1.8, 3.7, 0.32), { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 6, curveSegments: 20 })
    frameGeo.translate(0, 0, -0.06)
    phone.add(new THREE.Mesh(frameGeo, new THREE.MeshStandardMaterial({ color: 0xdfe8ee, roughness: 0.28, metalness: 0.9 })))

    // Back glass (gradient)
    const glass = new THREE.Mesh(
      fitUV(new THREE.ShapeGeometry(rounded(1.74, 3.64, 0.29), 24), 1.74, 3.64),
      new THREE.MeshPhysicalMaterial({ map: gradTex(), roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 })
    )
    glass.position.z = 0.102; phone.add(glass)

    // Camera bump
    const bumpGeo = new THREE.ExtrudeGeometry(rounded(0.98, 0.98, 0.27), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 16 })
    const bump = new THREE.Mesh(bumpGeo, new THREE.MeshPhysicalMaterial({ color: 0xe6fafd, roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1 }))
    bump.position.set(-0.31, 1.24, 0.102); phone.add(bump)

    const silver = new THREE.MeshStandardMaterial({ color: 0xc9d3dc, roughness: 0.22, metalness: 1 })
    const black = new THREE.MeshPhysicalMaterial({ color: 0x05070c, roughness: 0.04, metalness: 0.3, clearcoat: 1 })
    const iris = new THREE.MeshStandardMaterial({ color: 0x182a52, roughness: 0.15, metalness: 0.8 })
    const spec = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false })
    const lens = (x, y, r) => {
      const g = new THREE.Group(); g.position.set(x, y, 0.185)
      const rm = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.04, r + 0.04, 0.05, 40), silver); rm.rotation.x = Math.PI / 2
      const gm = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 40), black); gm.rotation.x = Math.PI / 2; gm.position.z = 0.012
      const im = new THREE.Mesh(new THREE.CircleGeometry(r * 0.55, 32), iris); im.position.z = 0.043
      const sp = new THREE.Mesh(new THREE.CircleGeometry(r * 0.16, 16), spec); sp.position.set(-r * 0.3, r * 0.3, 0.046)
      g.add(rm, gm, im, sp); phone.add(g)
    }
    lens(-0.5, 1.45, 0.18); lens(-0.5, 1.03, 0.18); lens(-0.1, 1.24, 0.18)

    const flashMat = new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffe2a0, emissiveIntensity: 0.4 })
    const flash = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24), flashMat)
    flash.rotation.x = Math.PI / 2; flash.position.set(-0.1, 1.58, 0.19); phone.add(flash)
    const lidar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24), black)
    lidar.rotation.x = Math.PI / 2; lidar.position.set(-0.1, 0.9, 0.19); phone.add(lidar)

    // Side buttons
    const btn = (x, y, h) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.07), silver); b.position.set(x, y, 0); phone.add(b) }
    btn(0.92, 0.5, 0.6); btn(-0.92, 1.1, 0.22); btn(-0.92, 0.65, 0.38); btn(-0.92, 0.15, 0.38)

    // Scan ring, glow, shadow
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.27, 0.295, 64, 1, 0, 4.7), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0, depthWrite: false }))
    ring.position.set(TARGET.x, TARGET.y, 0.26); scene.add(ring)

    const glowTex = radial([[0, 'rgba(255,70,40,.95)'], [0.4, 'rgba(255,60,30,.35)'], [1, 'rgba(255,60,30,0)']])
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))
    glow.position.set(TARGET.x, TARGET.y, 0.25); scene.add(glow)

    const shTex = radial([[0, 'rgba(8,20,40,.5)'], [1, 'rgba(8,20,40,0)']])
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.6), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0, depthWrite: false }))
    shadow.position.z = 0.215; scene.add(shadow)
       /* ---------- Hand (photo cutout) ---------- */
    const hand = new THREE.Group(); scene.add(hand)
    // Shim para gumana pa rin ang loop (glow + press)
    const skin = { emissiveIntensity: 0 }
    const idx = { joints: [0, 1, 2].map(() => ({ rotation: { x: 0 } })), tip: new THREE.Object3D() }
    hand.add(idx.tip)

    const handMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), handMat)
    hand.add(plane)
    new THREE.TextureLoader().load(HAND_IMG, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4
      const h = HAND_H, w = h * (tex.image.width / tex.image.height)
      plane.scale.set(w, h, 1)
      plane.position.set(-(TIP_UV.x - 0.5) * w, -(0.5 - TIP_UV.y) * h, 0)
      handMat.map = tex; handMat.opacity = 1; handMat.needsUpdate = true
    })

    const P = new THREE.Vector3(TARGET.x, TARGET.y, 0.31)
    /* ---------- Loop ---------- */
    const size = () => {
      const w = el.clientWidth || 320, h = el.clientHeight || 290
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
    }
    size()
    const ro = new ResizeObserver(size); ro.observe(el)

    let visible = true, lastT = 0, frames = 0, slow = 0, m = 0
    const t0 = performance.now()
    const frame = (now) => {
      const dt = now - lastT; lastT = now; frames++
      if (frames > 30) { slow = dt > 28 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && dpr > 1) { dpr = 1; renderer.setPixelRatio(1); size(); slow = 0 } }
      const t = (now - t0) / 1000
      m += ((live.current ? 1 : 0) - m) * Math.min(1, dt / 200)

      const c = t % 8.8
      const a = smooth(0, 1.6, c), b = smooth(1.9, 2.9, c), rel = smooth(5.6, 6.4, c), d = smooth(6.6, 8.0, c)
      const appr = lerp(a * (1 - d), 1, m)
      const prs = lerp(Math.max(0, b - rel) * (1 - d), 1, m)

      hand.position.set(
        P.x + (1 - appr) * FAR.x,
        P.y + (1 - appr) * FAR.y + Math.sin(t * 1.7) * 0.012,
        P.z + (1 - prs) * HOVER + (1 - appr) * FAR.z
      )
      hand.rotation.z = Math.sin(t * 0.9) * 0.012
      idx.joints.forEach((j, i) => { j.rotation.x = IDX_REST[i] - IDX_PRESS[i] * prs + (1 - appr) * 0.2 })

      const pulse = 0.5 + 0.5 * Math.sin(t * 7.75) // ~74 bpm, visual lang
      skin.emissiveIntensity = m * (0.08 + 0.12 * pulse)
      flashMat.emissiveIntensity = 0.4 + m * 2.2
      glow.material.opacity = m * (0.5 + 0.4 * pulse)
      ring.material.opacity = m * 0.9; ring.rotation.z = -t * 1.6

      const near = appr * prs
      shadow.position.set(TARGET.x + (hand.position.x - P.x) + 0.14, TARGET.y + (hand.position.y - P.y) - 0.95, 0.215)
      shadow.material.opacity = Math.min(1, 0.25 + near) * appr

      renderer.render(scene, camera)
    }
    const run = () => renderer.setAnimationLoop(visible && !document.hidden ? frame : null)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() }); io.observe(el)
    document.addEventListener('visibilitychange', run)
    run()

    return () => {
      renderer.setAnimationLoop(null); io.disconnect(); ro.disconnect()
      document.removeEventListener('visibilitychange', run)
      scene.traverse((o) => { o.geometry?.dispose(); const mt = o.material; if (mt) { mt.map?.dispose(); mt.dispose() } })
      pmrem.dispose(); env.dispose()
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [])

  return <div className="vi-hand" ref={host}>{off && <p className="vi-nogl">3D preview is not available on this device.</p>}</div>
}