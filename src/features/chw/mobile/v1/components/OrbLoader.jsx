import './OrbLoader.css'

const orb = Object.values(import.meta.glob('../../../../../assets/orb.svg', { eager: true, query: '?url', import: 'default' }))[0]

// mode: 'idle' (gray) | 'hold' (napupuno) | 'loading' (paulit-ulit)
export default function OrbLoader({ mode = 'loading', size = 36 }) {
  return (
    <span className={`orb-load is-${mode}`} style={{ width: size, height: size }} aria-hidden="true">
      <img className="orb-load__gray" src={orb} alt="" />
      <img className="orb-load__color" src={orb} alt="" />
    </span>
  )
}