import SolarIcon from '@/shared/ui/Icon/Icon'
import '@/features/chw/mobile/v1/pages/PatientDetails.css'

const Icon = ({ size = 20, ...props }) => <SolarIcon size={size} {...props} />

export default function DetailToast({ message, onDismiss }) {
  return (
    <div className="pd-toast" role="status">
      <span className="pd-toast__icon"><Icon name="check" size={26} /></span>
      <span className="pd-toast__text">{message}</span>
      <button className="pd-toast__close" aria-label="Dismiss" onClick={onDismiss}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      <span className="pd-toast__bar" />
    </div>
  )
}
