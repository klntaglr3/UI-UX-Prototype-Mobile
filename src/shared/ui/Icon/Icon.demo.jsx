import { useState } from 'react'
import Icon from './Icon'

export const demo = {
  name: 'Icon',
  description: 'Renders a Solar icon by name.',
  variants: [],
  states: [],
  animations: [],
  props: ['name', 'size', 'className', 'focusable'],
}

export default function IconDemo() {
  const [name, setName] = useState('back')
  return (
    <div>
      <label>
        Preview icon
        <select value={name} onChange={(event) => setName(event.target.value)}>
          {['back', 'right', 'down', 'close', 'check'].map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
      <Icon name={name} size={24} />
      <Icon name="back" size={18} />
      <Icon name="right" size={18} />
      <Icon name="down" size={18} />
    </div>
  )
}
