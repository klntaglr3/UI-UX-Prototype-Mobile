// Unang `max` na tags, tapos "+N" badge para sa iba
export default function TagList({ tags, max = 2 }) {
  const sorted = [...tags].sort((a, b) => (b === 'PWD') - (a === 'PWD'))
  const rest = sorted.slice(max)

  return (
    <>
      {sorted.slice(0, max).map((t) => <span className="nm-tag" data-tag={t} key={t}>{t}</span>)}
      {rest.length > 0 && <span className="nm-tag nm-tag--more" title={rest.join(', ')}>+{rest.length}</span>}
    </>
  )
}