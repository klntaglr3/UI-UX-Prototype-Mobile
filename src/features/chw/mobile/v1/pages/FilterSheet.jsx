import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import '@/features/chw/mobile/v1/pages/AddPatient.css'

function CheckMark() {
  return (
    <svg className="ap-checkmark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

export default function FilterSheet({ view, stage, filter, stageOptions, statusOptions, onSelect, onClose }) {
  const drag = useSheetDrag(onClose)
  const options = view === 'intake' ? stageOptions : statusOptions

  return (
    <div className="ap-sheet-wrap">
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={onClose} />
      <div className={`ap-sheet ap-sheet--pick${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="pl-filter-t">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <h2 id="pl-filter-t">{view === 'intake' ? 'Filter intake' : 'Filter patients'}</h2>
        <div className="ap-pick">
          {options.map((option) => {
            const on = (view === 'intake' ? stage : filter) === option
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
