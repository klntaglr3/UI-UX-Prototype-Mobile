import SOLAR from './solarIcons'
import './PatientList.css'

// Ilagay ang orb.svg at CI.svg sa src/assets/. Hindi mag-crash kapag wala pa.
const asset = (m) => Object.values(m)[0]
const orb = asset(import.meta.glob('../assets/orb.svg', { eager: true, query: '?url', import: 'default' }))
const brand = asset(import.meta.glob('../assets/CI.svg', { eager: true, query: '?url', import: 'default' }))

const Icon = ({ name }) => (
  <svg className="pl-nav__icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: SOLAR[name] }} />
)

// Smooth notch: flat → flare → arc (r=29) around the orb → flare → flat
const BUMP = 'M0 29.5C12 29.5 20.7 17.5 24 12.7A29 29 0 0 1 72 12.7C75.3 17.5 84 29.5 96 29.5'

const ITEMS = [
  { label: 'Calendar', icon: 'navCalendar' },
  { label: 'Tasks', icon: 'navTasks' },
  { label: 'Files', icon: 'navFiles' },
  { label: 'Settings', icon: 'navSettings' },
]

export default function BottomNav({ onPress, active = 'Home' }) {
  const item = ({ label, icon }) => (
    <button
      key={label}
      type="button"
      className={`pl-nav__item${active === label ? ' is-active' : ''}`}
      aria-current={active === label ? 'page' : undefined}
      onClick={() => onPress(label)}
    >
      <Icon name={icon} />
      <span className="pl-nav__label">{label}</span>
    </button>
  )

  return (
    <nav className="pl-nav" aria-label="Main">
      <span className="pl-nav__pill" aria-hidden="true">
        <svg className="pl-nav__bump" viewBox="0 0 96 30" aria-hidden="true">
          <path className="fill" d={`${BUMP}V31.5H0Z`} />
          <path className="line" d={BUMP} />
        </svg>
      </span>
      {ITEMS.slice(0, 2).map(item)}
      <button
        type="button"
        className="pl-nav__home"
        aria-label="Home, Patients"
        aria-current={active === 'Home' ? 'page' : undefined}
        onClick={() => onPress('Home')}
      >
        <span className="pl-nav__orb" aria-hidden="true">{orb && <img src={orb} alt="" />}</span>
        {brand && <img className="pl-nav__brand" src={brand} alt="" />}
      </button>
      {ITEMS.slice(2).map(item)}
    </nav>
  )
}