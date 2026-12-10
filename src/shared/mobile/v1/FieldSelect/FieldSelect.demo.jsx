import FieldSelect from './FieldSelect'

export const metadata = {
  name: 'FieldSelect',
  description: 'Mobile v1 CHW dialog-backed select control.',
  props: {
    name: 'Field identifier',
    label: 'Accessible field label',
    value: 'Selected value',
    options: 'Options passed to the existing picker',
    muted: 'Use placeholder styling',
    onOpen: 'Callback receiving picker data and trigger element',
  },
  variants: [],
  states: ['placeholder', 'selected'],
  animations: [],
}

export default function FieldSelectDemo() {
  return <div className="chw-v1"><FieldSelect name="demo" label="Example" value="" options={['One', 'Two']} muted onOpen={() => {}} /></div>
}
