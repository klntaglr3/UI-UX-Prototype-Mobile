import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Suspense } from 'react'
import { features } from '@/registry'
import AssistiveTouch from '@/shared/AssistiveTouch/AssistiveTouch'
import '@/shared/AssistiveTouch/AssistiveTouch.css'

import Home from '@/pages/Home'
import Components from '@/pages/Components'

export default function App() {
  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/components" element={<Components />} />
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AssistiveTouch />
      </>
    </BrowserRouter>
  )
}
