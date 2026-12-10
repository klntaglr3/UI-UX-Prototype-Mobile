import '@/features/chw/mobile/v1/pages/PatientList.css'

export default function Toast({ message }) {
  return <div className="pl-toast" role="status">{message}</div>
}
