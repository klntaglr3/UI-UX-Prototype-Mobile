import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { usePpg } from './ppg'
import './vitals.css'

const HandScene = lazy(() => import('./HandScene'))

const TIPS = ['Do not remove or lift the finger', 'Do not move the phone', 'Avoid applying pressure and stay relaxed']
const STEPS = ['Detecting finger', 'Calibrating light & signal', 'Reading pulse', 'Analyzing results']
const stepAt = (state, p) => (state === 'scanning' ? (p < 15 ? 1 : p < 85 ? 2 : 3) : 0)

/* Live waveform: nagkakalat muna habang calibrating, tapos luminis */
function Wave({ state, progress }) {
  const ref = useRef(null)
  const live = useRef({ state, progress })
  live.current = { state, progress }
  useEffect(() => {
    const c = ref.current, ctx = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2), W = 320, H = 72
    c.width = W * dpr; c.height = H * dpr; ctx.scale(dpr, dpr)
    const buf = new Float32Array(200)
    let raf
    const draw = (now) => {
      const t = now / 1000, { state: s, progress: p } = live.current
      let v = (Math.random() - 0.5) * 0.04
      if (s === 'scanning') {
        const k = Math.min(1, p / 15), ph = (t * 1.23) % 1
        const beat = Math.exp(-((ph - 0.2) ** 2) / 0.0005) - 0.16 * Math.exp(-((ph - 0.25) ** 2) / 0.0007) + 0.3 * Math.exp(-((ph - 0.5) ** 2) / 0.012)
        v = beat * (0.35 + 0.65 * k) + (Math.random() - 0.5) * (0.5 * (1 - k) + 0.03)
      }
      buf.copyWithin(0, 1); buf[buf.length - 1] = v
      ctx.clearRect(0, 0, W, H)
      ctx.strokeStyle = 'rgba(14,116,144,.08)'; ctx.lineWidth = 1
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, (H / 4) * i); ctx.lineTo(W, (H / 4) * i); ctx.stroke() }
      const g = ctx.createLinearGradient(0, 0, W, 0)
      g.addColorStop(0, 'rgba(8,145,178,0)'); g.addColorStop(0.35, 'rgba(8,145,178,.9)'); g.addColorStop(1, '#0E7490')
      ctx.strokeStyle = g; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round'
      ctx.shadowColor = 'rgba(34,211,238,.55)'; ctx.shadowBlur = 6
      ctx.beginPath()
      buf.forEach((val, i) => { const x = (i / (buf.length - 1)) * W, y = H * 0.78 - val * H * 0.62; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) })
      ctx.stroke(); ctx.shadowBlur = 0
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} className="vi-wave" aria-hidden="true" />
}

function CountUp({ to }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    let raf; const t0 = performance.now()
    const tick = (now) => {
      const x = Math.min(1, (now - t0) / 800)
      setN(Math.round(to * (1 - (1 - x) ** 3)))
      if (x < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{n}</>
}

export default function VitalsIntake({ onDone }) {
  const ppg = usePpg()
  const { state, progress, result } = ppg
  const busy = state === 'requesting' || state === 'waiting' || state === 'scanning'
  const step = stepAt(state, progress)

  /* ===== RESULT PAGE ===== */
  if (state === 'done') {
    return (
      <div className="vi-page">
        <div className="rp-body vi-body">
          <div className="vi-card vi-result">
            <span className="vi-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
            <h2>Scanning Complete!</h2>
            <p>Vitals have been recorded. You may now proceed with the assessment.</p>
            <dl className="vi-stats">
              <div><dt>Heart Rate</dt><dd><b><CountUp to={result.hr} /></b> BPM</dd></div>
              <div><dt>Respiration Rate</dt><dd><b><CountUp to={result.resp} /></b> BrPM</dd></div>
            </dl>
          </div>
          <p className="vi-note">Sample data (prototype). Not a real measurement.</p>
        </div>
        <footer className="ap-actions">
          <button type="button" className="ap-btn ap-btn--primary" onClick={() => onDone(result)}>Proceed</button>
          <button type="button" className="ap-btn ap-btn--ghost" onClick={ppg.start}>Retake Scan</button>
        </footer>
      </div>
    )
  }

  /* ===== SCAN PAGE ===== */
  const title = !busy ? 'Measure Vitals' : state === 'scanning' ? (progress < 15 ? 'Calibrating…' : 'Scanning…') : 'Place Your Finger'
  const text = !busy
    ? 'Cover the camera and flash on the back of the phone with the patient’s fingertip.'
    : state === 'scanning' ? 'Keep the finger over the camera and flash. Stay still.' : 'Cover the camera and flash completely with the fingertip.'
  const label = state === 'requesting' ? 'Preparing…' : state === 'waiting' ? 'Detecting finger…' : `Scanning… ${progress}%`

  return (
    <>
      <div className="rp-body vi-body" key="scan">
        <div className="vi-card">
          <Suspense fallback={<div className="vi-hand" />}><HandScene pressed={busy} /></Suspense>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>

        {busy ? (
          <div className="vi-panel" key="panel">
            <div className="vi-panel__top">
              <div className="vi-ring" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <svg viewBox="0 0 64 64"><circle className="t" cx="32" cy="32" r="27" /><circle className="b" cx="32" cy="32" r="27" style={{ strokeDashoffset: 170 - (170 * progress) / 100 }} /></svg>
                <b>{progress}%</b>
              </div>
              <div className="vi-live"><Wave state={state} progress={progress} /></div>
            </div>
            <ol className="vi-steps">
              {STEPS.map((s, i) => (
                <li key={s} className={i < step ? 'is-done' : i === step ? 'is-active' : ''}>
                  <span className="vi-steps__ic">
                    {i < step ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : i === step ? <i /> : null}
                  </span>{s}
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <ul className="vi-tips">
            {TIPS.map((t, i) => <li key={t} style={{ '--i': i }}><span aria-hidden="true">✓</span>{t}</li>)}
          </ul>
        )}
      </div>

      <footer className="ap-actions">
        {busy ? (
          <>
            <button type="button" className="ap-btn ap-btn--primary" disabled aria-busy="true"><i className="ap-spin" />{label}</button>
            <button type="button" className="ap-btn ap-btn--ghost" onClick={ppg.reset}>Cancel</button>
          </>
        ) : (
          <button type="button" className="ap-btn ap-btn--primary" onClick={ppg.start}>Start Scan</button>
        )}
      </footer>
    </>
  )
}