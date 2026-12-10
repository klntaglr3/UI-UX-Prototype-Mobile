import { useNavigate } from 'react-router-dom'
import BottomNav from '@/features/chw/mobile/v2/components/BottomNav/BottomNav'
import { versionPath } from '@/registry'
import './Surveys.css'

const ROUTES = {
  Households: '/households',
  Surveys: '/surveys',
  Patients: '/patients',
  Home: '/home',
}

export default function Surveys() {
  const navigate = useNavigate()
  const go = (key) => ROUTES[key] && navigate(versionPath(ROUTES[key]))

  return (
    <div className="pl-screen sv-screen">
      <header className="sv-header">
        <h1>Pulso ng Masa</h1>
      </header>
      <main className="sv-main">
        <section className="sv-placeholder" aria-labelledby="sv-title">
          <span className="sv-eyebrow">Surveys</span>
          <h2 id="sv-title">Coming soon</h2>
          <p>Survey tools for your community will be available here.</p>
        </section>
      </main>
      <BottomNav active="Surveys" onPress={go} />
    </div>
  )
}
