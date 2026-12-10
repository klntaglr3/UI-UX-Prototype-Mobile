import SolarIcon from '@/shared/ui/Icon/Icon'
import '@/features/chw/mobile/v1/pages/AddPatient.css'

const Icon = (props) => <SolarIcon focusable={false} {...props} />

export default function FieldSelect({ name, label, value, options, muted, onOpen }) {
  return (
    <button
      type="button"
      id={`ap-${name}`}
      className={`ap-input ap-select${muted ? ' is-placeholder' : ''}`}
      aria-haspopup="dialog"
      aria-describedby={`ap-${name}-msg`}
      onClick={(e) => onOpen({ name, label, options }, e.currentTarget)}
    >
      <span>{value || 'None'}</span>
      <Icon name="down" size={20} />
    </button>
  )
}
