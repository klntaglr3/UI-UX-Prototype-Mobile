import '@/features/chw/mobile/v1/pages/AddPatient.css'

export default function CheckGrid({ options, value, onChange, selectAll = false, columns = 2, label }) {
  const allOn = options.length > 0 && options.every((o) => value.includes(o))
  const toggle = (o) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])

  return (
    <div className="cg" role="group" aria-label={label} style={{ '--cols': columns }}>
      {selectAll && (
        <label className={`cg__opt cg__opt--all${allOn ? ' is-on' : ''}`}>
          <input type="checkbox" checked={allOn} onChange={() => onChange(allOn ? [] : [...options])} />
          <span className="cg__txt"><i className="fi fi-rs-list" aria-hidden="true" />Select all that applies</span>
          <span className="cg__box" aria-hidden="true" />
        </label>
      )}
      {options.map((o) => (
        <label key={o} className={`cg__opt${value.includes(o) ? ' is-on' : ''}`}>
          <input type="checkbox" checked={value.includes(o)} onChange={() => toggle(o)} />
          <span className="cg__txt">{o}</span>
          <span className="cg__box" aria-hidden="true" />
        </label>
      ))}
    </div>
  )
}