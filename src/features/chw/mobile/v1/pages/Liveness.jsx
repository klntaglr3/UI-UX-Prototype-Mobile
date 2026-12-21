import { useEffect, useRef, useState } from 'react'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import errorArt from '@/features/chw/_shared/assets/error.svg'
import confirmArt from '@/features/chw/_shared/assets/confirm.svg'
import successArt from '@/features/chw/_shared/assets/success.svg'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import useFaceGuidance from './useFaceGuidance'
import LivenessGuide from './LivenessGuide'
import PatientPicker from './PatientPicker'
import { MinimalisticMagnifierIcon } from '@solar-icons/react/linear/minimalistic-magnifier'
import { VideocameraRecordIcon } from '@solar-icons/react/linear/videocamera-record'
import './PatientList.css'
import './AddPatient.css'
import './Liveness.css'

// hinahanap ang orb.svg kahit anong folder
const orbArt = Object.values(import.meta.glob('@/features/chw/**/orb.svg', { eager: true, query: '?url', import: 'default' }))[0]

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

const TOTAL = 3 // ilang video bawat patient
const ORDINAL = ['1st', '2nd', '3rd']
const TITLES = { select: 'Select Patient', guide: 'Get Ready', scan: 'Liveness Check', done: 'Liveness Check', result: 'Review recording' }
const COUNTDOWN = 4
const RING_PATH = 'M130 6a124 164 0 1 1 0 328a124 164 0 1 1 0-328' // nagsisimula sa taas, clockwise
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const pickMime = () => {
  if (typeof window === 'undefined' || !window.MediaRecorder) return ''
  const list = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4']
  return list.find((t) => window.MediaRecorder.isTypeSupported?.(t)) || ''
}
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`


// Custom video preview: walang native controls
function ClipPlayer({ url, duration }) {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const [dur, setDur] = useState(duration)

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) v.play().catch(() => { })
    else v.pause()
  }
  const seek = (e) => {
    const v = ref.current
    if (!v) return
    const to = (Number(e.target.value) / 1000) * dur
    v.currentTime = to
    setT(to)
  }
  const pct = dur ? Math.min(100, (t / dur) * 100) : 0

  return (
    <div className="lv-pwrap">
      <div className={`lv-player${playing ? ' is-playing' : ''}`}>
        <video
          ref={ref}
          className="lv-player__video"
          src={`${url}#t=0.1`}
          playsInline
          preload="metadata"
          aria-label="Recorded video"
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setT(0); if (ref.current) ref.current.currentTime = 0 }}
          onLoadedMetadata={(e) => { const d = e.currentTarget.duration; if (Number.isFinite(d) && d > 0) setDur(d) }}
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        />

        {!playing && (
          <button type="button" className="lv-player__big" aria-label="Play video" onClick={toggle}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z" /></svg>
          </button>
        )}

      </div>
      <div className="lv-player__bar">
        <button type="button" className="lv-player__btn" aria-label={playing ? 'Pause video' : 'Play video'} onClick={toggle}>
          {playing
            ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
            : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z" /></svg>}
        </button>
        <input
          type="range" className="lv-player__seek" min="0" max="1000" step="1"
          value={dur ? Math.round((t / dur) * 1000) : 0}
          onChange={seek} aria-label="Seek video"
          style={{ '--p': `${pct}%` }}
        />
        <span className="lv-player__time pl-num">{clock(Math.floor(t))} / {clock(Math.round(dur))}</span>
      </div>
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

const ART = { confirm: confirmArt, discard: errorArt, success: successArt }

// Iisang dialog sheet, kapareho ng ConfirmSheet ng Add Patient at Refer to Provider (+ Esc)
function ConfirmSheet({ kind, title, text, ok, okTone = 'primary', cancel, busy, busyLabel = 'Saving…', out, onOk, onCancel, closeOnScrim = true }) {
  const drag = useSheetDrag(onCancel)
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onCancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={closeOnScrim ? onCancel : undefined} />
      <div className={`ap-sheet ap-sheet--dialog${drag.cls}`} style={drag.sheetStyle} role="alertdialog" aria-modal="true" aria-labelledby="ap-dlg-t" aria-describedby="ap-dlg-d">
        <span className="ap-sheet__grab" aria-hidden="true" {...(!busy ? drag.handlers : {})} />
        <img className="ap-dlg__art" src={ART[kind]} alt="" />
        <h2 id="ap-dlg-t">{title}</h2>
        <p id="ap-dlg-d">{text}</p>
        <button type="button" className={`ap-btn ap-btn--${okTone}`} disabled={busy} aria-busy={busy} onClick={onOk}>
          {busy ? <><i className="ap-spin" />{busyLabel}</> : ok}
        </button>
        {cancel && <button type="button" className="ap-btn ap-btn--ghost" disabled={busy} onClick={onCancel}>{cancel}</button>}
      </div>
    </div>
  )
}

/**
 * onComplete?({ blob, url, mimeType, duration, size, person }) — tinatawag kapag pinindot ang "Submit".
 * Ang `blob` ang totoong video recording (i-upload ito sa backend).
 */
export default function Liveness({ onClose, onComplete }) {
  const [step, setStep] = useState('select') // select | guide | scan | done | result
  const [phase, setPhase] = useState('count') // count | rec  (nasa loob ng scan)
  const [count, setCount] = useState(COUNTDOWN)
  const [camErr, setCamErr] = useState('')
  const [starting, setStarting] = useState(false)
  const [i, setI] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [clips, setClips] = useState([])
  const [slot, setSlot] = useState(0) // aling video ang nire-record
  const [view, setView] = useState(0) // aling video ang pinapanood
  const [saved, setSaved] = useState(false)
  const [picked, setPicked] = useState(null)
  const [searchHidden, setSearchHidden] = useState(false)
  const searchRef = useRef(null)
  const [leaving, setLeaving] = useState(false)
  const [dlg, setDlg] = useState(null) // null | 'leave' | 'submit' | 'success'
  const [dlgOut, setDlgOut] = useState(false)
  const [sending, setSending] = useState(false)
  const confirmLeave = dlg === 'leave'

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const recRef = useRef(null)
  const chunksRef = useRef([])
  const startedAt = useRef(0)
  const timer = useRef(null)
  const urls = useRef(new Set())
  const slotRef = useRef(0)
  const iRef = useRef(0)
  const pausedRef = useRef(false)
  const pausedAt = useRef(0)
  const dlgTimer = useRef(null)
  const sendTimer = useRef(null)
  useEffect(() => () => { clearTimeout(dlgTimer.current); clearTimeout(sendTimer.current) }, [])

  const guide = useFaceGuidance(videoRef, step === 'scan')
  /* ---------- camera + recorder helpers ---------- */
  const stopCam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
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
  useEffect(() => () => { discard(); urls.current.forEach((u) => URL.revokeObjectURL(u)) }, [])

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
        urls.current.add(url)
        const idx = slotRef.current
        const next = { blob, url, mimeType: type, size: blob.size, duration: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)) }
        setClips((prev) => {
          const list = [...prev]
          if (list[idx]) URL.revokeObjectURL(list[idx].url) // napalitan ng retake
          list[idx] = next
          return list
        })
        setView(idx)
        setSaved(true)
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
    setStep('done')
  }

    // Lumipat sa review kapag handa na ang video, may maikling pause para makita ang bouncing orb
  useEffect(() => {
    if (step !== 'done' || !saved) return undefined
    const t = setTimeout(() => setStep('result'), reduce() ? 0 : 1600) // sapat para makita ang dalawang talbog
    return () => clearTimeout(t)
  }, [step, saved])  
  /* ---------- navigation ---------- */
  const close = () => {
    if (leaving) return
    discard()
    setLeaving(true)
    timer.current = setTimeout(onClose, reduce() ? 0 : 340)
  }

  const startScan = async (index) => {
    if (starting) return
    setSlot(index)
    slotRef.current = index
    if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) {
      setCamErr('This browser can’t record video. Open the app in an up-to-date Chrome, Edge, Firefox or Safari.')
      return
    }
    setStarting(true)
    setCamErr('')
    setDlg(null)
    pausedRef.current = false
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
        audio: false,
      })
      setSaved(false)
      setStep('scan')
    } catch {
      setCamErr('We couldn’t open the camera. Allow camera access in your browser settings, then try again.')
      setStep('guide')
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
      setDlg(null)
      setCamErr('The check stopped because you left the screen. Start again when you’re ready.')
      setStep('guide')
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [step])

  const pauseForConfirm = () => {
    if (dlg) return
    pausedRef.current = true
    pausedAt.current = Date.now()
    clearTimeout(timer.current)
    if (recRef.current?.state === 'recording') recRef.current.pause()
    setDlg('leave')
  }
  const keepRecording = () => {
    pausedRef.current = false
    startedAt.current += Date.now() - pausedAt.current // hindi isinasama ang oras ng pause sa timer
    if (recRef.current?.state === 'paused') recRef.current.resume()
  }
  const stopAndLeave = () => {
    pausedRef.current = false
    discard()
    setStep(clips.length ? 'result' : 'guide')
  }

  const back = () => {
    if (leaving || dlg || step === 'done') return
    // Kapag may video na, hindi na puwedeng magpalit ng patient (iwas maling record)
    if (step === 'guide') return setStep(clips.length ? 'result' : 'select')
    if (step === 'scan') return pauseForConfirm()
    if (step === 'result') return setDlg('exit')
    close()
  }

  const closeDlg = (after) => {
    if (dlgTimer.current) return
    setDlgOut(true)
    dlgTimer.current = setTimeout(() => {
      dlgTimer.current = null
      setDlg(null); setDlgOut(false); after?.()
    }, reduce() ? 0 : 220)
  }
  // Simulated pa ang pag-send: ilagay dito ang totoong upload, at ipakita lang ang success kapag nagtagumpay
  const submit = () => {
    if (sending || clips.length < TOTAL) return
    setSending(true)
    sendTimer.current = setTimeout(() => {
      setSending(false)
      closeDlg(() => { onComplete?.({ videos: clips, person: { ...picked } }); setDlg('success') })
    }, 700)
  }

  const fullName = picked?.name ?? ''
  const DLG = {
    leave: {
      kind: 'discard', title: 'Stop the recording?',
      text: 'This will end the current recording and delete the video. You can start again when you’re ready.',
      ok: 'Stop Recording', okTone: 'danger-solid', cancel: 'Keep Recording',
      onOk: () => closeDlg(stopAndLeave), onCancel: () => closeDlg(keepRecording),
    },
    submit: {
      kind: 'confirm', title: `Submit ${TOTAL} videos?`,
      text: `The videos of ${fullName || 'this patient'} will be sent for the liveness check.`,
      ok: 'Yes, Submit', cancel: 'Cancel', busy: sending, busyLabel: 'Submitting…',
      closeOnScrim: !sending, onOk: submit, onCancel: () => !sending && closeDlg(),
    },
    exit: {
      kind: 'discard', title: 'Discard the videos?',
      text: 'The recorded videos for this patient will be deleted.',
      ok: 'Yes, Discard', okTone: 'danger-solid', cancel: 'Keep Videos',
      onOk: () => closeDlg(close), onCancel: () => closeDlg(),
    },
    success: {
      kind: 'success', title: 'Videos Submitted!',
      text: `${TOTAL} videos were sent for the liveness check.`,
      ok: 'Done', closeOnScrim: false, onOk: () => closeDlg(close), onCancel: () => closeDlg(close),
    },
  }

  const recording = step === 'scan' && phase === 'rec'
  const cur = PROMPTS[i]
  const clip = clips[view]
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
          {step === 'select' ? (
            <button type="button" className={`pl-round pl-topsearch${searchHidden ? ' is-shown' : ''}`} aria-label="Search patients"
              onClick={() => { searchRef.current?.closest('.pl-content')?.scrollTo({ top: 0, behavior: 'smooth' }); searchRef.current?.focus({ preventScroll: true }) }}>
              <MinimalisticMagnifierIcon size={20} aria-hidden="true" />
            </button>
          ) : <span className="pl-topbar__spacer" />}
        </header>

        {step === 'select' && (
          <div className="ap-form lv-picker">
            <PatientPicker selected={picked} onSelect={setPicked} searchRef={searchRef} onScrolledPast={setSearchHidden} />
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--primary" disabled={!picked} onClick={() => setStep('guide')}>Continue</button>
            </footer>
          </div>
        )}
      
        {step === 'guide' && (
          <div className="ap-form">
            <div className="ap-scroll lv-guide">

              <div className="lv-intro">
                <h2>Fit your face inside the oval</h2>
                <p>Video {slot + 1} of {TOTAL} for {fullName}. Follow the prompts on screen.</p>
              </div>
              <LivenessGuide />
              {camErr && <p className="lv-err" role="alert">{camErr}</p>}
            </div>
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--primary" disabled={starting} onClick={() => startScan(slot)}>
                {starting ? <><i className="ap-spin" />Opening camera…</> : <><VideocameraRecordIcon size={20} aria-hidden="true" />Start {ORDINAL[slot]} video</>}
              </button>
            </footer>
          </div>
        )}

        {step === 'scan' && (
          <div className="ap-form lv-scan">
            <span className={`pl-tag lv-rec ${recording ? 'pl-tag--red' : 'pl-tag--slate'}`} role="status">
              <i aria-hidden="true" />{recording ? <>REC <b>{clock(elapsed)}</b></> : 'Ready'} · {slot + 1}/{TOTAL}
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

        {step === 'done' && (
          <div className="ap-form lv-finish" role="status">
            <div className="lv-bounce" aria-hidden="true">
              <span><img src={orbArt} alt="" /></span>
              <i />
            </div>
            <h2>Getting ready</h2>
          </div>
        )}
        {step === 'result' && (
          <div className="ap-form">
            <div className="ap-scroll lv-result">
              {clip ? (
                <>
                  <section className="lv-sec" aria-label="Video preview">
                    <ClipPlayer key={clip.url} url={clip.url} duration={clip.duration} />
                  </section>

                  <section className="lv-sec" aria-labelledby="lv-det-t">
                    <h3 id="lv-det-t">Details</h3>
                    <dl className="lv-box lv-meta">
                      {fullName && <div><dt>Name</dt><dd>{fullName}</dd></div>}
                      <div><dt>Length</dt><dd className="pl-num">{clock(clip.duration)}</dd></div>
                    </dl>
                  </section>
                </>
              ) : (
                <p className="lv-wait" role="status"><i className="ap-spin" />Saving your recording…</p>
              )}
            </div>
            <footer className="ap-actions">
              <div className="lv-thumbs" role="group" aria-label="Choose a video to review">
                {Array.from({ length: TOTAL }, (_, n) => {
                  const c = clips[n]
                  return (
                    <button key={n} type="button" disabled={!c} aria-pressed={view === n}
                      aria-label={c ? `Review video ${n + 1}` : `Video ${n + 1} not recorded yet`}
                      className={`lv-thumb${c && view === n ? ' is-on' : ''}`} onClick={() => setView(n)}>
                      {c && <video key={c.url} src={`${c.url}#t=1`} muted playsInline preload="metadata" aria-hidden="true" />}
                      <span>{n + 1}</span>
                    </button>
                  )
                })}
              </div>
              {clips.length < TOTAL ? (
                <button type="button" className="ap-btn ap-btn--primary" disabled={starting} onClick={() => startScan(clips.length)}>
                  {starting
                    ? <><i className="ap-spin" />Opening camera…</>
                    : <><VideocameraRecordIcon size={20} aria-hidden="true" />Start {ORDINAL[clips.length]} video</>}
                </button>
              ) : (
                <button type="button" className="ap-btn ap-btn--primary" onClick={() => setDlg('submit')}>Submit videos</button>
              )}
              <button type="button" className="ap-btn ap-btn--ghost" onClick={() => { setSlot(view); setStep('guide') }}>Retake video {view + 1}</button>
            </footer>
          </div>
        )}  
        {dlg && <ConfirmSheet key={dlg} out={dlgOut} {...DLG[dlg]} />}
      </section>
    </div>
  )
}