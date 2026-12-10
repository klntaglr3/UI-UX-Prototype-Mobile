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
  return (
    <div>
      <Icon name="back" size={18} />
      <Icon name="right" size={18} />
      <Icon name="down" size={18} />
    </div>
  )
}
