import CheckMark from './CheckMark'

export const metadata = {
  name: 'CheckMark',
  description: 'Mobile v2 check glyph used in selection controls.',
  props: { small: 'Use the existing compact check-mark size' },
  variants: [],
  states: ['default', 'small'],
  animations: [],
}

export default function CheckMarkDemo() {
  return <div className="chw-v2-root"><CheckMark /><CheckMark small /></div>
}
