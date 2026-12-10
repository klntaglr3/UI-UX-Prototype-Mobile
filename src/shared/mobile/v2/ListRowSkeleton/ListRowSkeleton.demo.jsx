import ListRowSkeleton from './ListRowSkeleton'

export const metadata = {
  name: 'ListRowSkeleton',
  description: 'Mobile v2 loading placeholder for patient and household list rows.',
  props: {},
  variants: [],
  states: ['loading'],
  animations: [],
}

export default function ListRowSkeletonDemo() {
  return <div className="chw-v2-root"><ul className="pl-list"><ListRowSkeleton /></ul></div>
}
