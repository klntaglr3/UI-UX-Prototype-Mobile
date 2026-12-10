import { useState } from 'react'
import HouseholdToast from './HouseholdToast'

export const metadata = {
  name: 'HouseholdToast',
  description: 'Mobile v2 household creation status toast with lift state.',
  props: {
    message: 'Status message',
    lifted: 'Use the existing elevated position for later form steps',
    onDismiss: 'Callback when dismissed',
  },
  variants: [],
  states: ['visible', 'lifted', 'dismissible'],
  animations: ['Existing household toast entrance and progress animation'],
}

export default function HouseholdToastDemo() {
  const [visible, setVisible] = useState(true)
  return (
    <div className="chw-v2-root">
      {visible
        ? <HouseholdToast message="Household saved." lifted onDismiss={() => setVisible(false)} />
        : <button type="button" className="ap-btn ap-btn--primary" onClick={() => setVisible(true)}>Show toast</button>}
    </div>
  )
}
