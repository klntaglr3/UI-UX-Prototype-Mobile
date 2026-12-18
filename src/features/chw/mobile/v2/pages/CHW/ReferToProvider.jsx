import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { versionPath } from '@/registry'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import { StethoscopeIcon } from '@solar-icons/react/linear/stethoscope'
import confirmArt from '@/features/chw/_shared/assets/confirm.svg'
import errorArt from '@/features/chw/_shared/assets/error.svg'
import successArt from '@/features/chw/_shared/assets/success.svg'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { mockProviders } from '@/features/chw/_shared/mockData/providers'
import ProviderSearch from '@/features/chw/_shared/components/ProviderSearch/ProviderSearch'
import VitalsIntake from '@/features/chw/mobile/v2/components/VitalsIntake/VitalsIntake'
import AssessmentForm from './AssessmentForm'
import './AddPatient.css'
import './ReferToProvider.css'

const docIcon = Object.values(import.meta.glob('@/features/chw/_shared/assets/doc.svg', { eager: true, query: '?url', import: 'default' }))[0]

const TIPS = [
  'Cover the camera lens and flash completely.',
  'Make sure your hands are warm before starting.',
  'Stay relaxed and avoid applying too much pressure.',
  'Hold still until scanning is complete.',
]

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const Icon = (props) => <SolarIcon focusable={false} {...props} />
const ART = { confirm: confirmArt, discard: errorArt, success: successArt }
const TITLES = { vitals: 'Vitals Intake', select: 'Refer to Provider', assess: 'Assessment' }

function CheckMark() {
  return (
    <svg className="ap-checkmark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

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

export default function ReferToProvider() {
  const navigate = useNavigate()
  const route = useLocation()
  const patient = route.state?.patient
  const timers = useRef([])
  const [step, setStep] = useState('vitals') // 'vitals' | 'select' | 'assess'
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [picked, setPicked] = useState(null)
  const [form, setForm] = useState({})
  const [dlg, setDlg] = useState(null) // null | 'confirm' | 'success'
  const [dlgOut, setDlgOut] = useState(false)
  const [sending, setSending] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const provider = mockProviders.find((p) => p.id === picked)
  const locations = [...new Set(mockProviders.map((p) => p.location))].sort()
  const patientForDetails = patient && form.allergies
    ? { ...patient, allergies: form.allergies.filter((item) => item !== 'None') }
    : patient
  const changeLocation = (value) => {
    setLocation(value)
    if (value && provider?.location !== value) setPicked(null)
  }
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return mockProviders.filter((p) =>
      (!q || p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q)) &&
      (!location || p.location === location)
    )
  }, [query, location])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const leave = () => {
    setLeaving(true)
    timers.current.push(setTimeout(() => navigate(versionPath('/patients'), { replace: true }), reduce() ? 0 : 340))
  }
  const back = () => {
    if (leaving || dlg) return
    if (step === 'assess') return setStep('select')
    if (step === 'select') return setStep('vitals')
    setDlg('discard')
  }
  const closeDlg = (after) => {
    setDlgOut(true)
    timers.current.push(setTimeout(() => { setDlg(null); setDlgOut(false); after?.() }, reduce() ? 0 : 220))
  }
  const sendReferral = () => {
    if (sending) return
    setSending(true)
    timers.current.push(setTimeout(() => {
      setSending(false)
      closeDlg(() => setDlg('success'))
    }, 700))
  }
  const goToSuccessDestination = (path, includePatient = false) => closeDlg(() => {
    setLeaving(true)
    timers.current.push(setTimeout(() => {
      const options = { replace: true }
      if (includePatient && patientForDetails) options.state = { patient: patientForDetails }
      navigate(versionPath(path), options)
    }, reduce() ? 0 : 340))
  })

  const DLG = {
    discard: {
      title: 'Leave Vitals Intake?',
      text: 'The current vitals measurement will be ended.',
      ok: 'Yes, Leave',
      okTone: 'danger-solid',
      cancel: 'Stay',
    },
    confirm: {
      title: 'Send Referral?',
      text: <>The patient&apos;s vitals and assessment will be sent to <b>{provider?.name}</b>.</>,
      ok: 'Yes, Send', cancel: 'Cancel',
    },
    success: {
      title: 'Referral Sent!',
      text: <>The records were sent to <b>{provider?.name}</b>.</>,
      ok: 'Go to Patient Details',
      cancel: 'Add Another Patient',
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
              <ProviderSearch query={query} onQueryChange={setQuery} location={location} onLocationChange={changeLocation} locations={locations} />
              <ul className="rp-list" role="radiogroup" aria-label="Providers">
                {results.map((p, i) => {
                  const on = picked === p.id
                  const image = p.id === 'p1' ? docIcon : null
                  return (
                    <li key={p.id} style={{ '--i': i }}>
                      <button type="button" role="radio" aria-checked={on} className={`rp-row${on ? ' is-on' : ''}`} onClick={() => setPicked(p.id)}>
                        {image
                          ? <img className="rp-row__avatar rp-row__avatar--image" src={image} alt="" />
                          : <span className="rp-row__avatar"><StethoscopeIcon size={22} aria-hidden="true" /></span>}
                        <span className="rp-row__txt"><strong>{p.name}</strong><small>{p.address}</small></span>
                        {on && <CheckMark />}
                      </button>
                    </li>
                  )
                })}
                {!results.length && <li className="pl-empty">No providers match your search or filters.</li>}
              </ul>
            </div>
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--primary rp-cta" disabled={!picked} onClick={() => setStep('assess')}>Continue</button>
            </footer>
          </>
        )}

        {step === 'assess' && (
          <AssessmentForm values={form} onChange={(k, v) => setForm((f) => ({ ...f, [k]: v }))}
            onBack={back} onProceed={() => setDlg('confirm')} />
        )}

        {dlg && (
          <ConfirmSheet
            key={dlg}
            kind={dlg}
            out={dlgOut}
            busy={dlg === 'confirm' && sending}
            busyLabel="Sending…"
            closeOnScrim={dlg !== 'success' && (dlg !== 'confirm' || !sending)}
            onOk={dlg === 'discard' ? () => closeDlg(leave) : dlg === 'confirm' ? sendReferral : () => goToSuccessDestination('/patients/details', true)}
            onCancel={dlg === 'discard' ? () => closeDlg() : dlg === 'confirm' ? () => !sending && closeDlg() : () => goToSuccessDestination('/patients/new')}
            {...DLG[dlg]}
          />
        )}
      </section>
    </div>
  )
}