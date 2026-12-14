import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { usePpg } from '@/features/chw/_shared/components/vitals/ppg'
import SOLAR from '@/assets/solarIcons'
import confirmArt from '@/features/chw/_shared/assets/confirm.svg'
import errorArt from '@/features/chw/_shared/assets/error.svg'
import successArt from '@/features/chw/_shared/assets/success.svg'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { TemperatureIcon } from '@solar-icons/react/linear/temperature'
import { HugeiconsIcon } from '@hugeicons/react'
import { HandHelpingIcon } from '@hugeicons/core-free-icons'
import { History2Icon } from '@solar-icons/react/linear/history-2'
import './VitalsIntake.css'

const HandScene = lazy(() => import('@/features/chw/_shared/components/vitals/HandScene'))
const GentleIcon = (props) => <HugeiconsIcon icon={HandHelpingIcon} {...props} />
const ART = { confirm: confirmArt, discard: errorArt, success: successArt }

function ConfirmSheet({ kind, title, text, ok, okTone = 'primary', cancel, busy, busyLabel = 'Saving…', out, okRef, onOk, onCancel, closeOnScrim = true }) {
  const drag = useSheetDrag(onCancel)
  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={closeOnScrim ? onCancel : undefined} />
      <div className={`ap-sheet ap-sheet--dialog${drag.cls}`} style={drag.sheetStyle} role="alertdialog" aria-modal="true" aria-labelledby="ap-dlg-t" aria-describedby="ap-dlg-d">
        <span className="ap-sheet__grab" aria-hidden="true" {...(!busy ? drag.handlers : {})} />
        {ART[kind] && <img className="ap-dlg__art" src={ART[kind]} alt="" />}
        <h2 id="ap-dlg-t">{title}</h2>
        <p id="ap-dlg-d">{text}</p>
        <button ref={okRef} type="button" className={`ap-btn ap-btn--${okTone}`} disabled={busy} aria-busy={busy} onClick={onOk}>
          {busy ? <><i className="ap-spin" />{busyLabel}</> : ok}
        </button>
        {cancel && <button type="button" className="ap-btn ap-btn--ghost" disabled={busy} onClick={onCancel}>{cancel}</button>}
      </div>
    </div>
  )
}

const TIPS = [
  [TemperatureIcon, 'Make sure the hand is warm'],
  [GentleIcon, 'Rest the hand gently'],
  [History2Icon, 'Wait until it reaches 100%'],
]
const DONTS = ['Do not press too hard', 'Do not talk or move']

/* label, key, icon, unit, min, max */
const VITALS = [
  ['Heart Rate', 'hr', 'heartPulseBold', 'BPM', 30, 250],
  ['Respiration Rate', 'resp', 'windBold', 'BrPM', 5, 60],
]

function ManualEntry({ onSave, onCancel }) {
  const [v, setV] = useState({ hr: '', resp: '' })
  const [tried, setTried] = useState(false)
  const bad = (key, min, max) => !v[key] || +v[key] < min || +v[key] > max

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    if (VITALS.some(([, key, , , min, max]) => bad(key, min, max))) return
    onSave({ hr: +v.hr, resp: +v.resp, source: 'manual' })
  }

  return (
    <form className="ap-form vi-page" noValidate onSubmit={submit}>
      <div className="ap-scroll">
        <section className="ap-card" aria-labelledby="vi-manual-title">
          <header className="ap-card__head">
            <div>
              <h2 id="vi-manual-title">Type the results</h2>
              <p>Count or measure, then type the numbers below.</p>
            </div>
          </header>

          <div className="ap-fields">
            {VITALS.map(([label, key, , unit, min, max]) => {
              const error = tried && bad(key, min, max)
              return (
                <div className="ap-field" key={key}>
                  <label className="ap-label" htmlFor={`vi-${key}`}>
                    {label} ({unit})<span className="ap-req" aria-hidden="true">*</span>
                  </label>
                  <input id={`vi-${key}`} className={`ap-input${error ? ' is-invalid' : ''}`}
                    inputMode="numeric" maxLength={3} autoComplete="off" value={v[key]}
                    placeholder={key === 'hr' ? 'Example: 72' : 'Example: 16'}
                    aria-invalid={error || undefined} aria-describedby={error ? `vi-${key}-err` : undefined}
                    onChange={(e) => setV((s) => ({ ...s, [key]: e.target.value.replace(/\D/g, '') }))} />
                  {error && <div className="ap-msg" id={`vi-${key}-err`} role="alert"><span className="ap-msg__err">Enter a number from {min} to {max}.</span></div>}
                </div>
              )
            })}
          </div>
        </section>
      </div>
      <footer className="ap-actions">
        <button type="submit" className="ap-btn ap-btn--primary">Save</button>
        <button type="button" className="ap-btn ap-btn--ghost" onClick={onCancel}>Use Camera Instead</button>
      </footer>
    </form>
  )
}
const Solar = ({ name }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SOLAR[name] }} />
)

/* Live waveform: nagkakalat muna habang calibrating, tapos luminis */
function Wave({ state, progress }) {
  const ref = useRef(null)
  const live = useRef({ state, progress })
  useEffect(() => {
    live.current = { state, progress }
  }, [state, progress])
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
      const ly = H * 0.78 - buf[buf.length - 1] * H * 0.62
      ctx.fillStyle = '#0891B2'; ctx.beginPath(); ctx.arc(W - 3, ly, 3.5, 0, 7); ctx.fill()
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
  const [manual, setManual] = useState(false)
  const [stopPrompt, setStopPrompt] = useState(false)
  const [stopPromptOut, setStopPromptOut] = useState(false)
  const stopTimer = useRef(null)
  const busy = state === 'requesting' || state === 'waiting' || state === 'scanning'
  const typeInstead = () => { ppg.reset(); setManual(true) }
  const closeStopPrompt = useCallback((after) => {
    if (!stopPrompt || stopPromptOut) return
    setStopPromptOut(true)
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220
    stopTimer.current = setTimeout(() => {
      setStopPrompt(false)
      setStopPromptOut(false)
      after?.()
    }, delay)
  }, [stopPrompt, stopPromptOut])

  useEffect(() => () => clearTimeout(stopTimer.current), [])
  useEffect(() => {
    if (!stopPrompt) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') closeStopPrompt()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stopPrompt, closeStopPrompt])
  const stopDialog = stopPrompt && (
    <ConfirmSheet
      kind="discard"
      title="Stop measuring vitals?"
      text="This will end the current scan. You can start again when you’re ready."
      ok="Stop Scan"
      okTone="danger-solid"
      cancel="Keep Measuring"
      out={stopPromptOut}
      onOk={() => closeStopPrompt(ppg.reset)}
      onCancel={() => closeStopPrompt()}
    />
  )

  if (manual) return <ManualEntry onSave={onDone} onCancel={() => setManual(false)} />

  /* ===== RESULT PAGE ===== */
  if (state === 'done') {
    return (
      <div className="vi-page">
        <div className="rp-body vi-body">
          <div className="vi-card vi-result">
            <span className="vi-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
            <h2>Scanning Complete!</h2>
            <p className="vi-msg">Vitals have been recorded successfully. You may now proceed with the assessment.</p>
            <dl className="vi-stats">
              {VITALS.map(([label, key, icon, unit]) => (
                <div key={key}>
                  <dt><Solar name={icon} />{label}</dt>
                  <dd><b><CountUp to={result[key]} /></b> {unit}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <footer className="ap-actions">
          <button type="button" className="ap-btn ap-btn--primary" onClick={() => onDone(result)}>Continue</button>
          <button type="button" className="ap-btn ap-btn--ghost" onClick={ppg.start}>Try Again</button>
          <button type="button" className="vi-link" onClick={typeInstead}>Wrong results? Type them in</button>
        </footer>
        {stopDialog}
      </div>
    )
  }

  /* ===== SCAN PAGE ===== */
  const scanning = state === 'scanning'
  const text = !busy
    ? 'Place the patient’s finger over the camera and flash on the back of the phone. Press Start.'
    : !scanning ? 'Looking for the finger…'
    : 'Keep the finger there and stay still.'
  return (
    <>
      <div className="rp-body vi-body" key="scan">
        <div className="vi-card vi-measure">
          {!scanning && <h2>Measure Vitals</h2>}
          {scanning ? (
            <div className="vi-meter">
              <strong>{progress < 15 ? 'Calibrating…' : 'Checking…'}</strong>
              <Wave state={state} progress={progress} />
              <div className="vi-bar" role="progressbar" aria-label="Progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <i style={{ width: `${progress}%` }} />
              </div>
              <b>{progress}%</b>
            </div>
          ) : (
            <div className="vi-stage">
              <Suspense fallback={<div className="vi-hand" />}><HandScene pressed={busy} /></Suspense>
            </div>
          )}
          <p aria-live="polite">{text}</p>
        </div>

        {!busy && (
          <div className="vi-guide">
            <ul>{TIPS.map(([TipIcon, tip]) => <li key={tip}><TipIcon size={20} aria-hidden="true" />{tip}</li>)}</ul>
          </div>
        )}

        {busy && (
          <div className="vi-guide">
            <ul className="vi-guide__dont" aria-label="Warnings">
              {DONTS.map((d) => <li key={d}><Solar name="closeCircleBold" />{d}</li>)}
            </ul>
          </div>
        )}
      </div>

      <footer className="ap-actions">
        {busy
          ? <button type="button" className="ap-btn ap-btn--ghost" onClick={() => setStopPrompt(true)}>Stop</button>
          : <button type="button" className="ap-btn ap-btn--primary" onClick={ppg.start}>Start</button>}
        <button type="button" className="vi-link" onClick={typeInstead}>Not working? Type the results</button>
      </footer>
      {stopDialog}
    </>
  )
}
