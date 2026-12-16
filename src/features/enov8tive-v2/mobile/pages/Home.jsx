import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import { BellIcon } from '@solar-icons/react/linear/bell'
import { RefreshIcon } from '@solar-icons/react/linear/refresh'
import { versionPath } from '@/registry'
import BottomNav from '@/features/enov8tive-v2/mobile/components/BottomNav/BottomNav'
import '@/features/enov8tive-v2/mobile/Shell.css'
import './Home.css'

const asset = (m) => Object.values(m)[0]
const ASSET = {
  avatar: asset(import.meta.glob('@/features/chw/_shared/assets/doc.svg', { eager: true, query: '?url', import: 'default' })),
  logo: asset(import.meta.glob('@/features/chw/_shared/assets/facility.svg', { eager: true, query: '?url', import: 'default' })),
  household: asset(import.meta.glob('@/features/chw/_shared/assets/household.svg', { eager: true, query: '?url', import: 'default' })),
  surveys: asset(import.meta.glob('@/features/chw/_shared/assets/surveys.svg', { eager: true, query: '?url', import: 'default' })),
  analytics: asset(import.meta.glob('@/features/chw/_shared/assets/cwh.svg', { eager: true, query: '?url', import: 'default' })),
  ciba: asset(import.meta.glob('@/features/chw/_shared/assets/CIBA.svg', { eager: true, query: '?url', import: 'default' })),
}

const CARDS = [
  { key: 'Households', title: 'My Households', text: 'Find & manage your households', img: ASSET.household },
  { key: 'Surveys', title: 'Pulso ng Masa', text: 'Member & Household Surveys', img: ASSET.surveys },
  { key: 'Patients', title: 'My Health Services', text: 'Patients, vitals & check-ups', img: ASSET.analytics },
  { key: 'Analytics', title: 'Business Analytics', text: 'for Community Intelligence', img: ASSET.ciba },
]

const ROUTES = { Patients: '/patients', Households: '/households', Surveys: '/surveys', Analytics: '/analytics', Home: '/home' }

const SEARCH_HINTS = [
  'a patient’s name',
  'a family or household',
  'a house number',
  'a family member',
  'a patient number',
  'Senior, PWD, Pregnant',
]

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning,' : h < 18 ? 'Good afternoon,' : 'Good evening,'
}

function HomeSkeleton() {
  return (
    <div aria-hidden="true">
      <span className="ev2-home-sk ev2-home-sk--search" />
      <div className="ev2-home-sk-hero">
        <span className="ev2-home-sk ev2-home-sk--h" />
        <span className="ev2-home-sk ev2-home-sk--p" />
        <span className="ev2-home-sk ev2-home-sk--btn" />
      </div>
      <ul className="ev2-home-list">
        {CARDS.map((c) => (
          <li key={c.key}>
            <div className="ev2-home-sk-card">
              <span className="ev2-home-sk ev2-home-sk--img" />
              <span className="ev2-home-sk-lines">
                <span className="ev2-home-sk ev2-home-sk--t" />
                <span className="ev2-home-sk ev2-home-sk--s" />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Home({ user = { name: 'David Dalisay' } }) {
  const navigate = useNavigate()
  const go = (key) => ROUTES[key] && navigate(versionPath(ROUTES[key]))
  const [hint, setHint] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setHint((i) => (i + 1) % SEARCH_HINTS.length), 3200)
    return () => clearInterval(t)
  }, [])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900) // palitan ng totoong data fetch
    return () => clearTimeout(t)
  }, [])
  const [syncing, setSyncing] = useState(false)
  const syncTimer = useRef(null)
  useEffect(() => () => clearTimeout(syncTimer.current), [])
  const sync = () => {
    if (syncing) return
    setSyncing(true)
    syncTimer.current = setTimeout(() => setSyncing(false), 1400)
  }

  return (
    <div className="ev2-screen ev2-home">
      <header className="ev2-home-top">
        <div className="ev2-home-user">
          {ASSET.avatar && <img className="ev2-home-avatar" src={ASSET.avatar} alt="" />}
          <div>
            <span>{greeting()}</span>
            <strong>{user.name}</strong>
          </div>
        </div>
        <div className="ev2-home-actions">
          <button type="button" className={`ev2-home-icon ev2-home-sync${syncing ? ' ev2-is-syncing' : ''}`}
            aria-label={syncing ? 'Syncing…' : 'Sync'} aria-busy={syncing} onClick={sync}>
            <RefreshIcon size={20} aria-hidden="true" />
          </button>
          <button type="button" className="ev2-home-icon" aria-label="Notifications, 1 new">
            <BellIcon size={20} aria-hidden="true" />
            <i className="ev2-home-dot" aria-hidden="true" />
          </button>
          <button type="button" className="ev2-home-org" aria-label="Switch organization">
            {ASSET.logo && <img src={ASSET.logo} alt="" />}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
        </div>
      </header>

      <main className="ev2-content ev2-home-body" aria-busy={loading}>
        {loading ? <HomeSkeleton /> : (<>
        <button type="button" className="ev2-home-search" onClick={() => navigate(versionPath('/patients'), { state: { search: true } })}>
          <span className="ev2-home-search__in">
            <MagnifierIcon size={20} aria-hidden="true" />
            <span className="ev2-home-search__ph" aria-hidden="true">
              Search for&nbsp;
              <span className="ev2-home-search__roll">
                <span key={hint} className="ev2-home-search__word">{SEARCH_HINTS[hint]}…</span>
              </span>
            </span>
            <span className="ev2-home-sr">Search for a patient, family, house number, or patient number</span>
          </span>
        </button>

        <section className="ev2-home-hero">
          <h2>Better Communities Start Here.</h2>
          <p>Help shape a healthier barangay.</p>
          <button type="button" className="ev2-home-cta" onClick={() => go('Surveys')}>
            <span>Start a Survey</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </section>

        <ul className="ev2-home-list">
          {CARDS.map((c, i) => (
            <li key={c.key} style={{ '--ev2-home-index': i }}>
              <button type="button" className="ev2-home-card" onClick={() => go(c.key)}>
                {c.img && <img src={c.img} alt="" />}
                <span>
                  <strong>{c.title}</strong>
                  <small>{c.text}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
        </>)}
      </main>

      <BottomNav active="Home" onPress={go} />
    </div>
  )
}