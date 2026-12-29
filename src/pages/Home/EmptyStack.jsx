// 3D-look na patong-patong na layers para sa walang history
const LAYERS = [
  { y: 76, top: 'var(--cyan-100)', left: 'var(--cyan-300)', right: 'var(--cyan-200)' },
  { y: 52, top: 'var(--cyan-200)', left: 'var(--cyan-500)', right: 'var(--cyan-400)' },
  { y: 28, top: 'var(--cyan-50)', left: 'var(--cyan-700)', right: 'var(--cyan-600)' },
]

export default function EmptyStack() {
  return (
    <svg className="vh-stack" viewBox="0 0 160 140" aria-hidden="true">
      <ellipse cx="80" cy="128" rx="52" ry="8" fill="var(--slate-200)" />
      {LAYERS.map(({ y, top, left, right }) => (
        <g key={y}>
          <path d={`M20 ${y} L80 ${y + 28} V${y + 40} L20 ${y + 12} Z`} fill={left} />
          <path d={`M140 ${y} L80 ${y + 28} V${y + 40} L140 ${y + 12} Z`} fill={right} />
          <path d={`M80 ${y - 28} L140 ${y} L80 ${y + 28} L20 ${y} Z`} fill={top} />
        </g>
      ))}
    </svg>
  )
}