import { useState } from 'react'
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
  const [value, setValue] = useState('')
  const [picker, setPicker] = useState(null)
  return (
    <div className="chw-v2-root">
      <FieldSelect name="demo" label="Example" value={value} options={['One', 'Two']} muted={!value} invalid={!value} onOpen={setPicker} />
      {picker && (
        <div className="ap-sheet-wrap">
          <button type="button" className="ap-sheet-scrim" aria-label="Close picker" onClick={() => setPicker(null)} />
          <div className="ap-sheet ap-sheet--pick" role="dialog" aria-modal="true" aria-label={picker.label}>
            <h2>{picker.label}</h2>
            <div className="ap-pick">
              {picker.options.map((option) => (
                <button key={option} type="button" className="ap-pick__row" onClick={() => { setValue(option); setPicker(null) }}>{option}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
