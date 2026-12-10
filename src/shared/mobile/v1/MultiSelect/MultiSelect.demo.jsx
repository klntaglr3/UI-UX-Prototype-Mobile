import { useState } from 'react'
import MultiSelect from './MultiSelect'

const options = ['Filipino', 'English', 'Cebuano', 'Ilocano']

export const metadata = {
  name: 'MultiSelect',
  description: 'Mobile v1 searchable multi-select with optional custom choices.',
  props: {
    id: 'Input and listbox identifier',
    options: 'Available options',
    value: 'Selected options',
    onChange: 'Callback receiving the updated selection',
    placeholder: 'Search input hint',
    exclusive: 'Existing exclusive option',
    allowCustom: 'Allow adding custom options',
    maxLength: 'Maximum search text length',
    invalid: 'Invalid state',
    describedBy: 'ID of the accessible description',
  },
  variants: [],
  states: ['closed', 'open', 'selected', 'no results', 'custom option'],
  animations: ['Existing dropdown and chevron transitions'],
}

export default function MultiSelectDemo() {
  const [value, setValue] = useState(['Filipino'])
  return (
    <div className="chw-v1" style={{ maxWidth: 360 }}>
      <MultiSelect id="multiselect-demo" options={options} value={value} onChange={setValue} allowCustom />
    </div>
  )
}
