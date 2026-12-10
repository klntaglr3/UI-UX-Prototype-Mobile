import { useEffect, useRef, useState } from 'react'
import { CheckMark } from '@/features/chw/mobile/v2/pages/AddPatient'
import useSheetDrag from '@/shared/hooks/useSheetDrag'
import '@/features/chw/mobile/v2/pages/AddPatient.css'

export default function FilterSheet({ groups, value, countFor, onApply, onClose }) {
  const [draft, setDraft] = useState(value)
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const total = countFor(draft)

  const close = (after = onClose) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(after, 220)
  }
  const drag = useSheetDrag(close)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const toggle = (key, option) => setDraft((d) => ({
    ...d,
    [key]: d[key].includes(option) ? d[key].filter((x) => x !== option) : [...d[key], option],
  }))
  const clear = () => setDraft({ status: [], sex: [], tags: [] })

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet${drag.cls}`} style={{ ...drag.sheetStyle, maxHeight: '85%', gridTemplateRows: 'auto auto minmax(0, 1fr) auto auto' }} role="dialog" aria-modal="true" aria-labelledby="fs-title">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <h2 id="fs-title">Filters</h2>

        <div className="ap-fields" style={{ overflowY: 'auto', alignContent: 'start', padding: '8px 2px' }}>
          {groups.map((g) => (
            <fieldset className="ap-fieldset" key={g.key}>
              <legend className="ap-label">{g.label}</legend>
              <div className="ap-chips">
                {g.options.map((o) => {
                  const on = draft[g.key].includes(o)
                  return (
                    <button key={o} type="button" className="ap-chip" aria-pressed={on} onClick={() => toggle(g.key, o)}>
                      {on && <CheckMark small />}{o}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <button type="button" className="ap-btn ap-btn--primary" onClick={() => close(() => onApply(draft))}>
          Show {total} result{total === 1 ? '' : 's'}
        </button>
        <button type="button" className="ap-btn ap-btn--ghost" onClick={clear}>Clear all</button>
      </div>
    </div>
  )
}