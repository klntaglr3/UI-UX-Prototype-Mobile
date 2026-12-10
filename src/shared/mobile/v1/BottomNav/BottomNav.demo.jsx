import { useState } from 'react'
import BottomNav from './BottomNav'

export const metadata = {
  name: 'BottomNav',
  description: 'Mobile v1 bottom navigation with centered Home action.',
  props: {
    active: ['Home', 'Patients', 'Households', 'Surveys', 'Settings'],
    onPress: 'Callback receiving the selected navigation label',
  },
  variants: [],
  states: ['Home active', 'Patients active', 'Households active', 'Surveys active', 'Settings active'],
  animations: ['Existing active-item and center-orb animations'],
}

export default function BottomNavDemo() {
  const [active, setActive] = useState('Home')
  return <BottomNav active={active} onPress={setActive} />
}
