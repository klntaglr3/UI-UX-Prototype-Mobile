import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SOLAR from '@/assets/solarIcons'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { BellIcon } from '@solar-icons/react/linear/bell'
import { RefreshIcon } from '@solar-icons/react/bold/refresh'
import BottomNav from '@/features/chw/mobile/v1/components/BottomNav/BottomNav'
import SyncBanner from '@/features/chw/mobile/v1/components/SyncBanner/SyncBanner'
import { toggleSimulatedOffline } from '@/features/chw/_shared/hooks/useOfflineSync'
import { versionPath } from '@/registry'
import '@flaticon/flaticon-uicons/css/solid/rounded.css'
import '@flaticon/flaticon-uicons/css/regular/straight.css'
import patientPhoto from '@/features/chw/_shared/assets/patient-photo.jpg'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { LockKeyholeIcon } from '@solar-icons/react/linear/lock-keyhole'
import './PatientList.css'
import './AddPatient.css'
import Liveness from './Liveness'
import './Home.css'

function Toast({ message }) {
  return <div className="pl-toast" role="status">{message}</div>
}

const asset = (m) => Object.values(m)[0]
const A = {
  avatar: asset(import.meta.glob('@/features/chw/_shared/assets/doc.svg', { eager: true, query: '?url', import: 'default' })), // user (pansamantala)
  logo: asset(import.meta.glob('@/features/chw/_shared/assets/facility.svg', { eager: true, query: '?url', import: 'default' })),
  folder: asset(import.meta.glob('@/features/chw/mobile/v1/assets/folder.svg', { eager: true, query: '?url', import: 'default' })),
  heart: asset(import.meta.glob('@/features/chw/_shared/assets/surveys.svg', { eager: true, query: '?url', import: 'default' })),
  house: asset(import.meta.glob('@/features/chw/_shared/assets/household.svg', { eager: true, query: '?url', import: 'default' })),
  chw: asset(import.meta.glob('@/features/chw/_shared/assets/cwh.svg', { eager: true, query: '?url', import: 'default' })),
  ciba: asset(import.meta.glob('@/features/chw/_shared/assets/CIBA.svg', { eager: true, query: '?url', import: 'default' })),
  pcu: asset(import.meta.glob(['@/features/chw/_shared/assets/pcu.svg', '@/features/chw/mobile/v1/assets/pcu.svg'], { eager: true, query: '?url', import: 'default' })),
  offline: asset(import.meta.glob(['@/features/chw/_shared/assets/offline.svg', '@/features/chw/mobile/v1/assets/offline.svg'], { eager: true, query: '?url', import: 'default' })),
  pmrf: asset(import.meta.glob(['@/features/chw/_shared/assets/pmrf.svg', '@/features/chw/mobile/v1/assets/pmrf.svg'], { eager: true, query: '?url', import: 'default' })),
}

const USER = { name: 'David' }

const TILES = [
  { key: 'pulso', label: 'Pulso ng Masa', img: A.heart, fallback: <svg width="44" height="44" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOLAR.heartPulseBold }} /> },
  { key: 'households', label: 'My Households', img: A.house, fallback: <i className="fi fi-sr-house-chimney" /> },
  { key: 'chw', label: 'My Patients', img: A.chw, fallback: <i className="fi fi-sr-people-roof" /> },
  { key: 'pmrf', label: 'PMRF Generation', img: A.pmrf, fallback: <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg> },
  { key: 'liveness', label: 'Liveness Check', img: A.pcu, fallback: <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2" /><circle cx="12" cy="10.5" r="3" /><path d="M7 17c1-2.2 2.9-3.2 5-3.2s4 1 5 3.2" /></svg> },
  { key: 'offline', label: 'Offline Sync', img: A.offline, fallback: <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18M8.5 5.6A6 6 0 0 1 17 9a4 4 0 0 1 3 6.4M6 18a4 4 0 0 1-.6-7.9" /></svg> },
]

// Palitan ng totoong contact ng sales/support
const CONTACT = 'sales@enov8tive.com'

// Sample lang: palitan ng 3 pinakahuling na-conduct na pasyente (pinakabago muna)
const phIcon = asset(import.meta.glob('@/features/chw/_shared/assets/ph.svg', { eager: true, query: '?url', import: 'default' }))

const RECENT = [
  { mrn: 'MR-00128', name: 'Dangca, Gehlee', sex: 'Female', age: 43, photo: patientPhoto, detail: true, tags: [{ label: 'Philhealth', color: 'lime' }], extra: 4 },
  { mrn: 'MR-00443', name: 'Santos, Maria', sex: 'Female', age: 21, tags: [{ label: 'Philhealth', color: 'lime' }], extra: 0 },
  { mrn: 'MR-00066', name: 'Lim, Rafael', sex: 'Male', age: 32, tags: [], extra: 0 },
]

// Kapareho ng Avatar sa PatientList: may photo kung meron, user icon kung wala
function Avatar({ patient }) {
  return patient.photo
    ? <img className="pl-avatar" src={patient.photo} alt="" />
    : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>
}

function RecentSheet({ onClose, onPick }) {
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const close = (after) => {
    if (timer.current) return
    setOut(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220
    timer.current = setTimeout(() => { onClose(); after?.() }, wait)
  }
  const drag = useSheetDrag(() => close())
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet ap-sheet--pick${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="hm-rc-t">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <div className="ap-sheet__head">
          <h2 id="hm-rc-t">Recently conducted</h2>
          <button type="button" className="pl-round ap-sheet__x" aria-label="Close" onClick={() => close()}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <ul className="pl-list hm-rc-list">
          {RECENT.map((p, i) => (
            <li key={p.mrn} style={{ '--i': i }}>
              <button type="button" className="pl-row" onClick={() => close(() => onPick(p))}>
                <span className="pl-row__top">
                  <Avatar patient={p} />
                  <span className="pl-row__id">
                    <span className="pl-row__name"><strong>{p.name}</strong></span>
                    <span className="pl-row__meta">
                      <span className="pl-tag pl-tag--mrn">{p.mrn}</span>
                      {p.tags.map((t) => (
                        <span key={t.label} className={`pl-tag pl-tag--${t.color}`}>
                          {t.label === 'Philhealth' && phIcon && <img className="pl-tagicon" src={phIcon} alt="" />}
                          <span className="pl-tag__txt">{t.label}</span>
                        </span>
                      ))}
                      {p.extra > 0 && <span className="pl-tag pl-tag--more">+{p.extra}</span>}
                    </span>
                    <span className="pl-row__sub">{p.sex} · <span className="pl-num">{p.age} yrs old</span></span>
                  </span>
                  <Icon name="right" size={16} className="pl-row__chev" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const PREMIUM = {
  pulso: {
    title: 'Pulso ng Masa',
    headline: 'Know what your community needs',
    text: 'Turn quick household surveys into health insights for your barangay.',
  },
  households: {
    title: 'My Households',
    headline: 'See every family in one place',
    text: 'View members, visits, and health risks at a glance.',
  },
}

function LockSheet({ item, art, onClose, onContact }) {
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const close = (after) => {
    if (timer.current) return
    setOut(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220
    timer.current = setTimeout(() => { onClose(); after?.() }, wait)
  }
  const drag = useSheetDrag(() => close())
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet hm-lk${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="hm-lock-t" aria-describedby="hm-lock-d">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <div className="hm-lk__body">
          {art && <img className="hm-lk__art" src={art} alt="" />}
          <span className="pl-tag pl-tag--slate">
            <LockKeyholeIcon size={14} aria-hidden="true" />
            Paid plan
          </span>
          <h2 id="hm-lock-t">{item.title}</h2>
          <div id="hm-lock-d" className="hm-lk__copy">
            <p className="hm-lk__lead">{item.headline}.</p>
            <p className="hm-lk__text">{item.text}</p>
          </div>
        </div>

        <div className="hm-lk__actions">
          <button type="button" className="ap-btn ap-btn--primary" onClick={() => close(onContact)}>Talk to our team</button>
          <button type="button" className="ap-btn ap-btn--ghost" onClick={() => close()}>Maybe later</button>
        </div>
      </div>
    </div>
  )
}

const LIVENESS_STEPS = [
  { title: 'Choose the patient', text: 'Select them from the list.' },
  { title: 'Record 3 short videos', text: 'About 25 seconds each, using the front camera.' },
  { title: 'Guide the patient', text: 'Ask them to follow the on-screen prompts.' },
]

const LIVENESS_DATA = [
  { term: 'Collected', text: 'Patient’s name, birthdate, and 3 face videos. No audio.' },
  { term: 'Used for', text: 'Only to confirm the patient is a real person.' },
  { term: 'Patient’s control', text: 'They can watch each video before sending, or retake it.' },
]

function DisclaimerSheet({ onClose, onAgree }) {
  const [agreed, setAgreed] = useState(false)
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const close = (after) => {
    if (timer.current) return
    setOut(true)
    const wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220
    timer.current = setTimeout(() => { onClose(); after?.() }, wait)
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
      <div className={`ap-sheet ap-sheet--pick hm-lv${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="hm-lv-t">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <div className="ap-sheet__head">
          <h2 id="hm-lv-t">Before we start</h2>
          <button type="button" className="pl-round ap-sheet__x" aria-label="Close" onClick={() => close()}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <div className="hm-lv__body">
          <section className="hm-lv__group" aria-labelledby="hm-lv-how">
            <h3 className="hm-eyebrow" id="hm-lv-how">How it works</h3>
            <ol className="hm-steps">
              {LIVENESS_STEPS.map((s, i) => (
                <li key={s.title}>
                  <b className="pl-num" aria-hidden="true">{i + 1}</b>
                  <span className="hm-steps__txt"><strong>{s.title}</strong><span>{s.text}</span></span>
                </li>
              ))}
            </ol>
          </section>

          <section className="hm-lv__group" aria-labelledby="hm-lv-data">
            <h3 className="hm-eyebrow" id="hm-lv-data">Patient information</h3>
            <dl className="hm-facts">
              {LIVENESS_DATA.map((d) => (
                <div key={d.term}><dt>{d.term}</dt><dd>{d.text}</dd></div>
              ))}
            </dl>
          </section>
        </div>

        <div className="hm-lv__actions">
          <div className="cg hm-lv__consent" role="group" aria-label="Consent" style={{ '--cols': 1 }}>
            <label className={`cg__opt${agreed ? ' is-on' : ''}`}>
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span className="cg__txt">The patient agrees to a face video recording and to sharing their name and birthdate.</span>
              <span className="cg__box" aria-hidden="true" />
            </label>
          </div>
          <button type="button" className="ap-btn ap-btn--primary" disabled={!agreed} onClick={() => close(onAgree)}>Continue</button>
        </div>
      </div>
    </div>
  )
}

export default function Home({ overlay }) {
  const navigate = useNavigate()
  const timer = useRef(null)
  const [toast, setToast] = useState(null)
  const [syncing, setSyncing] = useState(false)
  const [locked, setLocked] = useState(null)
  const [liveness, setLiveness] = useState(false)
  const [liveCheck, setLiveCheck] = useState(false)
  const [recent, setRecent] = useState(false)

  useEffect(() => () => clearTimeout(timer.current), [])

  const say = (message) => {
    clearTimeout(timer.current)
    setToast({ message, id: Date.now() })
    timer.current = setTimeout(() => setToast(null), 3000)
  }
  const sync = () => {
    if (syncing) return
    setSyncing(true)
    setTimeout(() => { setSyncing(false); say('Everything is up to date') }, 1200)
  }
  const openTile = (key) => {
    if (PREMIUM[key]) return setLocked(key)
    if (key === 'liveness') return setLiveness(true)
    if (key === 'chw') return navigate(versionPath('/patients'))
    if (key === 'pmrf') return say('PMRF Generation: not connected yet')
    if (key === 'offline') return say(toggleSimulatedOffline() ? 'Test: offline mode ON' : 'Test: back online')
    say('Not connected yet')
  }
  const onNav = (label) => {
    if (label === 'Home') return
    if (label === 'Patients') return navigate(versionPath('/patients'))
    if (label === 'Home') return
    say(`${label}: not connected yet`)
  }

  return (
    <div className="pl-screen hm-screen">
      <SyncBanner top={12} />
      <main className="hm-main">
        <header className="hm-hero">
<svg className="hm-hero__waves" viewBox="0 0 857 445" preserveAspectRatio="none" aria-hidden="true">
  <path className="w1" d="M0 60C120 52 220 75 330 112C470 160 580 205 680 222C760 235 820 238 857 235V445H0Z" />
  <path className="w2" d="M0 163C90 158 160 185 260 222C360 258 440 290 500 290C580 290 630 255 665 220C720 160 790 60 857 20V445H0Z" />
  <path className="w3" d="M50 445C120 400 200 378 285 378C380 378 450 410 530 445Z" />
</svg>
          <div className="hm-hero__row">
            <span className="hm-avatar">
              {A.avatar ? <img src={A.avatar} alt="" /> : <svg width="26" height="26" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOLAR.userBold }} />}
            </span>
            <h1 className="hm-hello"><span>Welcome back,</span><b>{USER.name}!</b></h1>
            <div className="hm-actions">
              {A.logo && <span className="hm-logo"><img src={A.logo} alt="" /></span>}
              <button type="button" className="hm-icon" aria-label="Notifications" onClick={() => say('No new notifications')}><BellIcon size={26} aria-hidden="true" /></button>
              <button type="button" className={`hm-icon${syncing ? ' is-spin' : ''}`} aria-label="Sync" onClick={sync}><RefreshIcon size={26} aria-hidden="true" /></button>
            </div>
          </div>
        </header>

        <section className="hm-resume" aria-label="Resume">
          <div>
            <strong>Pick up where you left off?</strong>
            <button type="button" className="hm-link" onClick={() => setRecent(true)}>
              Continue Visit
              <svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 7h19M14 1l6 6-6 6" /></svg>
            </button>
          </div>
          {A.folder
            ? <img className="hm-resume__art" src={A.folder} alt="" />
            : <span className="hm-resume__art hm-resume__art--fb"><svg width="44" height="44" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOLAR.navFiles }} /></span>}
        </section>

        <section className="hm-panel" aria-label="Quick access">
          <ul className="hm-grid">
            {TILES.map((t, i) => (
              <li key={t.key} style={{ '--i': i }}>
                <button type="button" className={`hm-tile${PREMIUM[t.key] ? ' hm-tile--locked' : ''}`} onClick={() => openTile(t.key)}>
                  <span className="hm-tile__media">
                    {t.img ? <img src={t.img} alt="" /> : <span className="hm-tile__fb">{t.fallback}</span>}
                    {PREMIUM[t.key] && (
                      <span className="hm-lock" aria-hidden="true">
                        <LockKeyholeIcon size={16} />
                      </span>
                    )}
                  </span>
                  <span>{t.label}{PREMIUM[t.key] && <small className="hm-sr"> (paid feature)</small>}</span>
                </button>
              </li>
            ))}
          </ul>

          <p className="hm-note">
            By using enov8tive’s apps and services, you agree to comply with HIPAA regulations, in accordance with applicable laws and procedures in the United States and/or the equivalent laws in your country. To review your signed Agreement, <button type="button" onClick={() => say('Agreement: not connected yet')}>please click here.</button>
          </p>
        </section>
      </main>

      <BottomNav active="Home" onPress={onNav} />
      {locked && (
        <LockSheet item={PREMIUM[locked]} art={TILES.find((t) => t.key === locked)?.img}
          onClose={() => setLocked(null)} onContact={() => say(`Email us at ${CONTACT}`)} />
      )}
      {liveness && (
        <DisclaimerSheet onClose={() => setLiveness(false)}
          onAgree={() => setLiveCheck(true)} />
      )}
      {liveCheck && (
        <Liveness
          onClose={() => setLiveCheck(false)}
          onComplete={() => say('Liveness check submitted')}
        />
      )}
      {recent && (
        <RecentSheet onClose={() => setRecent(false)}
          onPick={(p) => {
            if (!p.detail) return say(`${p.name.split(',')[0]}: details not connected yet`)
            navigate(versionPath('/patients/details'))
          }} />
      )}
      {toast && <Toast key={toast.id} message={toast.message} />}
      {overlay}
    </div>
  )
}