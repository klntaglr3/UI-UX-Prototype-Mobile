import ListRowSkeleton from './ListRowSkeleton'

export const metadata = {
  name: 'ListRowSkeleton',
  description: 'Mobile v1 loading placeholder for patient-list rows.',
  props: {},
  variants: [],
  states: ['loading'],
  animations: [],
}

export default function ListRowSkeletonDemo() {
  return <div className="chw-v1"><ul className="pl-list"><ListRowSkeleton /></ul></div>
}
