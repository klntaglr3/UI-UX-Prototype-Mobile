import { useId } from 'react'
import './OrbLogoLoader.css'

const HOME_PATH = 'M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z'
/* dalawang buong alon (80px bawat isa) para seamless ang loop */
const WAVE = 'M0 62q20-9 40 0t40 0t40 0t40 0t40 0V130H0Z'

export default function OrbLogoLoader({ label }) {
  const id = useId().replace(/:/g, '')
  return (
    <div className="olo">
      <svg className="olo__svg" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}g`} cx="35%" cy="28%" r="80%">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".6" stopColor="#CFFAFE" />
            <stop offset="1" stopColor="#67E8F9" />
          </radialGradient>
          <clipPath id={`${id}c`}><circle cx="60" cy="60" r="34" /></clipPath>
        </defs>

        <circle className="olo__ring" cx="60" cy="60" r="34" />
        <circle className="olo__ring olo__ring--2" cx="60" cy="60" r="34" />

        <g className="olo__orb">
          <circle cx="60" cy="60" r="34" fill={`url(#${id}g)`} />
          <g clipPath={`url(#${id}c)`}>
            <path className="olo__wave olo__wave--back" d={WAVE} />
            <path className="olo__wave" d={WAVE} />
          </g>
          <circle cx="60" cy="60" r="34" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <svg x="44" y="43" width="32" height="32" viewBox="0 0 640 640"><path fill="#FFFFFF" stroke="#0E7490" strokeWidth="28" d={HOME_PATH} /></svg>
          <ellipse cx="47" cy="40" rx="11" ry="6" fill="#FFFFFF" opacity=".75" transform="rotate(-35 47 40)" />
        </g>
      </svg>
      <span>{label}</span>
    </div>
  )
}