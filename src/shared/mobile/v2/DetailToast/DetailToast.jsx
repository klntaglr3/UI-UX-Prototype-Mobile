import SolarIcon from '@/shared/ui/Icon/Icon'
import { XIcon } from '@/features/chw/mobile/v2/components/sheetKit'
import '@/features/chw/mobile/v2/pages/PatientDetails.css'

const Icon = ({ size = 20, ...props }) => <SolarIcon size={size} {...props} />

export default function DetailToast({ message, onDismiss }) {
  return (
    <div className="pd-toast" role="status">
      <span className="pd-toast__icon"><Icon name="check" size={26} /></span>
      <span className="pd-toast__text">{message}</span>
      <button className="pd-toast__close" aria-label="Dismiss" onClick={onDismiss}><XIcon /></button>
      <span className="pd-toast__bar" />
    </div>
  )
}
