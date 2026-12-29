import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react'
import { loadHistory, watchHistory } from '@/pages/Home/versionData'
import AdminPage from '@/pages/Admin/AdminPage'
import { features, solutionVersionPath } from '@/registry'
import { getDisabledProductIds, isVersionDisabled, subscribeProductVisibility } from '@/productVisibility'
import AssistiveTouch from '@/features/chw/_shared/components/AssistiveTouch/AssistiveTouch'
import '@/features/chw/_shared/components/AssistiveTouch/AssistiveTouch.css'

import Home from '@/pages/Home'
import VersionHistory from '@/pages/Home/VersionHistory'
import DesignSystem from '@/pages/DesignSystem'
import BoltLoader from '@/pages/Home/BoltLoader'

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

// Kahit mabilis mag-load, makikita muna ang kidlat nang sandali
function Launch({ children }) {
  const [holding, setHolding] = useState(true)
  useEffect(() => {
    const id = setTimeout(() => setHolding(false), 900)
    return () => clearTimeout(id)
  }, [])

  return (
    <>
      <Suspense fallback={holding ? null : <BoltLoader />}>{children}</Suspense>
      {holding && <BoltLoader />}
    </>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [, setRevision] = useState(0)
  useSyncExternalStore(subscribeProductVisibility, getDisabledProductIds, () => '[]')
  useEffect(() => { loadHistory().finally(() => setReady(true)) }, [])
  useEffect(() => watchHistory(() => setRevision((n) => n + 1)), [])
  if (!ready) return null

  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/history/:featureId" element={<VersionHistory />} />
          <Route path="/design-system" element={<DesignSystem />} />
          <Route path="/velocity-authorized" element={<AdminPage />} />
          <Route path="/yakap-components" element={<Suspense fallback={null}><YakapComponents /></Suspense>} />

          <Route path="/v1/*" element={<LegacyVersionRedirect version="v1" />} />
          <Route path="/v2/*" element={<LegacyVersionRedirect version="v2" />} />
          {features.flatMap((feature) =>
            feature.versions.map((version) => {
              const Screen = version.component
              const disabled = isVersionDisabled(feature.id, version.id)
              return (
                <Route
                  key={version.path}
                  path={`${version.path}/*`}
                  element={
                    disabled
                      ? <Navigate to="/" replace />
                      : <Launch key={version.path}><Screen /></Launch>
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