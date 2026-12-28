import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.jsx'

registerSW({
  immediate: true,
  onNeedRefresh() {
    window.location.reload()
  },
  onRegisteredSW: (_swUrl, registration) => {
    if (!registration) return

    const checkForUpdates = () => {
      if (navigator.onLine && document.visibilityState === 'visible') {
        registration.update().catch((error) => {
          console.error('Failed to check for app updates:', error)
        })
      }
    }

    window.setInterval(checkForUpdates, 30_000)
    document.addEventListener('visibilitychange', checkForUpdates)
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
