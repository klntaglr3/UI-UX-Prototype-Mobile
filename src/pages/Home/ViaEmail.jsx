import { SiGmail } from 'react-icons/si'
import './ViaEmail.css'

export default function ViaEmail() {
  return (
    <span className="via-email">
      <SiGmail size={14} color="#EA4335" aria-hidden="true" />
      Sent via email
    </span>
  )
}