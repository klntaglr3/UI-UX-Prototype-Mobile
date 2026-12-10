import '@/features/chw/mobile/v2/pages/PatientList.css'

export default function ListRowSkeleton() {
  return (
    <li className="pl-skel" aria-hidden="true">
      <i className="sk pl-skel__avatar" />
      <div className="pl-skel__lines">
        <i className="sk" style={{ width: '100%', height: 20 }} />
        <div className="pl-skel__pills"><i className="sk" style={{ width: 54, height: 14 }} /><i className="sk" style={{ width: 54, height: 14 }} /></div>
        <i className="sk" style={{ width: 96, height: 14 }} />
      </div>
    </li>
  )
}
