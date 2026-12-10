import SolarIcon from '@/shared/ui/Icon/Icon'
import '@/features/chw/mobile/v2/pages/AddPatient.css'

const Icon = (props) => <SolarIcon focusable={false} {...props} />

export default function Field({ name, label, required, tag = 'Optional', error, hint, className = '', children }) {
  return (
    <div className={`ap-field ${className}`}>
      <label className="ap-label" htmlFor={`ap-${name}`}>
        {label}
        {required ? <span className="ap-req" aria-hidden="true">*</span> : <span className="ap-opt">{tag}</span>}
      </label>
      {children}
      <div className="ap-msg" id={`ap-${name}-msg`} aria-live="polite">
        {error ? <span className="ap-msg__err"><Icon name="alert" size={14} />{error}</span> : hint ? <span className="ap-msg__hint">{hint}</span> : null}
      </div>
    </div>
  )
}
