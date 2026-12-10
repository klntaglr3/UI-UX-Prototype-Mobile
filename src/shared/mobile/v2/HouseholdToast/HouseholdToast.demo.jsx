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
  return <div className="chw-v2-root"><HouseholdToast message="Household saved." lifted onDismiss={() => {}} /></div>
}
