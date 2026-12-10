import orb from '@/shared/assets/orb.svg'
import './OrbLoader.css'

// mode: 'idle' (gray) | 'hold' (napupuno) | 'loading' (paulit-ulit)
export default function OrbLoader({ mode = 'loading', size = 36 }) {
  return (
    <span className={`vx-orb-loader is-${mode}`} style={{ width: size, height: size }} aria-hidden="true">
      <img className="vx-orb-loader__gray" src={orb} alt="" />
      <img className="vx-orb-loader__color" src={orb} alt="" />
    </span>
  )
}