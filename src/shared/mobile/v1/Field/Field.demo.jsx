import Field from './Field'

export const metadata = {
  name: 'Field',
  description: 'Mobile v1 CHW form field label and helper/error container.',
  props: {
    name: 'Field identifier used by label and message IDs',
    label: 'Field label',
    required: 'Show required marker',
    tag: 'Optional-field tag text',
    error: 'Error message',
    hint: 'Hint message',
    className: 'Existing additional field classes',
    children: 'Field control',
  },
  variants: [],
  states: ['optional', 'required', 'error', 'hint'],
  animations: [],
}

export default function FieldDemo() {
  return <div className="chw-v1"><Field name="example" label="Example field" hint="Optional helper text"><input className="ap-input" id="ap-example" /></Field></div>
}
