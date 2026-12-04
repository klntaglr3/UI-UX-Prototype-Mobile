import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SOLAR from './solarIcons'
import { CheckMark, Dialog } from './AddPatient'
import VitalsIntake from './vitals/VitalsIntake'
import './AddPatient.css'
import './ReferToProvider.css'

// Mock data galing sa reference flow. Palitan ng totoong listahan.
const PROVIDERS = [
  { id: 'p1', name: 'Dr. Life On', address: 'Buhangin, Davao City, DAS 8000' },
  { id: 'p2', name: 'Dr. Charisse Gonzalez', address: '156 Sample St, Mabini, DOR 8807' },
  { id: 'p3', name: 'Dr. Rowena Santos', address: '123 Sample St, Malalag, DAS 8010' },
]

const TIPS = [
  'Cover the camera lens and flash completely.',
  'Make sure your hands are warm before starting.',
  'Stay relaxed and avoid applying too much pressure.',
  'Hold still until scanning is complete.',
]

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const Icon = ({ name, size = 18, className }) => (
  <svg className={className} aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOLAR[name] }} />
)

export default function ReferToProvider() {
  const navigate = useNavigate()
  const timers = useRef([])
  const [step, setStep] = useState('select') // 'select' | 'vitals'
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(null)
  const [dlg, setDlg] = useState(null) // null | 'confirm' | 'success'
  const [dlgOut, setDlgOut] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [scan, setScan] = useState('idle') // 'idle' | 'scanning'
  const [progress, setProgress] = useState(0)

  const provider = PROVIDERS.find((p) => p.id === picked)
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PROVIDERS.filter((p) => !q || p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q))
  }, [query])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  useEffect(() => {
    if (scan !== 'scanning') return
    const t = setInterval(() => setProgress((p) => Math.min(100, p + 4)), 140)
    return () => clearInterval(t)
  }, [scan])
  useEffect(() => {
    if (scan === 'scanning' && progress >= 100) { setScan('idle'); setDlg('success') }
  }, [progress, scan])

  const leave = () => {
    setLeaving(true)
    timers.current.push(setTimeout(() => navigate('/patients', { replace: true }), reduce() ? 0 : 340))
  }
  const back = () => {
    if (leaving || dlg || scan === 'scanning') return
    if (step === 'vitals') { setStep('select'); setProgress(0); return }
    leave()
  }
  const closeDlg = (after) => {
    setDlgOut(true)
    timers.current.push(setTimeout(() => { setDlg(null); setDlgOut(false); after?.() }, reduce() ? 0 : 220))
  }

  const DLG = {
    confirm: {
      title: 'Confirm Referral',
      text: <>This patient&apos;s vitals and assessment records will be forwarded to <b>{provider?.name}</b>. Proceed to Vitals?</>,
      ok: 'Proceed', cancel: 'Cancel',
      onOk: () => closeDlg(() => { setStep('vitals'); setProgress(0) }),
      onCancel: () => closeDlg(),
    },
    success: {
      title: 'Vitals Recorded!',
      text: <>Vitals were saved and the referral to <b>{provider?.name}</b> has been sent.</>,
      ok: 'Got It!',
      onOk: () => closeDlg(leave),
    },
  }

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="rp-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={back}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="rp-title">{step === 'select' ? 'Refer to Provider' : 'Vitals Intake'}</h1>
          <span className="pl-topbar__spacer" />
        </header>

        {step === 'select' ? (
          <>
            <div className="rp-body" key="select">
              <div className="rp-head">
                <h2>Select a Provider</h2>
                <p>Choose who to send the patient&apos;s assessment and records.</p>
              </div>
              <label className="pl-search rp-search">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                <input type="search" value={query} placeholder="Search by name or specialty..." aria-label="Search providers" onChange={(e) => setQuery(e.target.value)} />
              </label>
              <ul className="rp-list" role="radiogroup" aria-label="Providers">
                {results.map((p, i) => {
                  const on = picked === p.id
                  return (
                    <li key={p.id} style={{ '--i': i }}>
                      <button type="button" role="radio" aria-checked={on} className={`rp-row${on ? ' is-on' : ''}`} onClick={() => setPicked(p.id)}>
                        <span className="rp-row__avatar"><Icon name="user" size={22} /></span>
                        <span className="rp-row__txt"><strong>{p.name}</strong><small>{p.address}</small></span>
                        {on && <CheckMark />}
                      </button>
                    </li>
                  )
                })}
                {!results.length && <li className="pl-empty">No providers match your search.</li>}
              </ul>
            </div>
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--primary rp-cta" disabled={!picked} onClick={() => setDlg('confirm')}>Continue</button>
            </footer>
          </>
        ) : (
          <>
            <VitalsIntake key="vitals" onDone={() => setDlg('success')} />
          </>
        )}

        {dlg && <Dialog key={dlg} kind={dlg} out={dlgOut} {...DLG[dlg]} />}
      </section>
    </div>
  )
}