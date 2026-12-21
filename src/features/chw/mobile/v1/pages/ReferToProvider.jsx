import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { versionPath } from '@/registry'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import { StethoscopeIcon } from '@solar-icons/react/linear/stethoscope'
import { StarIcon } from '@solar-icons/react/bold/star'
import { UserIcon } from '@solar-icons/react/bold/user'
import { UsersGroupTwoRoundedIcon } from '@solar-icons/react/bold/users-group-two-rounded'
import confirmArt from '@/features/chw/_shared/assets/confirm.svg'
import errorArt from '@/features/chw/_shared/assets/error.svg'
import successArt from '@/features/chw/_shared/assets/success.svg'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { mockProviders } from '@/features/chw/_shared/mockData/providers'
import ProviderSearch from '@/features/chw/_shared/components/ProviderSearch/ProviderSearch'
import VitalsIntake from '@/features/chw/mobile/v1/components/VitalsIntake/VitalsIntake'
import AssessmentForm from '@/features/chw/mobile/v1/pages/AssessmentForm'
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

const ROLES = ['primary', 'secondary']
const ROLE_LABEL = { primary: 'Primary', secondary: 'Secondary' }
const ROLE_HINT = {
  primary: 'The main doctor handling this patient.',
  secondary: 'A backup doctor who can also see this patient.',
}

// Mock lang: palitan ng p.patientCount / p.yakapSlots galing sa API
const hash = (s) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 1000, 7)
// MOCK LANG: realistic na bilang para makita ang daan-daan / libo. Burahin kapag may API na.
const MOCK_LOAD = {
  p1: { patients: 88, slots: 9 },
  p2: { patients: 342, slots: 4 },
  p3: { patients: 1248, slots: 0 },
  p4: { patients: 2760, slots: 2 },
  p5: { patients: 12480, slots: 12 },
  p6: { patients: 126000, slots: 1 },
}

// 1,248 para sa libo; 125K pataas para hindi lumagpas sa column
const fmtCount = (n) => (n >= 100000
  ? new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
  : n.toLocaleString('en-US'))

const statsOf = (p) => {
  const h = hash(p.id)
  if (MOCK_LOAD[p.id]) return MOCK_LOAD[p.id]
  return {
    patients: p.patientCount ?? 20 + (h % 180),
    slots: p.yakapSlots ?? (h % 5 === 0 ? 0 : 1 + (h % 12)),
  }
}

function ProviderSheet({ provider, picks, byId, onAssign, onRemove, onClose }) {
  const { patients, slots } = statsOf(provider)
  const current = ROLES.find((r) => picks[r] === provider.id)
  const [role, setRole] = useState(current || (picks.primary ? 'secondary' : 'primary'))
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const full = slots === 0 && !current
  const replaced = picks[role] && picks[role] !== provider.id ? byId(picks[role]) : null

  const close = (after) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(() => { onClose(); after?.() }, reduce() ? 0 : 220)
  }
  const drag = useSheetDrag(() => close())

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet rp-sheet${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="rp-sheet-t">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <div className="rp-sheet__who">
          {provider.id === 'p1' && docIcon
            ? <img className="pl-avatar" src={docIcon} alt="" />
            : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><StethoscopeIcon size={24} /></span>}
          <div>
            <h2 id="rp-sheet-t">{provider.name}</h2>
            <p>{provider.address}</p>
          </div>
        </div>

        <dl className="rp-stats">
          <div>
            <dt>Current patients</dt>
            <dd><b className="pl-num" title={patients.toLocaleString('en-US')}>{fmtCount(patients)}</b><span>assigned now</span></dd>
          </div>
          <div className={slots === 0 ? 'is-full' : undefined}>
            <dt>YAKAP slots</dt>
            <dd>
              {slots === 0
                ? <><b className="pl-num">Full</b><span>No slots left</span></>
                : <><b className="pl-num">{slots}+</b><span>more can be assigned</span></>}
            </dd>
          </div>
        </dl>

        <div className="rp-assign">
          <span className="rp-eyebrow" id="rp-assign-l">Assign as</span>
          <div className="rp-seg" role="radiogroup" aria-labelledby="rp-assign-l" data-active={role === 'secondary' ? 1 : 0}>
            <span className="rp-seg__thumb" aria-hidden="true" />
            {ROLES.map((r) => (
              <button key={r} type="button" role="radio" aria-checked={role === r} disabled={full}
                className={`rp-seg__btn${role === r ? ' is-on' : ''}`} onClick={() => setRole(r)}>
                {ROLE_LABEL[r]}
              </button>
            ))}
          </div>
          {!full && <p className="rp-hint" key={role}>{ROLE_HINT[role]}</p>}
        </div>

        {full && <p className="rp-callout rp-callout--warn">No YAKAP slots left. This doctor can’t be assigned.</p>}
        {!full && replaced && <p className="rp-callout">This will replace <b>{replaced.name}</b> as {ROLE_LABEL[role]}.</p>}

        <button type="button" className="ap-btn ap-btn--primary" disabled={full} onClick={() => close(() => onAssign(provider.id, role))}>
          Assign as {ROLE_LABEL[role]}
        </button>
        {current
          ? <button type="button" className="ap-btn ap-btn--ghost" onClick={() => close(() => onRemove(provider.id))}>Remove</button>
          : <button type="button" className="ap-btn ap-btn--ghost" onClick={() => close()}>Cancel</button>}
      </div>
    </div>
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
  const [picks, setPicks] = useState({ primary: null, secondary: null })
  const [sheet, setSheet] = useState(null) // provider id
  const [form, setForm] = useState({})
  const [dlg, setDlg] = useState(null) // null | 'confirm' | 'success'
  const [dlgOut, setDlgOut] = useState(false)
  const [sending, setSending] = useState(false)
  const [leaving, setLeaving] = useState(false)

  const byId = (id) => mockProviders.find((p) => p.id === id)
  const names = ROLES.map((r) => byId(picks[r])?.name).filter(Boolean).join(' and ')
  const assign = (id, role) => setPicks((s) => {
    const next = { ...s }
    ROLES.forEach((r) => { if (next[r] === id) next[r] = null })
    next[role] = id
    return next
  })
  const unassign = (id) => setPicks((s) => ({
    primary: s.primary === id ? null : s.primary,
    secondary: s.secondary === id ? null : s.secondary,
  }))
  const locations = [...new Set(mockProviders.map((p) => p.location))].sort()
  const patientForDetails = patient && form.allergies
    ? { ...patient, allergies: form.allergies.filter((item) => item !== 'None') }
    : patient
  const changeLocation = (value) => {
    setLocation(value)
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
      text: <>The patient&apos;s vitals and assessment will be sent to <b>{names}</b>.</>,
      ok: 'Yes, Send', cancel: 'Cancel',
    },
    success: {
      title: 'Referral Sent!',
      text: <>The records were sent to <b>{names}</b>.</>,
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
              <ul className="pl-list rp-pick-list" aria-label="Providers">
                {results.map((p, i) => {
                  const role = ROLES.find((r) => picks[r] === p.id)
                  const on = !!role
                  const image = p.id === 'p1' ? docIcon : null
                  return (
                    <li key={p.id} style={{ '--i': i }}>
                      <button type="button" aria-haspopup="dialog" className={`pl-row rp-pick${on ? ' is-on' : ''}${role ? ` is-${role}` : ''}`} onClick={() => setSheet(p.id)}>
                        <span className="pl-row__top">
                          {image
                            ? <img className="pl-avatar" src={image} alt="" />
                            : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><StethoscopeIcon size={22} /></span>}
                          <span className="pl-row__id">
                            <strong>{p.name}</strong>
                            <span className="pl-row__meta">
                              <span className="pl-tag pl-tag--slate pl-num">
                                <UsersGroupTwoRoundedIcon size={12} aria-hidden="true" />
                                {fmtCount(statsOf(p).patients)} {statsOf(p).patients === 1 ? 'patient' : 'patients'}
                              </span>
                              {role && (
                                <span className={`pl-tag pl-tag--${role === 'primary' ? 'sky' : 'lime'}`}>
                                  {role === 'primary'
                                    ? <StarIcon size={12} aria-hidden="true" />
                                    : <UserIcon size={12} aria-hidden="true" />}
                                  {ROLE_LABEL[role]}
                                </span>
                              )}
                            </span>
                            <span className="pl-row__sub">{p.address}</span>
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
                {!results.length && <li className="pl-empty">No providers match your search or filters.</li>}
              </ul>
            </div>
            <footer className="ap-actions">
              <button type="button" className="ap-btn ap-btn--primary rp-cta" disabled={!picks.primary} aria-disabled={!picks.primary} onClick={() => picks.primary && setStep('assess')}>Continue</button>
            </footer>
            {sheet && !dlg && (
              <ProviderSheet key={sheet} provider={byId(sheet)} picks={picks} byId={byId}
                onAssign={assign} onRemove={unassign} onClose={() => setSheet(null)} />
            )}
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