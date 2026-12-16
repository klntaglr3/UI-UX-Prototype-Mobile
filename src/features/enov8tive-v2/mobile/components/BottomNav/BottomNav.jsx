import { HouseIcon as HouseLinear } from '@solar-icons/react/linear/house'
import { HouseIcon as HouseBold } from '@solar-icons/react/bold/house'
import { HeartPulse2Icon as PulseLinear } from '@solar-icons/react/linear/heart-pulse-2'
import { HeartPulse2Icon as PulseBold } from '@solar-icons/react/bold/heart-pulse-2'
import '@/features/enov8tive-v2/mobile/Shell.css'
import './BottomNav.css'

const asset = (m) => Object.values(m)[0]
const orb = asset(import.meta.glob('@/assets/orb.svg', { eager: true, query: '?url', import: 'default' }))
const brand = asset(import.meta.glob('@/features/chw/_shared/assets/CI.svg', { eager: true, query: '?url', import: 'default' }))
const patient = asset(import.meta.glob('@/features/enov8tive-v2/mobile/assets/patient.svg', { eager: true, query: '?url', import: 'default' }))
const patientActive = asset(import.meta.glob('@/features/enov8tive-v2/mobile/assets/patient1.svg', { eager: true, query: '?url', import: 'default' }))

const SETTINGS = [
  'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z',
  'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
]

const ICON = 30

const NAV = {
  Patients: {
    label: 'Patients',
    icon: (on) => (
      <span
        className="ev2-nav__patient-icon"
        style={{ '--ev2-nav-patient-icon': `url("${on ? patientActive : patient}")` }}
        aria-hidden="true"
      />
    ),
  },
  Households: {
    label: 'Households',
    icon: (on) => (on ? <HouseBold size={ICON} aria-hidden="true" /> : <HouseLinear size={ICON} aria-hidden="true" />),
  },
  Surveys: {
    label: 'Pulso ng Masa',
    icon: (on) => (on ? <PulseBold size={ICON} aria-hidden="true" /> : <PulseLinear size={ICON} aria-hidden="true" />),
  },
  Settings: {
    label: 'Settings',
    icon: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {SETTINGS.map((d) => <path key={d} d={d} />)}
      </svg>
    ),
  },
}

export default function BottomNav({ onPress, active = 'Home' }) {
  const item = (key) => {
    const on = active === key
    const { label, icon } = NAV[key]
    return (
      <button key={key} type="button" className={`ev2-nav__item${on ? ' ev2-is-active' : ''}`}
        aria-label={label} aria-current={on ? 'page' : undefined} onClick={() => onPress(key)}>
        {icon(on)}
      </button>
    )
  }

  return (
    <nav className="ev2-nav" aria-label="Main">
      <span className="ev2-nav__bg" aria-hidden="true"><i /></span>
      {['Households', 'Surveys'].map(item)}
      <button type="button" className="ev2-nav__center" aria-label="Home" aria-current={active === 'Home' ? 'page' : undefined} onClick={() => onPress('Home')}>
        <span className="ev2-nav__orb">{orb && <img src={orb} alt="" />}</span>
        {brand && <img className="ev2-nav__brand" src={brand} alt="" />}
      </button>
      {['Patients', 'Settings'].map(item)}
    </nav>
  )
}