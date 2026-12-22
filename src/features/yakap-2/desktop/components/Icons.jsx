import { HomeIcon, CalendarDaysIcon, ClipboardDocumentCheckIcon, CreditCardIcon, ChartPieIcon, Cog6ToothIcon, ChatBubbleOvalLeftEllipsisIcon } from '@heroicons/react/24/solid'
import { MagnifyingGlassIcon, QrCodeIcon, PlusIcon, Bars3Icon } from '@heroicons/react/24/outline'
import admissions from '../assets/admissions.svg'
import referral from '../assets/referral.svg'

// Patients and Households
const PeopleIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M4.5 6.375a4.125 4.125 0 1 1 8.25 0 4.125 4.125 0 0 1-8.25 0ZM14.25 8.625a3.375 3.375 0 1 1 6.75 0 3.375 3.375 0 0 1-6.75 0ZM1.5 19.125a7.125 7.125 0 0 1 14.25 0v.003l-.001.119a.75.75 0 0 1-.363.63 13.067 13.067 0 0 1-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 0 1-.364-.63l-.001-.122ZM17.25 19.128l-.001.144a2.25 2.25 0 0 1-.233.96 10.088 10.088 0 0 0 5.06-1.01.75.75 0 0 0 .42-.643 4.875 4.875 0 0 0-6.957-4.611 8.586 8.586 0 0 1 1.71 5.157v.003Z" />
  </svg>
)

const HERO = {
  Dashboard: HomeIcon, Patients: PeopleIcon, Households: PeopleIcon, Appointments: CalendarDaysIcon,
  Assessments: ClipboardDocumentCheckIcon, Surveys: ClipboardDocumentCheckIcon, Claims: CreditCardIcon,
  Reports: ChartPieIcon, Admin: Cog6ToothIcon, chat: ChatBubbleOvalLeftEllipsisIcon,
  search: MagnifyingGlassIcon, qr: QrCodeIcon, plus: PlusIcon, menu: Bars3Icon,
}
const FILES = { Admissions: admissions, Referrals: referral }

export default function Icon({ name }) {
  if (FILES[name]) {
    const url = `url("${FILES[name]}")`
    return <span className={`yk-icon yk-icon--mask yk-icon--${name}`} style={{ maskImage: url, WebkitMaskImage: url }} aria-hidden="true" />
  }
  const Hero = HERO[name]
  return <Hero className="yk-icon" aria-hidden="true" />
}