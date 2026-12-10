import SolarIcon from '@/shared/ui/Icon/Icon'
import '@/features/chw/mobile/v2/pages/AddPatient.css'

const Icon = (props) => <SolarIcon focusable={false} {...props} />

export default function FieldSelect({ name, label, value, options, muted, invalid, placeholder = 'None', onOpen }) {
  return (
    <button
      type="button"
      id={`ap-${name}`}
      aria-invalid={invalid || undefined}
      className={`ap-input ap-select${muted ? ' is-placeholder' : ''}${invalid ? ' is-invalid' : ''}`}
      aria-haspopup="dialog"
      aria-describedby={`ap-${name}-msg`}
      onClick={(e) => onOpen({ name, label, options }, e.currentTarget)}
    >
      <span>{value || placeholder}</span>
      <Icon name="right" size={16} />
    </button>
  )
}
