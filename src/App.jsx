import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { features } from '@/features/registry'
import AssistiveTouch from '@/shared/AssistiveTouch/AssistiveTouch'
import '@/shared/AssistiveTouch/AssistiveTouch.css'

import Home from '@/pages/Home'

export default function App() {
  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route path="/" element={<Home />} />
          {features.flatMap((feature) =>
            feature.versions.map((version) => {
              const Screen = version.component
              return <Route key={version.path} path={`${version.path}/*`} element={<Screen />} />
            }),
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AssistiveTouch />
      </>
    </BrowserRouter>
  )
}
