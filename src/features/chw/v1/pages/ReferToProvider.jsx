import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { versionPath } from '../../versionPath'
import SOLAR from './solarIcons'
import { StethoscopeIcon } from '@solar-icons/react/linear/stethoscope'
import { Dialog } from './AddPatient'
import VitalsIntake from './vitals/VitalsIntake'
import AssessmentForm from './AssessmentForm'
import './AddPatient.css'
import './ReferToProvider.css'

// Ilagay ang doctor photo sa src/assets/doc.svg
const docIcon = Object.values(import.meta.glob('../../assets/doc.svg', { eager: true, query: '?url', import: 'default' }))[0]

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
const TITLES = { vitals: 'Vitals Intake', select: 'Refer to Provider', assess: 'Assessment' }

export default function ReferToProvider() {
  const navigate = useNavigate()
  const timers = useRef([])
  const [step, setStep] = useState('vitals') // 'vitals' | 'select' | 'assess'
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(null)
  const [form, setForm] = useState({})
  const [dlg, setDlg] = useState(null) // null | 'confirm' | 'success'
  const [dlgOut, setDlgOut] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const provider = PROVIDERS.find((p) => p.id === picked)
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PROVIDERS.filter((p) => !q || p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q))
  }, [query])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const leave = () => {
    setLeaving(true)
    timers.current.push(setTimeout(() => navigate(versionPath('/patients'), { replace: true }), reduce() ? 0 : 340))
  }
  const back = () => {
    if (leaving || dlg) return
    if (step === 'assess') return setStep('select')
    if (step === 'select') return setStep('vitals')
    leave()
  }
  const closeDlg = (after) => {
    setDlgOut(true)
    timers.current.push(setTimeout(() => { setDlg(null); setDlgOut(false); after?.() }, reduce() ? 0 : 220))
  }

  const DLG = {
    confirm: {
      title: 'Send Referral?',
      text: <>The patient&apos;s vitals and assessment will be sent to <b>{provider?.name}</b>.</>,
      ok: 'Yes, Send', cancel: 'Cancel',
      onOk: () => closeDlg(() => setDlg('success')),
      onCancel: () => closeDlg(),
    },
    success: {
      title: 'Referral Sent!',
      text: <>The records were sent to <b>{provider?.name}</b>.</>,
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
          <h1 id="rp-title">{TITLES[step]}</h1>
          <span className="pl-topbar__spacer" />
        </header>

        {step === 'vitals' && <VitalsIntake onDone={() => setStep('select')} />}

        {step === 'select' && (
          <>
            <div className="rp-body" key="select">
              <div className="rp-head">
                <h2>Select a Provider</h2>
                <p>Choose who to send the patient&apos;s assessment and records.</p>
              </div>
<label className="pl-search rp-search">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                <input type="search" value={query} placeholder="Search provider or address..." aria-label="Search providers" onChange={(e) => setQuery(e.target.value)} />
              </label>
              <ul className="pl-list rp-pick-list" role="radiogroup" aria-label="Providers">
                {results.map((p, i) => {
                  const on = picked === p.id
                  return (
                    <li key={p.id} style={{ '--i': i }}>
                      <button type="button" role="radio" aria-checked={on} className={`pl-row rp-pick${on ? ' is-on' : ''}`} onClick={() => setPicked(p.id)}>
                        <span className="pl-row__top">
                          {p.id === 'p1' && docIcon
                            ? <img className="pl-avatar" src={docIcon} alt="" />
                            : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><StethoscopeIcon size={30} /></span>}
                          <span className="pl-row__id">
                            <strong>{p.name}</strong>
                            <span className="pl-row__sub">{p.address}</span>
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
                {!results.length && <li className="pl-empty">No providers match your search.</li>}
              </ul>
            </div>
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--primary rp-cta" disabled={!picked} aria-disabled={!picked} onClick={() => picked && setStep('assess')}>Continue</button>
            </footer>
          </>
        )}

        {step === 'assess' && (
          <AssessmentForm values={form} onChange={(k, v) => setForm((f) => ({ ...f, [k]: v }))}
            onBack={back} onProceed={() => setDlg('confirm')} />
        )}

        {dlg && <Dialog key={dlg} kind={dlg} out={dlgOut} {...DLG[dlg]} />}
      </section>
    </div>
  )
}