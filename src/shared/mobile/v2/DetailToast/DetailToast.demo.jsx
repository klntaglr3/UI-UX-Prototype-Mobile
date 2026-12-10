import DetailToast from './DetailToast'

export const metadata = {
  name: 'DetailToast',
  description: 'Mobile v2 detail status toast with dismiss control and progress bar.',
  props: {
    message: 'Status message',
    onDismiss: 'Callback when the close button is pressed',
  },
  variants: [],
  states: ['visible', 'dismissible'],
  animations: ['Existing detail toast entrance and progress animation'],
}

export default function DetailToastDemo() {
  return <div className="chw-v2-root"><DetailToast message="Changes saved." onDismiss={() => {}} /></div>
}
