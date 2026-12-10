import { useState } from 'react'
import FilterSheet from './FilterSheet'

export const metadata = {
  name: 'FilterSheet',
  description: 'Mobile v1 CHW patient or intake filter sheet.',
  props: {
    view: ['patients', 'intake'],
    stage: 'Current intake stage filter',
    filter: 'Current patient status filter',
    stageOptions: 'Available intake stages',
    statusOptions: 'Available patient statuses',
    onSelect: 'Callback receiving the selected filter',
    onClose: 'Callback when dismissed',
  },
  variants: [],
  states: ['open', 'dragging'],
  animations: ['Existing drag-to-dismiss behavior'],
}

export default function FilterSheetDemo() {
  const [open, setOpen] = useState(true)
  const [filter, setFilter] = useState('Active')
  return (
    <div className="chw-v1">
      {open ? (
        <FilterSheet
          view="patients"
          stage="All"
          filter={filter}
          stageOptions={['All', 'In Progress', 'Completed']}
          statusOptions={['Active', 'Inactive']}
          onSelect={(next) => { setFilter(next); setOpen(false) }}
          onClose={() => setOpen(false)}
        />
      ) : (
        <div>
          <p role="status">Selected filter: {filter}</p>
          <button type="button" className="ap-btn ap-btn--primary" onClick={() => setOpen(true)}>Open filters</button>
        </div>
      )}
    </div>
  )
}
