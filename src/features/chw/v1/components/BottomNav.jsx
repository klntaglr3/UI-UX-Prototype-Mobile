import '@flaticon/flaticon-uicons/css/regular/rounded.css'
import '@flaticon/flaticon-uicons/css/solid/rounded.css'
import { SettingsIcon } from '@solar-icons/react/linear/settings'
import { HeartPulseIcon } from '@solar-icons/react/linear/heart-pulse'
import '../pages/PatientList.css'
import './BottomNav.css'

const asset = (m) => Object.values(m)[0]
const orb = asset(import.meta.glob('../../../../assets/orb.svg', { eager: true, query: '?url', import: 'default' }))
const brand = asset(import.meta.glob('../../../../assets/CI.svg', { eager: true, query: '?url', import: 'default' }))

const ICONS = { Home: 'house-chimney', Households: 'people-roof' }
const SOLAR_ICONS = { Surveys: HeartPulseIcon, Settings: SettingsIcon }

export default function BottomNav({ onPress, active = 'Patients' }) {
  const item = (label) => {
    const on = active === label
    const SolarIcon = SOLAR_ICONS[label]
    return (
      <button key={label} type="button" className={`bn__item${on ? ' is-active' : ''}`}
        aria-label={label} aria-current={on ? 'page' : undefined} onClick={() => onPress(label)}>
        {SolarIcon
          ? <SolarIcon size={25} aria-hidden="true" />
          : <i className={`fi fi-${on ? 'sr' : 'rr'}-${ICONS[label]}`} aria-hidden="true" />}
      </button>
    )
  }

  return (
    <nav className="bn" aria-label="Main">
      <span className="bn__bg" aria-hidden="true"><i /></span>
      {['Home', 'Households'].map(item)}
      <button type="button" className="bn__center" aria-label="Patients" aria-current={active === 'Patients' ? 'page' : undefined} onClick={() => onPress('Patients')}>
        <span className="bn__orb">{orb && <img src={orb} alt="" />}</span>
        {brand && <img className="bn__brand" src={brand} alt="" />}
      </button>
      {['Surveys', 'Settings'].map(item)}
    </nav>
  )
}