import { useState } from 'react'
import VitalsIntake from './VitalsIntake'

export const metadata = {
  name: 'VitalsIntake',
  description: 'Mobile v2 guided or manual vitals measurement flow.',
  props: {
    onDone: 'Callback receiving the measured or manually entered vitals',
  },
  variants: [],
  states: ['measurement prompt', 'scan progress', 'results', 'manual entry', 'stop confirmation'],
  animations: ['Existing scan progress, result, and sheet animations'],
}

export default function VitalsIntakeDemo() {
  const [result, setResult] = useState('')
  return (
    <div className="chw-v2-root">
      <VitalsIntake onDone={() => setResult('Measurement flow completed.')} />
      {result && <p role="status">{result}</p>}
    </div>
  )
}
