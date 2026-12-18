import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SOLAR from '@/assets/solarIcons'
import { BellIcon } from '@solar-icons/react/linear/bell'
import { RefreshIcon } from '@solar-icons/react/bold/refresh'
import BottomNav from '@/features/chw/mobile/v1/components/BottomNav/BottomNav'
import SyncBanner from '@/features/chw/mobile/v1/components/SyncBanner/SyncBanner'
import { toggleSimulatedOffline } from '@/features/chw/_shared/hooks/useOfflineSync'
import { versionPath } from '@/registry'
import '@flaticon/flaticon-uicons/css/solid/rounded.css'
import './PatientList.css'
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
  offline: asset(import.meta.glob(['@/features/chw/_shared/assets/offline.svg', '@/features/chw/mobile/v1/assets/offline.svg'], { eager: true, query: '?url', import: 'default' })),
}

const USER = { name: 'David' }

const TILES = [
  { key: 'pulso', label: 'Pulso ng Masa', img: A.heart, fallback: <svg width="44" height="44" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SOLAR.heartPulseBold }} /> },
  { key: 'households', label: 'My Households', img: A.house, fallback: <i className="fi fi-sr-house-chimney" /> },
  { key: 'chw', label: 'My Patients', img: A.chw, fallback: <i className="fi fi-sr-people-roof" /> },
  { key: 'offline', label: 'Offline Sync', img: A.offline, fallback: <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18M8.5 5.6A6 6 0 0 1 17 9a4 4 0 0 1 3 6.4M6 18a4 4 0 0 1-.6-7.9" /></svg> },
]

export default function Home({ overlay }) {
  const navigate = useNavigate()
  const timer = useRef(null)
  const [toast, setToast] = useState(null)
  const [syncing, setSyncing] = useState(false)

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
    if (key === 'chw') return navigate(versionPath('/patients'))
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
            <button type="button" className="hm-link" onClick={() => say('Surveys: not connected yet')}>
              Continue Surveys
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
                <button type="button" className="hm-tile" onClick={() => openTile(t.key)}>
                  {t.img ? <img src={t.img} alt="" /> : <span className="hm-tile__fb">{t.fallback}</span>}
                  <span>{t.label}</span>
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
      {toast && <Toast key={toast.id} message={toast.message} />}
      {overlay}
    </div>
  )
}