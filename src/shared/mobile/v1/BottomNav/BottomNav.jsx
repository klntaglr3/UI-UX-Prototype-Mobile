import '@/features/chw/mobile/v1/pages/PatientList.css'
import './BottomNav.css'

const asset = (m) => Object.values(m)[0]
const orb = asset(import.meta.glob('@/shared/assets/orb.svg', { eager: true, query: '?url', import: 'default' }))
const brand = asset(import.meta.glob('@/features/chw/_shared/assets/CI.svg', { eager: true, query: '?url', import: 'default' }))
const file = asset(import.meta.glob('@/features/chw/mobile/v1/assets/file.svg', { eager: true, query: '?url', import: 'default' }))

const PATHS = {
  Patients: ['M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5'],
  Households: ['M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0 1 18 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3 1.5 1.5 3-3.75'],
  Settings: [
    'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z',
    'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  ],
}

export default function BottomNav({ onPress, active = 'Home' }) {
  const item = (label) => {
    const on = active === label
    return (
      <button key={label} type="button" className={`bn__item${on ? ' is-active' : ''}`}
        aria-label={label} aria-current={on ? 'page' : undefined} onClick={() => onPress(label)}>
        {label === 'Surveys' ? (
          <span className="bn__file" style={{ '--icon': `url("${file}")` }} aria-hidden="true" />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {PATHS[label].map((d) => <path key={d} d={d} />)}
          </svg>
        )}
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