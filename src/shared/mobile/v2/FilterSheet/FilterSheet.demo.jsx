import { useState } from 'react'
import FilterSheet from './FilterSheet'

const groups = [
  { key: 'status', label: 'Status', options: ['Active', 'Inactive'] },
  { key: 'sex', label: 'Sex', options: ['Female', 'Male'] },
  { key: 'tags', label: 'Tags', options: ['Senior', 'PWD'] },
]

const value = { status: [], sex: [], tags: [] }

export const metadata = {
  name: 'FilterSheet',
  description: 'Mobile v2 CHW filter sheet with staged selection and result count.',
  props: {
    groups: 'Filter group labels and choices',
    value: 'Selected choices by group key',
    countFor: 'Callback that counts matching results',
    onApply: 'Callback receiving selected choices',
    onClose: 'Callback for dismissal',
  },
  variants: [],
  states: ['open', 'dragging', 'closing'],
  animations: ['Existing drag-to-dismiss and 220ms close transition'],
}

export default function FilterSheetDemo() {
  const [open, setOpen] = useState(true)
  const [applied, setApplied] = useState(value)
  return (
    <div className="chw-v2-root">
      {open ? (
        <FilterSheet
          groups={groups}
          value={applied}
          countFor={(draft) => Math.max(1, 12 - Object.values(draft).flat().length * 2)}
          onApply={(next) => { setApplied(next); setOpen(false) }}
          onClose={() => setOpen(false)}
        />
      ) : (
        <div>
          <p role="status">Filters applied.</p>
          <button type="button" className="ap-btn ap-btn--primary" onClick={() => setOpen(true)}>Open filters</button>
        </div>
      )}
    </div>
  )
}
