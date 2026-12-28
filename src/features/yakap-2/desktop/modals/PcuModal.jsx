import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDownTrayIcon, AdjustmentsHorizontalIcon, MinusIcon, StopIcon, XMarkIcon, ArrowUpTrayIcon, ChevronDownIcon, CheckIcon, ArrowPathIcon, UserIcon } from '@heroicons/react/24/outline'
import phcheck from '../assets/phcheck.svg'
import phfooter from '../assets/phfooter.svg'
import ph from '../assets/ph.svg'
import pcin from '../assets/pcin.svg'
import './PcuModal.css'

// Prototype lang: walang data na ipinapadala o sine-save, walang camera.

function Field({ label, type = 'text', value, onChange, error, prefix, ...rest }) {
  const [focus, setFocus] = useState(false)
  const up = focus || !!value || !!prefix
  return (
    <div className="pcu-wrap">
      <label className={`pcu-field${up ? ' is-up' : ''}${error ? ' is-error' : ''}`}>
        <span>{label}</span>
        {prefix && <b>{prefix}</b>}
        <input type={type === 'date' && !up ? 'text' : type} value={value} autoComplete="off"
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          onChange={(e) => onChange(e.target.value)} {...rest} />
      </label>
      {error && <p className="pcu-error">{error}</p>}
    </div>
  )
}

function Code({ onVerify }) {
  const [digits, setDigits] = useState(Array(6).fill(''))
  const [left, setLeft] = useState(60)
  const boxes = useRef([])
  useEffect(() => {
    if (!left) return
    const t = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  const set = (i, v) => {
    const d = v.replace(/\D/g, '').slice(-1)
    setDigits((list) => list.map((x, n) => (n === i ? d : x)))
    if (d) boxes.current[i + 1]?.focus()
  }
  return (
    <>
      <div className="pcu-code">
        {digits.map((d, i) => (
          <input key={i} ref={(el) => { boxes.current[i] = el }} value={d} inputMode="numeric" aria-label={`Digit ${i + 1}`}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Backspace' && !d) boxes.current[i - 1]?.focus() }} />
        ))}
      </div>
      <button type="button" className="pcu-btn" disabled={digits.some((d) => !d)} onClick={onVerify}>Verify</button>
      <button type="button" className="pcu-btn pcu-btn--line" disabled={left > 0} onClick={() => setLeft(60)}>
        {left > 0 ? `Resend Code in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Resend Code'}
      </button>
    </>
  )
}

const ID_TYPES = ['National ID', 'Driver’s License', 'Passport', 'UMID', 'Postal ID', 'Voter’s ID', 'PRC ID', 'Other Valid ID']

const ERRORS = {
  expired: ['ID is expired', 'Please use an ID that is still valid.'],
  unclear: ['Photo is unclear', 'We could not read the text. Upload a clearer file without glare'],
  rejected: ['ID not accepted', 'The photo does not match an accepted ID type.'],
  mismatch: ['Details do not match', 'The name or birth date on the ID differs from what you entered'],
}

const OTP_OPTIONS = [['up', 'Working'], ['down', 'Down']]
const SESSION_OPTIONS = [['otp', 'From OTP'], ['direct', 'Not from OTP']]
const ID_OPTIONS = [['ok', 'Verified'], ['expired', 'Expired'], ['unclear', 'Unclear photo'], ['rejected', 'Not accepted'], ['mismatch', 'Details mismatch']]
const FACE_OPTIONS = [['passed', 'Passed'], ['failed', 'Failed'], ['down', 'Down']]
// Mock data (gawa-gawa). Palitan ng galing sa API
const CLINICS = ['Amethyst Grace Medical Center, Pasig City', 'Bayanihan Family Health Clinic, Pasig City', 'San Lorenzo Primary Care Center, Marikina City', 'Mabuhay Medical and Diagnostic Clinic, Mandaluyong City', 'Holy Trinity Community Clinic, Quezon City']
const MOCK = { transaction: 'P012612280000187', failed: 'P012612280000186', pin: '010254879631', sex: 'MALE' }
const longDate = (iso) => (iso ? new Date(`${iso}T00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '')

function Select({ value, options, placeholder, onChange }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="pcu-select" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        {value || placeholder}<ChevronDownIcon />
      </button>
      {open && (
        <ul role="listbox">
          {options.map((t) => (
            <li key={t}><button type="button" role="option" aria-selected={t === value} onClick={() => { onChange(t); setOpen(false) }}>{t}</button></li>
          ))}
        </ul>
      )}
    </div>
  )
}

// Sample file lang ang inilalagay: walang file na binubuksan o binabasa.
function Upload({ side, idType, file, onPick, onReplace, onNext, onBack }) {
  return (
    <div className="pcu-card">
      <h3>Upload the {side} of your ID</h3>
      <p>{idType}</p>
      <button type="button" className="pcu-drop" onClick={onPick}
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onPick() }}>
        <ArrowUpTrayIcon /><b>Choose File</b><span>or drag it here</span>
      </button>
      <p>JPG, JPEG, PNG or PDF · Max 5 MB per file</p>
      {file && <FileRow side={side} version={file} onReplace={onReplace} />}
      <button type="button" className="pcu-btn" disabled={!file} onClick={onNext}>Continue</button>
      <button type="button" className="pcu-btn pcu-btn--line" onClick={onBack}>Back</button>
    </div>
  )
}

function FileRow({ side, version, onReplace }) {
  return (
    <div className="pcu-file" key={version}>
      <div><b>{side.toUpperCase()}</b><span>sample-id-{side}{version > 1 ? `-${version}` : ''}.jpg · 1.2 MB</span></div>
      <button type="button" className="pcu-replace" aria-label={`Replace ${side} image`} title="Replace" onClick={onReplace}><ArrowPathIcon /></button>
    </div>
  )
}

function Loading({ title, children }) {
  return <div className="pcu-center" role="status"><i className="pcu-spin pcu-spin--mid" /><h3>{title}</h3>{children}</div>
}

// Kunwaring liveness scan: walang camera. Lumapit muna, tapos sunod-sunod na kulay pababa.
function Scan({ onDone, onCancel }) {
  const [hold, setHold] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => (hold ? onDone() : setHold(true)), hold ? 2200 : 2000)
    return () => clearTimeout(t)
  }, [hold])
  return (
    <div className={`pcu-scan${hold ? ' is-hold' : ''}`}>
      <button type="button" className="pcu-scan-x" aria-label="Cancel scan" onClick={onCancel}><XMarkIcon /></button>
      <span className="pcu-rec"><i />Rec</span>
      <div className="pcu-oval">
        <UserIcon />
        <strong role="status">{hold ? 'Hold still' : 'Move closer'}</strong>
        {!hold && <span className="pcu-meter"><i /></span>}
      </div>
    </div>
  )
}

function Result({ passed, form, onOk }) {
  const rows = passed
    ? [['Transaction No.', MOCK.transaction], ['PIN:', MOCK.pin], ['Last Name:', form.last], ['First Name:', form.first], ['Middle Name:', form.middle], ['Suffix:', form.suffix], ['Date of birth:', longDate(form.dob)], ['Sex:', MOCK.sex], ['YAKAP Clinic:', 'NOT YET ASSIGNED']]
    : [['Transaction No.', MOCK.failed]]
  return (
    <div className="pcu-result">
      <div className="pcu-marks">
        {(passed ? ['PhilHealth', 'PhilSys'] : ['PhilSys']).map((name) => (
          <div key={name}><span>{name}</span><i className={passed ? 'is-ok' : ''} role="img" aria-label={passed ? 'Passed' : 'Failed'}>{passed ? <CheckIcon strokeWidth={4} /> : <XMarkIcon strokeWidth={4} />}</i></div>
        ))}
      </div>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{k === 'Date of birth:' ? v : v.toUpperCase()}</dd></div>)}</dl>
      {!passed && <p className="pcu-warn"><span><b>Message:</b> Personal Information and Facial Biometrics did not match.</span><b>Result Code: 102</b></p>}
      <button type="button" className="pcu-btn" onClick={onOk}>OK</button>
    </div>
  )
}

export default function PcuModal({ onClose, mobile }) {
  const ref = useRef(null)
  const grab = useRef(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [session] = useState(() => crypto.randomUUID())
  const [step, setStep] = useState('terms')
  const [privacy, setPrivacy] = useState(false)
  const [consent, setConsent] = useState(false)
  const [form, setForm] = useState({ last: '', first: '', middle: '', suffix: '', dob: '' })
  const [noMiddle, setNoMiddle] = useState(false)
  const [tried, setTried] = useState(false)
  const [number, setNumber] = useState('')
  const [menu, setMenu] = useState(false)
  const [otp, setOtp] = useState('down')
  const [source, setSource] = useState('otp')
  const [result, setResult] = useState('expired')
  const [idType, setIdType] = useState('')
  const [files, setFiles] = useState({ front: false, back: false })
  const [attempt, setAttempt] = useState(0)
  const [face, setFace] = useState('passed')
  const [clinic, setClinic] = useState('')

  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])

  useEffect(() => {
    const next = { redirect: 'selfie', connect: face === 'down' ? 'down' : 'scan', analyzing: face === 'passed' ? 'validated' : 'nomatch', validated: 'match', sending: 'assigned', retry: 'otpdown', checking: source === 'otp' && otp === 'down' ? 'chooseid' : 'blocked' }[step]
    if (!next && step !== 'verifying') return
    const t = setTimeout(() => {
      if (next) return setStep(next)
      if (result !== 'ok') setAttempt((n) => Math.min(n + 1, 3))
      setStep(result === 'ok' ? 'verified' : 'error')
    }, step === 'verifying' ? 3200 : step === 'validated' ? 1500 : 2200)
    return () => clearTimeout(t)
  }, [step, result, source, otp, face])

  const otpStep = (next) => setStep(otp === 'down' ? 'otpdown' : next)
  const chooseAgain = () => { setIdType(''); setFiles({ front: false, back: false }); setStep('chooseid') }
  const replace = (side) => setFiles((f) => ({ ...f, [side]: Number(f[side]) + 1 }))
  const restart = () => { setAttempt(0); setClinic(''); setIdType(''); setFiles({ front: false, back: false }); setStep('terms'); setMenu(false) }
  const [errorTitle, errorText] = ERRORS[result] || ERRORS.expired

  const startDrag = (e) => {
    if (e.target.closest('button')) return
    grab.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const drag = (e) => {
    if (!grab.current) return
    const x = Math.min(Math.max(e.clientX, 40), window.innerWidth - 40)
    const y = Math.min(Math.max(e.clientY, 15), window.innerHeight - 15)
    setPos({ x: x - grab.current.x, y: y - grab.current.y })
  }
  const endDrag = () => { grab.current = null }

  const update = (key) => (v) => setForm((f) => ({ ...f, [key]: v }))
  const need = (key, label) => (tried && !form[key] ? `${label} is required` : '')
  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    const validDob = form.dob >= '1900-01-01' && form.dob <= new Date().toLocaleDateString('en-CA')
    if (form.last && form.first && (noMiddle || form.middle) && validDob) setStep('redirect')
  }

  const logo = <img className="pcu-logo" src={phcheck} alt="PhilHealth Check" />
  const foot = <img className="pcu-foot" src={phfooter} alt="" />
  const view = step === 'redirect' || step === 'validated' ? 'form' : step

  return createPortal(
    <dialog ref={ref} className="pcu" aria-label="PhilHealth Check Utility prototype"
      style={{ translate: `${pos.x}px ${pos.y}px` }}
      onClose={(e) => { e.stopPropagation(); onClose() }}>
      <div className="pcu-bar" onPointerDown={startDrag} onPointerMove={drag} onPointerUp={endDrag} onPointerCancel={endDrag}>
        <img src={ph} alt="" />
        <span>PhilHealth Check Utility (Prototype)</span>
        <MinusIcon /><StopIcon />
        <button type="button" aria-label="Close" onClick={onClose}><XMarkIcon /></button>
      </div>
      <div className="pcu-url">
        <button type="button" aria-label="Prototype scenarios" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <AdjustmentsHorizontalIcon />
        </button>
        <span>prototype-preview/{step === 'terms' ? `#verify_session=${session}` : step.endsWith('match') ? 'verification' : 'main'}</span>
        <ArrowDownTrayIcon />
      </div>

      {menu && <>
        <div className="pcu-shade" onClick={() => setMenu(false)} />
        <div className="pcu-menu">
          {[['Face liveness', FACE_OPTIONS, face, setFace], ['OTP', OTP_OPTIONS, otp, setOtp], ['Session check', SESSION_OPTIONS, source, setSource], ['ID check result', ID_OPTIONS, result, setResult]].map(([title, options, value, choose]) => (
            <div key={title} role="group" aria-label={title}>
              <small>{title}</small>
              {options.map(([key, label]) => (
                <button type="button" key={key} aria-pressed={key === value} onClick={() => { choose(key); setMenu(false) }}>
                  {label}{key === value && <CheckIcon />}
                </button>
              ))}
            </div>
          ))}
          <div><button type="button" onClick={restart}>Restart flow</button></div>
        </div>
      </>}

      <div className="pcu-body">
        <div className={`pcu-page${view.endsWith('match') ? ' is-result' : ''}`} key={view}>
          {view === 'terms' && <>
            {logo}
            <div className="pcu-terms">
              <label>
                <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
                <span>I acknowledge that I have read and agree to <a href="#privacy" onClick={(e) => e.preventDefault()}>PhilHealth's Data Privacy Statement and Data Privacy Policy</a>.</span>
              </label>
              <label>
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>By using PhilHealth Check, I expressly consent to provide my personal information such as my full name (First Name, Middle Name, Last Name, Suffix), date of birth, sex, and my facial biometrics for liveness check. I agree and expressly consent to disclose my personal data to third parties as part of PhilHealth's regular business operations and provisions of services.</span>
              </label>
            </div>
            <button type="button" className="pcu-btn" disabled={!(privacy && consent)} onClick={() => setStep('form')}>Next</button>
            {foot}
          </>}

          {view === 'form' && <>
            {logo}
            <form className="pcu-form" onSubmit={submit} noValidate>
              <Field label="Last Name" value={form.last} onChange={update('last')} error={need('last', 'Last Name')} />
              <Field label="First Name" value={form.first} onChange={update('first')} error={need('first', 'First Name')} />
              <label className="pcu-check">
                <input type="checkbox" checked={noMiddle} onChange={(e) => { setNoMiddle(e.target.checked); update('middle')('') }} />
                No Middle Name
              </label>
              <Field label="Middle Name" value={form.middle} disabled={noMiddle} onChange={update('middle')} error={noMiddle ? '' : need('middle', 'Middle Name')} />
              <Field label="Suffix" value={form.suffix} onChange={update('suffix')} />
              <Field label="Date of birth" type="date" min="1900-01-01" max={new Date().toLocaleDateString('en-CA')} value={form.dob} onChange={update('dob')} error={need('dob', 'Date of Birth') || (tried && (form.dob < '1900-01-01' || form.dob > new Date().toLocaleDateString('en-CA')) ? 'Enter a valid date of birth' : '')} />
              <button type="submit" className="pcu-btn">Take a Liveness Check</button>
            </form>
            {foot}
          </>}

          {view === 'connect' && (
            <div className="pcu-center" role="status">
              <i className="pcu-spin" />
              <h3>Connecting to Face Liveness...</h3>
              <p>Preparing secure AWS Rekognition biometric session</p>
            </div>
          )}

          {view === 'down' && (
            <div className="pcu-center">
              <div className="pcu-card">
                <h3 className="is-red">Face verification is unavailable</h3>
                <p>The service is down right now.<br />You can verify with a one-time PIN instead.</p>
                <button type="button" className="pcu-btn pcu-btn--blue" onClick={() => otpStep('mobile')}>Verify with OTP</button>
                <button type="button" className="pcu-btn pcu-btn--blueline" onClick={() => setStep('selfie')}>Try Again</button>
              </div>
            </div>
          )}

          {view === 'analyzing' && <Loading title="Verifying..." />}

          {(view === 'match' || view === 'nomatch') && <>
            {logo}
            <Result passed={view === 'match'} form={form} onOk={() => setStep(view === 'match' ? 'clinic' : 'failed')} />
            {foot}
          </>}

          {view === 'failed' && (
            <div className="pcu-card">
              <h3 className="is-red">Face verification failed</h3>
              <p>We could not verify your face.<br />You can verify with a one-time PIN instead.</p>
              <button type="button" className="pcu-btn pcu-btn--blue" onClick={() => otpStep('mobile')}>Verify with OTP</button>
              <button type="button" className="pcu-btn pcu-btn--blueline" onClick={() => setStep('selfie')}>Try Again</button>
            </div>
          )}

          {view === 'mobile' && <>
            {logo}
            <h3>Verify with OTP</h3>
            {mobile ? (
              <>
                <p>We will send a 6-digit code to</p>
                <strong>+63 9•• ••• ••{mobile.slice(-2)}</strong>
              </>
            ) : (
              <>
                <p>Enter your registered mobile number.<br />We will send a 6-digit code.</p>
                <Field label="Contact number" prefix="+63" placeholder="9XX XXX XXXX" inputMode="numeric" value={number}
                  onChange={(v) => setNumber(v.replace(/\D/g, '').slice(0, 10))} />
              </>
            )}
            <button type="button" className="pcu-btn" disabled={!mobile && !/^9\d{9}$/.test(number)} onClick={() => otpStep('code')}>Send Code</button>
            {foot}
          </>}

          {view === 'code' && <>{logo}<Code onVerify={() => (otp === 'down' ? setStep('otpdown') : setStep('clinic'))} />{foot}</>}

          {(view === 'otpdown' || view === 'retry') && (view === 'retry' ? <Loading title="Trying again..." /> : (
            <div className="pcu-card">
              <h3 className="is-red">OTP is unavailable</h3>
              <p>We cannot send or check codes right now.<br />You can verify by capturing your ID.</p>
              <button type="button" className="pcu-btn pcu-btn--blue" onClick={() => setStep('checking')}>Continue to ID capture</button>
              <button type="button" className="pcu-btn pcu-btn--blueline" onClick={() => setStep(otp === 'down' ? 'retry' : 'mobile')}>Try Again</button>
            </div>
          ))}

          {view === 'checking' && <Loading title="Checking your session..."><p>Confirming you came from OTP verification</p></Loading>}

          {view === 'blocked' && (
            <div className="pcu-card">
              <h3 className="is-red">You cannot capture your ID yet</h3>
              <p>We could not confirm that you came from OTP verification. Please start the verification again and complete the OTP step.</p>
              <div className="pcu-note">ID capture opens only when OTP is unavailable</div>
              <button type="button" className="pcu-btn pcu-btn--blue" onClick={restart}>Start verification again</button>
            </div>
          )}

          {view === 'chooseid' && (
            <div className="pcu-card">
              <h3>Choose a valid ID</h3>
              <p>Use any government-issued or valid ID that is not expired.</p>
              <Select value={idType} options={ID_TYPES} placeholder="Select ID type" onChange={setIdType} />
              <button type="button" className="pcu-btn" disabled={!idType} onClick={() => setStep('front')}>Continue to ID capture</button>
              <button type="button" className="pcu-btn pcu-btn--line" onClick={() => otpStep('mobile')}>Try Again</button>
            </div>
          )}

          {(view === 'front' || view === 'back') && (
            <Upload side={view} idType={idType} file={files[view]}
              onPick={() => setFiles((f) => ({ ...f, [view]: f[view] || 1 }))}
              onReplace={() => replace(view)}
              onNext={() => setStep(view === 'front' && !files.back ? 'back' : 'review')}
              onBack={() => setStep(view === 'front' ? 'chooseid' : 'front')} />
          )}

          {view === 'review' && (
            <div className="pcu-card">
              <h3>Check your files</h3>
              <p>{idType}</p>
              <FileRow side="front" version={files.front} onReplace={() => replace('front')} />
              <FileRow side="back" version={files.back} onReplace={() => replace('back')} />
              <button type="button" className="pcu-btn" onClick={() => setStep('verifying')}>Submit</button>
              <button type="button" className="pcu-btn pcu-btn--line" onClick={() => setStep('front')}>Change Front</button>
              <button type="button" className="pcu-btn pcu-btn--line" onClick={() => setStep('back')}>Change Back</button>
            </div>
          )}

          {view === 'verifying' && (
            <Loading title="Verifying your ID...">
              <div className="pcu-swap"><p>Checking ID</p><p>Matching Details</p></div>
              <p>Please keep this page open.</p>
            </Loading>
          )}

          {view === 'error' && (
            <div className="pcu-card">
              <h3 className="is-red">{errorTitle}</h3>
              <p>{errorText}</p>
              <strong>Attempt {attempt} of 3</strong>
              {attempt >= 3 ? (
                <button type="button" className="pcu-btn pcu-btn--blue" onClick={onClose}>Close</button>
              ) : result === 'rejected' ? (
                <button type="button" className="pcu-btn pcu-btn--blue" onClick={chooseAgain}>Use another ID</button>
              ) : result === 'mismatch' ? <>
                <button type="button" className="pcu-btn pcu-btn--blue" onClick={() => setStep('form')}>Check my details</button>
                <button type="button" className="pcu-btn pcu-btn--blueline" onClick={chooseAgain}>Use another ID</button>
              </> : <>
                <button type="button" className="pcu-btn pcu-btn--blue" onClick={() => { setFiles({ front: false, back: false }); setStep('front') }}>Continue to ID capture</button>
                <button type="button" className="pcu-btn pcu-btn--blueline" onClick={chooseAgain}>Try Again</button>
              </>}
            </div>
          )}

          {view === 'verified' && (
            <div className="pcu-card">
              <h3>ID verified</h3>
              <p>Your details match.</p>
              <button type="button" className="pcu-btn" onClick={() => setStep('clinic')}>Continue</button>
            </div>
          )}

          {view === 'clinic' && (
            <div className="pcu-card">
              <h3>Select your clinic</h3>
              <p>You are verified. Choose the clinic location to send.</p>
              <Select value={clinic} options={CLINICS} placeholder="Select clinic location" onChange={setClinic} />
              <button type="button" className="pcu-btn" disabled={!clinic} onClick={() => setStep('sending')}>Send clinic selection</button>
            </div>
          )}

          {view === 'sending' && <Loading title="Sending your selection..."><p>{clinic}</p></Loading>}

          {view === 'assigned' && (
            <div className="pcu-card">
              <h3>Clinic assigned</h3>
              <p>The patient is now assigned to {clinic}.</p>
              <button type="button" className="pcu-btn" onClick={onClose}>Done</button>
            </div>
          )}

          {view === 'selfie' && (
            <div className="pcu-selfie">
              <h3>Take Live Selfie</h3>
              <p>You will go through a face verification process to prove that you are a real person.</p>
              <div className="pcu-warn"><b>Photosensitivity warning</b>This check displays colored lights. Use caution if you are photosensitive.</div>
              <h4>Align your face and press Start Liveness to proceed</h4>
              <img src={pcin} alt="Good fit: face close, hijab is okay, enough lighting. Avoid: too far, cap, glasses." />
              <small>By proceeding, you allow the collection, use, and disclosure of your personal data for identity verification and safety purposes.</small>
              <button type="button" className="pcu-btn pcu-btn--blue" onClick={() => setStep('connect')}>Start Liveness</button>
            </div>
          )}
        </div>

        {step === 'scan' && <Scan onDone={() => setStep('analyzing')} onCancel={() => setStep('selfie')} />}

        {(step === 'redirect' || step === 'validated') && (
          <div className="pcu-veil" role="status">
            {step === 'redirect' ? (
              <div>
                <h2>Initializing...</h2>
                <p>Please wait while we validate your Information.</p>
                <i className="pcu-spin pcu-spin--big" />
              </div>
            ) : (
              <div>
                <i className="pcu-ok"><CheckIcon /></i>
                <h2>Validation Check</h2>
              </div>
            )}
          </div>
        )}
      </div>
    </dialog>,
    document.querySelector('.yk') || document.body,
  )
}