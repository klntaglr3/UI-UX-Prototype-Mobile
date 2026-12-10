import FieldSelect from './FieldSelect'

export const metadata = {
  name: 'FieldSelect',
  description: 'Mobile v2 CHW dialog-backed select control.',
  props: {
    name: 'Field identifier',
    label: 'Accessible field label',
    value: 'Selected value',
    options: 'Options passed to the existing picker',
    muted: 'Use placeholder styling',
    invalid: 'Set invalid state and ARIA attribute',
    placeholder: 'Empty-value label',
    onOpen: 'Callback receiving picker data and trigger element',
  },
  variants: [],
  states: ['placeholder', 'selected', 'invalid'],
  animations: [],
}

export default function FieldSelectDemo() {
  return <div className="chw-v2-root"><FieldSelect name="demo" label="Example" value="" options={['One', 'Two']} muted invalid onOpen={() => {}} /></div>
}
