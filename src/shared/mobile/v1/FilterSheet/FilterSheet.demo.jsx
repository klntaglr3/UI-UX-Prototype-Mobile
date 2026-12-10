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
  return (
    <div className="chw-v1">
      <FilterSheet
        view="patients"
        stage="All"
        filter="Active"
        stageOptions={['All', 'In Progress', 'Completed']}
        statusOptions={['Active', 'Inactive']}
        onSelect={() => {}}
        onClose={() => {}}
      />
    </div>
  )
}
