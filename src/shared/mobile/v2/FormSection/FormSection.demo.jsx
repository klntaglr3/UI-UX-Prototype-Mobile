import FormSection from './FormSection'

export const metadata = {
  name: 'FormSection',
  description: 'Mobile v2 section container for the patient intake form.',
  props: {
    section: 'Section descriptor with id, title, and description',
    index: 'Section animation index',
    register: 'Ref callback factory keyed by section id',
    children: 'Section fields',
  },
  variants: [],
  states: ['default'],
  animations: ['Existing indexed section animation'],
}

export default function FormSectionDemo() {
  return <div className="chw-v2-root"><FormSection section={{ id: 'demo', title: 'Section', desc: 'Description' }} index={0} register={() => null}>Fields</FormSection></div>
}
