import { useState } from 'react'
import ConfirmSheet from './ConfirmSheet'

export const metadata = {
  name: 'ConfirmSheet',
  description: 'Mobile v2 alert dialog sheet with the existing confirmation artwork.',
  props: {
    kind: ['confirm', 'discard', 'success'],
    title: 'Dialog heading',
    text: 'Dialog description',
    ok: 'Primary action label',
    cancel: 'Optional secondary action label',
    busy: 'Disable actions while busy',
    out: 'Closing animation state',
    onOk: 'Primary action callback',
    onCancel: 'Dismiss callback',
    closeOnScrim: 'Whether tapping the backdrop dismisses the sheet',
  },
  variants: [],
  states: ['open', 'busy', 'closing'],
  animations: ['Existing sheet drag and exit transitions'],
}

export default function ConfirmSheetDemo() {
  const [open, setOpen] = useState(true)
  return (
    <div className="chw-v2-root">
      {open ? (
        <ConfirmSheet
          kind="confirm"
          title="Save changes?"
          text="Are you sure you want to continue?"
          ok="Continue"
          cancel="Cancel"
          onOk={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      ) : <button type="button" className="ap-btn ap-btn--primary" onClick={() => setOpen(true)}>Open confirmation</button>}
    </div>
  )
}
