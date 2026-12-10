import BottomSheet from './BottomSheet'

export const metadata = {
  name: 'BottomSheet',
  description: 'Mobile v2 patient detail sheet with draggable dismissal.',
  props: {
    title: 'Accessible sheet title',
    onClose: 'Callback when dismissed',
    footer: 'Optional footer content or renderer receiving the dismiss callback',
    children: 'Sheet body',
  },
  variants: [],
  states: ['open', 'dragging', 'closing'],
  animations: ['Existing 320ms dismiss transition'],
}

export default function BottomSheetDemo() {
  return <div className="chw-v2-root"><BottomSheet title="Example sheet" onClose={() => {}}>Sheet content</BottomSheet></div>
}
