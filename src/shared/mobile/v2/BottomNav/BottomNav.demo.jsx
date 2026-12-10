import { useState } from 'react'
import BottomNav from './BottomNav'

export const metadata = {
  name: 'BottomNav',
  description: 'Mobile v2 bottom navigation with centered Home action.',
  props: {
    active: ['Home', 'Patients', 'Households', 'Surveys', 'Settings'],
    onPress: 'Callback receiving the selected navigation key',
  },
  variants: [],
  states: ['Home active', 'Patients active', 'Households active', 'Surveys active', 'Settings active'],
  animations: ['Existing active-item animation'],
}

export default function BottomNavDemo() {
  const [active, setActive] = useState('Home')
  return <BottomNav active={active} onPress={setActive} />
}
