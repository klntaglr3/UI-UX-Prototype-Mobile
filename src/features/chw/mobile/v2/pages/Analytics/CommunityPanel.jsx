import Icon from '@/features/chw/_shared/components/Icon/Icon'
import './CommunityPanel.css'

export default function CommunityPanel({ communities, glyph, onOpen }) {
  return (
    <ul className="cp" aria-label="Barangays. Swipe to see more">
      {[...communities].sort((a, b) => b.count - a.count).map((c) => (
        <li key={c.id}>
          <button type="button" className="cp__card" onClick={() => onOpen(c)}>
            <span className="cp__avatar" aria-hidden="true">{glyph}</span>
            <span className="cp__txt">
              <strong>{c.name}</strong>
              <small>{c.city.split(',')[0]}</small>
              <span className="cp__tag">{c.count} {c.count === 1 ? 'household' : 'households'}</span>
            </span>
            <Icon name="right" size={16} />
          </button>
        </li>
      ))}
    </ul>
  )
}