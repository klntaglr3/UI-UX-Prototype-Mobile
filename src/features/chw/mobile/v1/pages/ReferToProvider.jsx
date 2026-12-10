import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { versionPath } from '@/registry'
import SOLAR from '@/features/chw/_shared/components/solarIcons'
import { StethoscopeIcon } from '@solar-icons/react/linear/stethoscope'
import { CheckMark, Dialog } from './AddPatient'
import { mockProviders } from '@/features/chw/_shared/mockData/providers'
import ProviderSearch from '@/features/chw/_shared/components/ProviderSearch/ProviderSearch'
import VitalsIntake from '../components/vitals/VitalsIntake'
import AssessmentForm from '../components/AssessmentForm'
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

const Icon = ({ name, size = 18, className }) => (
  <svg className={className} aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOLAR[name] }} />
)
const TITLES = { vitals: 'Vitals Intake', select: 'Refer to Provider', assess: 'Assessment' }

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
    leave()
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
              <ul className="pl-list rp-pick-list" role="radiogroup" aria-label="Providers">
                {results.map((p, i) => {
                  const on = picked === p.id
                  const image = p.id === 'p1' ? docIcon : null
                  return (
                    <li key={p.id} style={{ '--i': i }}>
                      <button type="button" role="radio" aria-checked={on} className={`pl-row rp-pick${on ? ' is-on' : ''}`} onClick={() => setPicked(p.id)}>
                        <span className="pl-row__top">
                          {image
                            ? <img className="pl-avatar" src={image} alt="" />
                            : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><StethoscopeIcon size={22} /></span>}
                          <span className="pl-row__id">
                            <strong>{p.name}</strong>
                            <span className="pl-row__sub">{p.address}</span>
                          </span>
                        </span>
                        {on && <CheckMark />}
                      </button>
                    </li>
                  )
                })}
                {!results.length && <li className="pl-empty">No providers match your search or filters.</li>}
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

        {dlg && (
          <Dialog
            key={dlg}
            kind={dlg}
            out={dlgOut}
            busy={dlg === 'confirm' && sending}
            busyLabel="Sending…"
            closeOnScrim={dlg === 'confirm' && !sending}
            onOk={dlg === 'confirm' ? sendReferral : () => goToSuccessDestination('/patients/details', true)}
            onCancel={dlg === 'confirm' ? () => !sending && closeDlg() : () => goToSuccessDestination('/patients/new')}
            {...DLG[dlg]}
          />
        )}
      </section>
    </div>
  )
}