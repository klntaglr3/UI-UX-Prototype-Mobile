import Avatar from './Avatar'

export const metadata = {
  name: 'Avatar',
  description: 'Mobile v2 patient photo or default-user avatar.',
  props: { patient: 'Patient with an optional photo URL' },
  variants: [],
  states: ['photo', 'default user'],
  animations: [],
}

export default function AvatarDemo() {
  return <div className="chw-v2-root"><Avatar patient={{ photo: '' }} /></div>
}
