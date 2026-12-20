import { useEffect, useRef, useState } from 'react'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import errorArt from '@/features/chw/_shared/assets/error.svg'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import useFaceGuidance from './useFaceGuidance'
import LivenessGuide from './LivenessGuide'
import './AddPatient.css'
import './Liveness.css'

const Icon = (props) => <SolarIcon focusable={false} {...props} />

/*
 * Mga prompt habang nagre-record. `ms` = gaano katagal ang bawat isa.
 * Simulated pa rin ito: palitan ng events ng totoong liveness SDK kung meron na.
 */
const PROMPTS = [
  { key: 'find', text: 'Looking for your face…', sub: 'Keep your face in the oval.', ms: 3000 },
  { key: 'closer', text: 'Move a little closer', sub: 'Fill the oval with your face.', ms: 3500 },
  { key: 'still', text: 'Hold still', sub: 'Look straight at the camera.', ms: 3000 },
  { key: 'blink', text: 'Blink slowly', sub: 'Close and open your eyes once.', ms: 4500 },
  { key: 'left', text: 'Turn your head to the left', sub: 'Slowly, then face forward.', ms: 4500 },
  { key: 'right', text: 'Turn your head to the right', sub: 'Slowly, then face forward.', ms: 4500 },
]

const TITLES = { details: 'Liveness Check', guide: 'Get Ready', scan: 'Liveness Check', result: 'Review recording' }
const INITIAL = { last: '', first: '', middle: '', noMiddle: false, suffix: '', dob: '' }
const COUNTDOWN = 4
const RING_PATH = 'M130 6a124 164 0 1 1 0 328a124 164 0 1 1 0-328' // nagsisimula sa taas, clockwise

const todayISO = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const pickMime = () => {
  if (typeof window === 'undefined' || !window.MediaRecorder) return ''
  const list = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4']
  return list.find((t) => window.MediaRecorder.isTypeSupported?.(t)) || ''
}
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
const mb = (b) => `${(b / 1048576).toFixed(1)} MB`

const validate = (v) => {
  const e = {}
  if (!v.last.trim()) e.last = 'Last name is required.'
  if (!v.first.trim()) e.first = 'First name is required.'
  if (!v.noMiddle && !v.middle.trim()) e.middle = 'Enter a middle name, or tick “No middle name”.'
  if (!v.dob) e.dob = 'Date of birth is required.'
  else if (v.dob > todayISO()) e.dob = "Date of birth can't be in the future."
  return e
}

function Field({ id, label, required, error, children }) {
  return (
    <div className="ap-field">
      <label className="ap-label" htmlFor={id}>
        {label}
        {required ? <span className="ap-req" aria-hidden="true">*</span> : <span className="ap-opt">Optional</span>}
      </label>
      {children}
      <div className="ap-msg" aria-live="polite">{error && <span className="ap-msg__err">{error}</span>}</div>
    </div>
  )
}

const Arrow = ({ dir }) => (
  <span className={`lv-cue lv-cue--${dir}`} aria-hidden="true">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={dir === 'left' ? 'M14 5l-7 7 7 7' : 'M10 5l7 7-7 7'} />
    </svg>
  </span>
)

// Kumpirmasyon bago umalis habang nagre-record: kapareho ng ConfirmSheet ng Vitals (art, danger-solid, Esc, slide-out)
// Hihinto ang timer at recording habang nakabukas.
function ConfirmLeave({ onKeep, onLeave }) {
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const closeWith = (after) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(() => after?.(), reduce() ? 0 : 220)
  }
  const drag = useSheetDrag(() => closeWith(onKeep))

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') closeWith(onKeep) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => closeWith(onKeep)} />
      <div className={`ap-sheet ap-sheet--dialog${drag.cls}`} style={drag.sheetStyle} role="alertdialog" aria-modal="true" aria-labelledby="lv-leave-t" aria-describedby="lv-leave-d">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <img className="ap-dlg__art" src={errorArt} alt="" />
        <h2 id="lv-leave-t">Stop the recording?</h2>
        <p id="lv-leave-d">This will end the current recording and delete the video. You can start again when you’re ready.</p>
        <button type="button" className="ap-btn ap-btn--danger-solid" onClick={() => closeWith(onLeave)}>Stop Recording</button>
        <button type="button" className="ap-btn ap-btn--ghost" onClick={() => closeWith(onKeep)}>Keep Recording</button>
      </div>
    </div>
  )
}

/**
 * onComplete?({ blob, url, mimeType, duration, size, person }) — tinatawag kapag pinindot ang "Submit".
 * Ang `blob` ang totoong video recording (i-upload ito sa backend).
 */
export default function Liveness({ onClose, onComplete }) {
  const [step, setStep] = useState('details') // details | guide | scan | result
  const [phase, setPhase] = useState('count') // count | rec  (nasa loob ng scan)
  const [count, setCount] = useState(COUNTDOWN)
  const [v, setV] = useState(INITIAL)
  const [tried, setTried] = useState(false)
  const [camErr, setCamErr] = useState('')
  const [starting, setStarting] = useState(false)
  const [i, setI] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [clip, setClip] = useState(null)
  const [leaving, setLeaving] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const recRef = useRef(null)
  const chunksRef = useRef([])
  const startedAt = useRef(0)
  const timer = useRef(null)
  const clipUrl = useRef(null)
  const iRef = useRef(0)
  const pausedRef = useRef(false)
  const pausedAt = useRef(0)

  const guide = useFaceGuidance(videoRef, step === 'scan')

  const errors = validate(v)
  const err = (k) => (tried ? errors[k] : undefined)

  /* ---------- camera + recorder helpers ---------- */
  const stopCam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }
  const dropClip = () => {
    if (clipUrl.current) URL.revokeObjectURL(clipUrl.current)
    clipUrl.current = null
    setClip(null)
  }
  // Itapon ang recording (back, cancel, lumipat ng tab)
  const discard = () => {
    clearTimeout(timer.current)
    const rec = recRef.current
    if (rec) { rec.onstop = null; rec.ondataavailable = null; if (rec.state !== 'inactive') rec.stop() }
    recRef.current = null
    chunksRef.current = []
    stopCam()
  }
  useEffect(() => () => { discard(); if (clipUrl.current) URL.revokeObjectURL(clipUrl.current) }, [])

  const startRecorder = () => {
    const stream = streamRef.current
    if (!stream || !window.MediaRecorder) return false
    const mimeType = pickMime()
    try {
      const rec = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 1_500_000 } : undefined)
      chunksRef.current = []
      rec.ondataavailable = (e) => { if (e.data?.size) chunksRef.current.push(e.data) }
      rec.onerror = () => { discard(); setCamErr('Recording stopped unexpectedly. Please try again.'); setStep('guide') }
      rec.onstop = () => {
        const type = rec.mimeType || mimeType || 'video/webm'
        const blob = new Blob(chunksRef.current, { type })
        const url = URL.createObjectURL(blob)
        clipUrl.current = url
        setClip({ blob, url, mimeType: type, size: blob.size, duration: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)) })
      }
      rec.start(500) // chunk kada 0.5s para hindi mawala lahat kapag nag-crash
      startedAt.current = Date.now()
      recRef.current = rec
      return true
    } catch {
      return false
    }
  }
  const finishRecording = () => {
    clearTimeout(timer.current)
    if (recRef.current?.state === 'recording') recRef.current.stop()
    stopCam()
    setStep('result')
  }

  /* ---------- navigation ---------- */
  const close = () => {
    if (leaving) return
    discard()
    setLeaving(true)
    timer.current = setTimeout(onClose, reduce() ? 0 : 340)
  }

  const set = (e) => {
    const { name, value, type, checked } = e.target
    setV((s) => ({ ...s, [name]: type === 'checkbox' ? checked : value, ...(name === 'noMiddle' && checked ? { middle: '' } : {}) }))
  }

  const toGuide = (e) => {
    e.preventDefault()
    setTried(true)
    if (Object.keys(errors).length) return
    setStep('guide')
  }

  const startScan = async () => {
    if (starting) return
    if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) {
      setCamErr('This browser can’t record video. Open the app in an up-to-date Chrome, Edge, Firefox or Safari.')
      return
    }
    setStarting(true)
    setCamErr('')
    setConfirmLeave(false)
    pausedRef.current = false
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
        audio: false,
      })
      dropClip()
      setStep('scan')
    } catch {
      setCamErr('We couldn’t open the camera. Allow camera access in your browser settings, then try again.')
    }
    setStarting(false)
  }

  // Ikabit ang stream sa <video> at simulan ang countdown
  useEffect(() => {
    if (step !== 'scan') return undefined
    if (videoRef.current) videoRef.current.srcObject = streamRef.current
    setPhase('count'); setCount(COUNTDOWN); setI(0); iRef.current = 0; setElapsed(0)
    let n = COUNTDOWN
    const tick = setInterval(() => {
      if (pausedRef.current) return
      n -= 1
      if (n > 0) return setCount(n)
      clearInterval(tick)
      if (!startRecorder()) {
        discard(); setCamErr('We couldn’t start recording. Please try again.'); setStep('guide'); return
      }
      setPhase('rec')
    }, 1000)
    return () => clearInterval(tick)
  }, [step])

  // Mga prompt + timer, habang totoong nagre-record
  useEffect(() => {
    if (step !== 'scan' || phase !== 'rec' || confirmLeave) return undefined
    let n = iRef.current
    const next = () => {
      timer.current = setTimeout(() => {
        n += 1
        if (n >= PROMPTS.length) return finishRecording()
        iRef.current = n
        setI(n)
        next()
      }, PROMPTS[n].ms)
    }
    next()
    const clk = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt.current) / 1000)), 250)
    return () => { clearTimeout(timer.current); clearInterval(clk) }
  }, [step, phase, confirmLeave])

  // Kapag lumipat ng tab/app, itigil at ulitin (para walang putol-putol na video)
  useEffect(() => {
    if (step !== 'scan') return undefined
    const onHide = () => {
      if (!document.hidden) return
      discard()
      setCamErr('The check stopped because you left the screen. Start again when you’re ready.')
      setStep('guide')
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [step])

  const pauseForConfirm = () => {
    if (confirmLeave) return
    pausedRef.current = true
    pausedAt.current = Date.now()
    clearTimeout(timer.current)
    if (recRef.current?.state === 'recording') recRef.current.pause()
    setConfirmLeave(true)
  }
  const keepRecording = () => {
    pausedRef.current = false
    startedAt.current += Date.now() - pausedAt.current // hindi isinasama ang oras ng pause sa timer
    if (recRef.current?.state === 'paused') recRef.current.resume()
    setConfirmLeave(false)
  }
  const stopAndLeave = () => {
    pausedRef.current = false
    setConfirmLeave(false)
    discard()
    setStep('guide')
  }

  const back = () => {
    if (leaving) return
    if (step === 'guide') return setStep('details')
    if (step === 'scan') return pauseForConfirm()
    if (step === 'result') { dropClip(); return setStep('guide') }
    close()
  }

  const retry = () => { dropClip(); setCamErr(''); setStep('guide') }
  const submit = () => {
    if (clip) onComplete?.({ ...clip, person: { ...v } })
    close()
  }

  const recording = step === 'scan' && phase === 'rec'
  const cur = PROMPTS[i]
  const fullName = `${v.first.trim()} ${v.last.trim()}`.trim()
  // Gabay mula sa totoong face tracking (hindi nito binabago ang timeline ng mga prompt)
  const track = recording ? guide.status : 'idle'
  const warn = track === 'none' || track === 'far' || track === 'close'
  const subText = phase === 'count' ? 'Recording starts in a moment.'
    : track === 'none' ? 'We can’t see your face. Keep it in the oval.'
    : track === 'far' ? 'You’re too far away. Move a little closer.'
    : track === 'close' ? 'You’re too close. Move back a little.'
    : track === 'ok' && cur.key === 'closer' ? 'Perfect, stay at this distance.'
    : cur.sub
  const ringPct = recording ? ((i + 1) / PROMPTS.length) * 100 : 0

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="lv-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={back}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="lv-title">{TITLES[step]}</h1>
          <span className="pl-topbar__spacer" />
        </header>

        {step === 'details' && (
          <form className="ap-form" noValidate onSubmit={toGuide}>
            <div className="ap-scroll">
              <section className="ap-card">
                <header className="ap-card__head"><div><h2>Who is being checked?</h2></div></header>
                <div className="ap-fields">
                  <Field id="lv-last" label="Last name" required error={err('last')}>
                    <input id="lv-last" name="last" className={`ap-input${err('last') ? ' is-invalid' : ''}`} autoComplete="family-name" placeholder="Enter last name" value={v.last} onChange={set} />
                  </Field>
                  <Field id="lv-first" label="First name" required error={err('first')}>
                    <input id="lv-first" name="first" className={`ap-input${err('first') ? ' is-invalid' : ''}`} autoComplete="given-name" placeholder="Enter first name" value={v.first} onChange={set} />
                  </Field>
                  <Field id="lv-middle" label="Middle name" required={!v.noMiddle} error={err('middle')}>
                    <input id="lv-middle" name="middle" className={`ap-input${err('middle') ? ' is-invalid' : ''}`} disabled={v.noMiddle} placeholder="Enter middle name" value={v.middle} onChange={set} />
                    <label className="ap-switch">
                      <input type="checkbox" role="switch" name="noMiddle" checked={v.noMiddle} onChange={set} />
                      <span className="ap-switch__track" aria-hidden="true"><i /></span>
                      <span>No middle name</span>
                    </label>
                  </Field>
                  <Field id="lv-suffix" label="Suffix">
                    <input id="lv-suffix" name="suffix" className="ap-input" placeholder="e.g. Jr." value={v.suffix} onChange={set} />
                  </Field>
                  <Field id="lv-dob" label="Date of birth" required error={err('dob')}>
                    <span className={`ap-date${v.dob ? '' : ' is-empty'}`}>
                      <input id="lv-dob" name="dob" type="date" max={todayISO()} className={`ap-input${err('dob') ? ' is-invalid' : ''}`} value={v.dob} onChange={set} />
                      <span className="ap-date__ph" aria-hidden="true">mm/dd/yyyy</span>
                    </span>
                  </Field>
                </div>
              </section>
            </div>
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--ghost" onClick={close}>Cancel</button>
              <button type="submit" className="ap-btn ap-btn--primary">Continue</button>
            </footer>
          </form>
        )}

        {step === 'guide' && (
          <div className="ap-form">
            <div className="ap-scroll lv-guide">

              <div className="lv-intro">
                <h2>Fit your face inside the oval</h2>
                <p>Follow the prompts on screen. We record a short video, about 25 seconds.</p>
              </div>
              <LivenessGuide />
              {camErr && <p className="lv-err" role="alert">{camErr}</p>}
            </div>
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--primary" disabled={starting} onClick={startScan}>
                {starting ? <><i className="ap-spin" />Opening camera…</> : 'Start liveness check'}
              </button>
            </footer>
          </div>
        )}

        {step === 'scan' && (
          <div className="ap-form lv-scan">
            <span className={`pl-tag lv-rec ${recording ? 'pl-tag--red' : 'pl-tag--slate'}`} role="status">
              <i aria-hidden="true" />{recording ? <>REC <b>{clock(elapsed)}</b></> : 'Ready'}
            </span>

            <div className={`lv-stage${recording ? ' is-rec' : ''}${warn ? ' is-warn' : ''}`}>
              <video ref={videoRef} className="lv-video" autoPlay playsInline muted />
              <svg className="lv-ring" viewBox="0 0 260 340" aria-hidden="true">
                <ellipse className="lv-ring__bg" cx="130" cy="170" rx="124" ry="164" />
                <path className="lv-ring__fg" d={RING_PATH} pathLength="100"
                  style={{ strokeDashoffset: 100 - ringPct, transitionDuration: recording ? `${cur.ms}ms` : '0ms' }} />
              </svg>

              {phase === 'count' && <div className="lv-count" key={count} aria-hidden="true">{count}</div>}
              {recording && (cur.key === 'left' || cur.key === 'right') && <Arrow dir={cur.key} key={cur.key} />}
            </div>

            <div className="lv-say" aria-live="polite" key={phase === 'count' ? 'c' : i}>
              <p className="lv-prompt">{phase === 'count' ? 'Get ready' : cur.text}</p>
              <p className={`lv-sub${warn ? ' is-warn' : ''}`}>{subText}</p>
            </div>

            <ol className="lv-dots" aria-label={`Step ${recording ? i + 1 : 0} of ${PROMPTS.length}`}>
              {PROMPTS.map((p, n) => <li key={p.key} className={recording && n < i ? 'is-done' : recording && n === i ? 'is-now' : ''} />)}
            </ol>
          </div>
        )}

        {step === 'scan' && confirmLeave && <ConfirmLeave onKeep={keepRecording} onLeave={stopAndLeave} />}

        {step === 'result' && (
          <div className="ap-form">
            <div className="ap-scroll lv-result">
              {clip ? (
                <>
                  <span className="lv-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
                  <h2>Recording complete</h2>
                  <p>{fullName ? `Review the video of ${fullName}, then submit.` : 'Review the video, then submit.'}</p>

                  <div className="lv-clip">
                    <video className="lv-clip__video" src={clip.url} controls playsInline preload="metadata" aria-label="Recorded video" />
                  </div>
                  <ul className="lv-tags lv-tags--center" aria-label="Recording details">
                    <li><span className="pl-tag pl-tag--mrn">{clock(clip.duration)}</span></li>
                    <li><span className="pl-tag pl-tag--slate">{mb(clip.size)}</span></li>
                    <li><span className="pl-tag pl-tag--slate">{clip.mimeType.includes('mp4') ? 'MP4' : 'WebM'}</span></li>
                  </ul>
                </>
              ) : (
                <p className="lv-wait" role="status"><i className="ap-spin" />Saving your recording…</p>
              )}
            </div>
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--primary" disabled={!clip} onClick={submit}>Submit recording</button>
              <button type="button" className="ap-btn ap-btn--ghost" onClick={retry}>Record again</button>
            </footer>
          </div>
        )}
      </section>
    </div>
  )
}