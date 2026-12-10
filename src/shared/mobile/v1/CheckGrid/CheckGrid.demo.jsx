import CheckGrid from './CheckGrid'

export const metadata = {
  name: 'CheckGrid',
  description: 'Mobile v1 checkbox grid used for patient attributes.',
  props: {
    options: 'Checkbox labels',
    value: 'Selected labels',
    onChange: 'Callback receiving the updated selection',
    selectAll: 'Show the existing select-all control',
    columns: 'Number of grid columns',
    label: 'Accessible group name',
  },
  variants: [],
  states: ['unchecked', 'checked', 'select all'],
  animations: ['Existing checkbox interaction styles'],
}

export default function CheckGridDemo() {
  return (
    <div className="chw-v1">
      <CheckGrid
        options={['Option one', 'Option two', 'Option three']}
        value={['Option two']}
        onChange={() => {}}
        selectAll
        label="Example choices"
      />
    </div>
  )
}
