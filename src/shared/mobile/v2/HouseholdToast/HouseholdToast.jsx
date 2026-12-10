import SolarIcon from '@/shared/ui/Icon/Icon'
import { XIcon } from '@/features/chw/mobile/v2/components/sheetKit'
import '@/features/chw/mobile/v2/pages/HouseholdCreate.css'

const Icon = ({ size = 20, ...props }) => <SolarIcon size={size} {...props} />

export default function HouseholdToast({ message, lifted, onDismiss }) {
  return (
    <div className={`hc-toast${lifted ? ' hc-toast--lift' : ''}`} role="status">
      <span className="hc-toast__icon"><Icon name="check" size={26} /></span>
      <span className="hc-toast__text">{message}</span>
      <button type="button" className="hc-toast__close" aria-label="Dismiss" onClick={onDismiss}><XIcon /></button>
      <span className="hc-toast__bar" />
    </div>
  )
}
