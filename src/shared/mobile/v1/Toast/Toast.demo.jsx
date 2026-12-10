import Toast from './Toast'

export const metadata = {
  name: 'Toast',
  description: 'Mobile v1 CHW status notification.',
  props: {
    message: 'Status message',
  },
  variants: [],
  states: ['visible'],
  animations: ['Existing PatientList toast animation'],
}

export default function ToastDemo() {
  return (
    <div className="chw-v1">
      <Toast message="Patient saved successfully." />
    </div>
  )
}
