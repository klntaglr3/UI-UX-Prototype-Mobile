import { useState } from 'react'
import AssessmentForm from './AssessmentForm'

const initialValues = {
  complaint: '',
  history: '',
  allergies: [],
  medications: [],
  notes: '',
}

export const metadata = {
  name: 'AssessmentForm',
  description: 'Mobile v2 CHW consultation assessment form.',
  props: {
    values: 'Assessment values keyed by field',
    onChange: 'Callback receiving field key and value',
    onBack: 'Callback for the back action',
    onProceed: 'Callback after required fields are complete',
  },
  variants: [],
  states: ['initial', 'validation errors', 'selection sheet open'],
  animations: ['Existing selection-sheet open and close transitions'],
}

export default function AssessmentFormDemo() {
  const [values, setValues] = useState(initialValues)
  const [notice, setNotice] = useState('')
  return (
    <div className="chw-v2-root">
      <AssessmentForm
        values={values}
        onChange={(key, value) => setValues((current) => ({ ...current, [key]: value }))}
        onBack={() => setNotice('Back action selected.')}
        onProceed={() => setNotice('Assessment is ready to continue.')}
      />
      {notice && <p role="status">{notice}</p>}
    </div>
  )
}
