import '@/features/chw/mobile/v2/pages/AddPatient.css'

export default function CheckMark({ small }) {
  return (
    <svg className={`ap-checkmark${small ? ' ap-checkmark--sm' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}
