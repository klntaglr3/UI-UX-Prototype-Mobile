import { useRef } from 'react'
import useOfflineSync, { syncNow } from '@/features/chw/_shared/hooks/useOfflineSync'
import './SyncBanner.css'

const ic = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export default function SyncBanner({ top }) {
  const { online, queue, phase, done, total } = useOfflineSync()
  const n = queue.length
  const plural = (c) => `${c} ${c === 1 ? 'change' : 'changes'}`

  const mode = !online ? 'off' : phase === 'syncing' ? 'sync' : phase === 'failed' ? 'fail' : phase === 'synced' ? 'ok' : null
  const last = useRef(null)
  if (mode) {
    last.current = {
      mode,
      text: {
        off: ['Offline', n ? `${plural(n)} saved on this device` : 'Changes will be saved on this device'],
        sync: ['Syncing…', `${Math.min(done + 1, total)} of ${total}`],
        fail: ['Some changes failed to sync', 'Tap to retry'],
        ok: ['All synced', 'Everything is up to date'],
      }[mode],
    }
  }
  const view = last.current

  return (
    <div className={`sb${mode ? ' is-open' : ''}`} data-mode={view?.mode} style={top != null ? { '--sb-top': `${top}px` } : undefined}
      role="status" aria-live="polite">
      {view && (
        <button type="button" className="sb__in" disabled={view.mode !== 'fail'} onClick={syncNow}>
          <span className="sb__icon">
            {view.mode === 'sync' && <i className="sb__spin" />}
            {view.mode === 'off' && <svg {...ic}><path d="M3 3l18 18M8.5 5.6A6 6 0 0 1 17 9a4 4 0 0 1 3 6.4M6 18a4 4 0 0 1-.6-7.9" /></svg>}
            {view.mode === 'ok' && <svg {...ic}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
            {view.mode === 'fail' && <svg {...ic}><path d="M12 8v5M12 16.5h.01M10.3 4.3L2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z" /></svg>}
          </span>
          <span className="sb__txt"><b>{view.text[0]}</b><span>{view.text[1]}</span></span>
        </button>
      )}
    </div>
  )
}