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
  return (
    <FilterSheet
      groups={groups}
      value={value}
      countFor={() => 12}
      onApply={() => {}}
      onClose={() => {}}
    />
  )
}
