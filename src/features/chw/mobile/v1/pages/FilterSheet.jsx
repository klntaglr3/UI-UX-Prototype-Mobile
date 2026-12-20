import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import '@/features/chw/mobile/v1/pages/AddPatient.css'

function CheckMark() {
  return (
    <svg className="ap-checkmark" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="M7.5 12.5l3 3L16.5 9.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function FilterSheet({ filter, statusOptions, onSelect, onClose }) {
  const drag = useSheetDrag(onClose)
  const options = statusOptions

  return (
    <div className="ap-sheet-wrap">
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={onClose} />
      <div className={`ap-sheet ap-sheet--pick${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="pl-filter-t">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <div className="ap-sheet__head">
          <h2 id="pl-filter-t">Filter patients</h2>
          <button type="button" className="pl-round ap-sheet__x" aria-label="Close" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="ap-pick">
          {options.map((option) => {
            const on = filter === option
            return (
              <button key={option} type="button" className="ap-pick__row" aria-current={on ? 'true' : undefined}
                onClick={() => onSelect(option)}>
                <span>{option}</span>{on && <CheckMark />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
