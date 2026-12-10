import AssistiveTouch from './AssistiveTouch'

export const metadata = {
  name: 'AssistiveTouch',
  description: 'Draggable floating quick-navigation control with an accessible menu.',
  props: {},
  states: ['closed', 'menu open', 'dragging'],
  animations: ['Existing menu entrance and button feedback'],
}

export default function AssistiveTouchDemo() {
  return <div className="chw-v1"><AssistiveTouch /></div>
}
