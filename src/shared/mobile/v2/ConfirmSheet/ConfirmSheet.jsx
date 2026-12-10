import confirmArt from '@/features/chw/_shared/assets/confirm.svg'
import errorArt from '@/features/chw/_shared/assets/error.svg'
import successArt from '@/features/chw/_shared/assets/success.svg'
import useSheetDrag from '@/shared/hooks/useSheetDrag'
import '@/features/chw/mobile/v2/pages/AddPatient.css'

const ART = { confirm: confirmArt, discard: errorArt, success: successArt }

export default function ConfirmSheet({ kind, title, text, ok, okTone = 'primary', cancel, busy, busyLabel = 'Saving…', out, okRef, onOk, onCancel, closeOnScrim = true }) {
  const drag = useSheetDrag(onCancel)
  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={closeOnScrim ? onCancel : undefined} />
      <div className={`ap-sheet ap-sheet--dialog${drag.cls}`} style={drag.sheetStyle} role="alertdialog" aria-modal="true" aria-labelledby="ap-dlg-t" aria-describedby="ap-dlg-d">
        <span className="ap-sheet__grab" aria-hidden="true" {...(!busy ? drag.handlers : {})} />
        {ART[kind] && <img className="ap-dlg__art" src={ART[kind]} alt="" />}
        <h2 id="ap-dlg-t">{title}</h2>
        <p id="ap-dlg-d">{text}</p>
        <button ref={okRef} type="button" className={`ap-btn ap-btn--${okTone}`} disabled={busy} aria-busy={busy} onClick={onOk}>
          {busy ? <><i className="ap-spin" />{busyLabel}</> : ok}
        </button>
        {cancel && <button type="button" className="ap-btn ap-btn--ghost" disabled={busy} onClick={onCancel}>{cancel}</button>}
      </div>
    </div>
  )
}
