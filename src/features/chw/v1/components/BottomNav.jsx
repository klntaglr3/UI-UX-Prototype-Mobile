import '@flaticon/flaticon-uicons/css/regular/rounded.css'
import '@flaticon/flaticon-uicons/css/solid/rounded.css'
import { SettingsIcon } from '@solar-icons/react/linear/settings'
import { HeartPulseIcon } from '@solar-icons/react/linear/heart-pulse'
import { StethoscopeIcon } from '@solar-icons/react/linear/stethoscope'
import { HouseIcon } from '@solar-icons/react/linear/house'
import { HouseIcon as HouseBoldIcon } from '@solar-icons/react/bold/house'
import '../pages/PatientList.css'
import './BottomNav.css'

const asset = (m) => Object.values(m)[0]
const orb = asset(import.meta.glob('../../../../assets/orb.svg', { eager: true, query: '?url', import: 'default' }))
const brand = asset(import.meta.glob('../../../../assets/CI.svg', { eager: true, query: '?url', import: 'default' }))

const SOLAR_ICONS = { Households: HouseIcon, Patients: StethoscopeIcon, Surveys: HeartPulseIcon, Settings: SettingsIcon }

export default function BottomNav({ onPress, active = 'Home' }) {
  const item = (label) => {
    const on = active === label
    const SolarIcon = label === 'Households' && on ? HouseBoldIcon : SOLAR_ICONS[label]
    return (
      <button key={label} type="button" className={`bn__item${on ? ' is-active' : ''}`}
        aria-label={label} aria-current={on ? 'page' : undefined} onClick={() => onPress(label)}>
        <SolarIcon size={25} aria-hidden="true" />
      </button>
    )
  }

  return (
    <nav className="bn" aria-label="Main">
      <span className="bn__bg" aria-hidden="true"><i /></span>
        {['Patients', 'Households'].map(item)}
      <button type="button" className="bn__center" aria-label="Home" aria-current={active === 'Home' ? 'page' : undefined} onClick={() => onPress('Home')}>
        <span className="bn__orb">{orb && <img src={orb} alt="" />}</span>
        {brand && <img className="bn__brand" src={brand} alt="" />}
      </button>
      {['Surveys', 'Settings'].map(item)}
    </nav>
  )
}