import { useState } from 'react'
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
  const [open, setOpen] = useState(true)
  return (
    <div className="chw-v2-root">
      {open
        ? <BottomSheet title="Example sheet" onClose={() => setOpen(false)}>Sheet content</BottomSheet>
        : <button type="button" className="ap-btn ap-btn--primary" onClick={() => setOpen(true)}>Open sheet</button>}
    </div>
  )
}
