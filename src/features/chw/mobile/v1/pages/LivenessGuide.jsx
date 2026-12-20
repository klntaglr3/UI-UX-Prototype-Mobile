/* Icon guide para sa "Get Ready" step: walang 3D, walang bagong dependency. */
const Badge = ({ ok }) => (
  <span className={`lg-badge ${ok ? 'is-ok' : 'is-no'}`} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={ok ? 'M6 12.5l4 4 8-9' : 'M7 7l10 10M17 7L7 17'} />
    </svg>
  </span>
)

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }

const SKIN = '#F1C7A6', SKIN_SHADE = '#D9A07F', HAIR = '#3A2A22', INK = '#2B1D17', LIP = '#B5605A'

/* Mukha lang (walang balikat): "Good Fit" = puno ng oval, "Too Far" = maliit sa gitna */
const Face = ({ far }) => (
  <svg viewBox="0 0 72 72" aria-hidden="true">
    <rect width="72" height="72" rx="10" className="lg-face__bg" />
    <ellipse cx="36" cy="36" rx="20" ry="27" fill="#fff" stroke="var(--cyan-200)" strokeWidth="2.5" />
    <g transform={`translate(36 ${far ? 37 : 38}) scale(${far ? 0.5 : 1.04})`}>
      <ellipse cx="-15" cy="2" rx="2.2" ry="3.6" fill={SKIN_SHADE} />
      <ellipse cx="15" cy="2" rx="2.2" ry="3.6" fill={SKIN_SHADE} />
      <ellipse cx="0" cy="0" rx="15" ry="19" fill={SKIN} />
      <path d="M-15.5-3C-17-20-6-23 0-23c8 0 17 3 15.5 20C12-10 6-14 0-14c-6 0-12 4-15.5 11z" fill={HAIR} />
      <path d="M-10-5.5q3.5-2 7 0M3-5.5q3.5-2 7 0" fill="none" stroke={HAIR} strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx="-6.5" cy="-1" rx="1.7" ry="1.2" fill={INK} />
      <ellipse cx="6.5" cy="-1" rx="1.7" ry="1.2" fill={INK} />
      <path d="M0 1.5q-1.6 5.5-2.4 6.5 2.4 1.4 4.8 0" fill="none" stroke={SKIN_SHADE} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-4.2 12.2q4.2 3.2 8.4 0" fill="none" stroke={LIP} strokeWidth="1.5" strokeLinecap="round" />
    </g>
  </svg>
)

/* Babaeng naka-hijab: kita ang mukha, may balikat */
const Hijab = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 3C14.5 3 9 10.5 9 20.5c0 6-.8 12-5 24.5h40C39.8 32.5 39 26.5 39 20.5 39 10.5 33.5 3 24 3z" fill="var(--cyan-600)" />
    <path d="M24 3C14.5 3 9 10.5 9 20.500c0 3 .2 5.8.5 8.500C13 24 17 22 24 22s11 2 14.5 7c.3-2.7.5-5.5.5-8.500C39 10.5 33.5 3 24 3z" fill="var(--cyan-700)" opacity=".35" />
    <path d="M12 45c1-6 5-9.5 12-9.500S35 39 36 45z" fill="var(--cyan-700)" opacity=".55" />
    <ellipse cx="24" cy="21.5" rx="9" ry="11" fill="none" stroke="var(--cyan-700)" strokeWidth="1.6" />
    <ellipse cx="24" cy="21.5" rx="8.2" ry="10.2" fill={SKIN} />
    <path d="M18.5 17.300q2.2-1.4 4.4 0M25.1 17.300q2.2-1.4 4.4 0" fill="none" stroke={HAIR} strokeWidth="1.1" strokeLinecap="round" />
    <ellipse cx="20.7" cy="20" rx="1.150" ry=".85" fill={INK} />
    <ellipse cx="27.3" cy="20" rx="1.150" ry=".85" fill={INK} />
    <path d="M24 21.500q-1 3.2-1.5 3.8 1.5.9 3 0" fill="none" stroke={SKIN_SHADE} strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21.4 27.700q2.6 1.9 5.2 0" fill="none" stroke={LIP} strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)

/* Mga "avoid/do" na ilustrasyon, kapareho ng estilo ng hijab: may tao, kulay ng app */
const Shoulders = () => (
  <>
    <path d="M6 46c1-8 7-11.5 18-11.500S41 38 42 46z" fill="var(--cyan-700)" opacity=".6" />
    <rect x="20.5" y="30" width="7" height="7" rx="2" fill={SKIN_SHADE} />
  </>
)
const Features = ({ y = 21.5, brows = true }) => (
  <>
    {brows && <path d={`M18.5 ${y - 3.5}q2.2-1.4 4.4 0M25.1 ${y - 3.5}q2.2-1.4 4.4 0`} fill="none" stroke={HAIR} strokeWidth="1.1" strokeLinecap="round" />}
    <ellipse cx="20.7" cy={y - 1.5} rx="1.150" ry=".85" fill={INK} />
    <ellipse cx="27.3" cy={y - 1.5} rx="1.150" ry=".85" fill={INK} />
    <path d={`M24 ${y}q-1 3.2-1.5 3.8 1.5.9 3 0`} fill="none" stroke={SKIN_SHADE} strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M21.4 ${y + 6.2}q2.6 1.9 5.2 0`} fill="none" stroke={LIP} strokeWidth="1.2" strokeLinecap="round" />
  </>
)

const Cap = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <Shoulders />
    <ellipse cx="24" cy="22.5" rx="9" ry="11" fill={SKIN} />
    <path d="M14.8 19.500C14.5 9 18.5 5 24 5s9.5 4 9.2 14.500z" fill="var(--cyan-600)" />
    <path d="M24 5c-1.5 4-1.5 9-1 14.500h-1.500C21 14 21.5 9 24 5z" fill="var(--cyan-700)" opacity=".35" />
    <path d="M12.5 20c5-2.4 15-2.4 24 0 2.5.9 1.2 2.8-1.5 2.800H15.500c-3 0-4.3-1.9-3-2.800z" fill="var(--cyan-700)" />
    <ellipse cx="20.7" cy="24" rx="1.150" ry=".85" fill={INK} />
    <ellipse cx="27.3" cy="24" rx="1.150" ry=".85" fill={INK} />
    <path d="M24 25q-1 2.2-1.5 2.8 1.5.9 3 0" fill="none" stroke={SKIN_SHADE} strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21.4 29.700q2.6 1.9 5.2 0" fill="none" stroke={LIP} strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)

const Glasses = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <Shoulders />
    <ellipse cx="15.2" cy="22" rx="1.8" ry="3" fill={SKIN_SHADE} />
    <ellipse cx="32.8" cy="22" rx="1.8" ry="3" fill={SKIN_SHADE} />
    <ellipse cx="24" cy="21.5" rx="9" ry="11" fill={SKIN} />
    <path d="M14.8 19C14.5 9.5 18.5 6 24 6s9.5 3.5 9.2 13c-2-4.5-5.5-6.5-9.2-6.500S16.8 14.5 14.8 19z" fill={HAIR} />
    <Features brows />
    <g fill="#ffffff" fillOpacity=".4" stroke="#1F2937" strokeWidth="1.3">
      <rect x="15.8" y="16.8" width="8" height="6.4" rx="3" />
      <rect x="24.2" y="16.8" width="8" height="6.4" rx="3" />
    </g>
    <path d="M23.8 19.500h.4M15.8 19.200l-1.5-.5M32.2 19.200l1.5-.5" stroke="#1F2937" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)

const Light = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <g stroke="#FBBF24" strokeWidth="2" strokeLinecap="round">
      <path d="M24 3v4M9 9.500l3 3M39 9.500l-3 3M3.5 23h4M40.5 23h4" />
    </g>
    <path d="M24 9c-7 0-12 5-12 11.5 0 4.2 2.2 7 4.6 9.2 1 .9 1.4 2 1.4 3.300h12c0-1.3.4-2.4 1.4-3.300C33.8 27.5 36 24.7 36 20.5 36 14 31 9 24 9z" fill="#FEF08A" />
    <path d="M24 9c-7 0-12 5-12 11.5 0 2 .5 3.7 1.4 5.200C16 20 19.5 14.5 27 12.5 26 10 25 9 24 9z" fill="#fff" opacity=".6" />
    <path d="M20.5 26l3.5-6 3.5 6" fill="none" stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="18" y="33" width="12" height="3.6" rx="1.2" fill="var(--cyan-700)" />
    <rect x="19" y="37" width="10" height="3.6" rx="1.2" fill="var(--cyan-600)" />
    <path d="M21 41h6l-1 2.500h-4z" fill="var(--cyan-700)" />
  </svg>
)

const ITEMS = [
  { key: 'good', label: 'Good Fit', ok: true, art: <Face />, photo: true },
  { key: 'far', label: 'Too Far', ok: false, art: <Face far />, photo: true },
  { key: 'hijab', label: 'Hijab-friendly verification', ok: true, art: <Hijab /> },
  { key: 'cap', label: 'Avoid wearing cap', ok: false, art: <Cap /> },
  { key: 'light', label: 'Use enough lighting', ok: true, art: <Light /> },
  { key: 'glasses', label: 'Avoid wearing glasses', ok: false, art: <Glasses /> },
]

export default function LivenessGuide() {
  return (
    <ul className="lg-grid" aria-label="Tips for a good liveness check">
      {ITEMS.map((it) => (
        <li key={it.key} className="lg-cell">
          <span className={`lg-art${it.photo ? ' lg-art--face' : ''}`}>
            {it.art}
            <Badge ok={it.ok} />
          </span>
          <span className="lg-label">
            <b className="lg-sr">{it.ok ? 'Do: ' : 'Avoid: '}</b>{it.label}
          </span>
        </li>
      ))}
    </ul>
  )
}