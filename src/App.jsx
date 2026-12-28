import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { features, solutionVersionPath } from '@/registry'
import AssistiveTouch from '@/features/chw/_shared/components/AssistiveTouch/AssistiveTouch'
import '@/features/chw/_shared/components/AssistiveTouch/AssistiveTouch.css'

import Home from '@/pages/Home'
import DesignSystem from '@/pages/DesignSystem'

const YakapComponents = lazy(() => import('@/features/yakap-2/desktop/docs/YakapComponents'))

function LegacyVersionRedirect({ version }) {
  const { pathname, search, hash } = useLocation()
  const target = features
    .find((feature) => feature.solution === 'ci')
    ?.versions.find((item) => item.id === version)

  if (!target) return <Navigate to="/" replace />

  const suffix = pathname.slice(`/${version}`.length)
  const destination = `${solutionVersionPath('ci', version)}${suffix}${search}${hash}`
  return <Navigate to={destination} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/design-system" element={<DesignSystem />} />
          <Route path="/yakap-components" element={<Suspense fallback={null}><YakapComponents /></Suspense>} />

          <Route path="/v1/*" element={<LegacyVersionRedirect version="v1" />} />
          <Route path="/v2/*" element={<LegacyVersionRedirect version="v2" />} />
          {features.flatMap((feature) =>
            feature.versions.map((version) => {
              const Screen = version.component
              return (
                <Route
                  key={version.path}
                  path={`${version.path}/*`}
                  element={
                    <Suspense fallback={null}>
                      <Screen />
                    </Suspense>
                  }
                />
              )
            }),
          )}
          <Route path="/enov8tive-v2" element={<Navigate to="/enov8tive-v2/mobile" replace />} />
          <Route path="/enov8tive-v2/*" element={<Navigate to="/enov8tive-v2/mobile" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AssistiveTouch />
      </>
    </BrowserRouter>
  )
}
