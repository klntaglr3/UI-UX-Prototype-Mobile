// 3D-look na icons para sa empty states, kapares ng EmptyStack
const Shadow = () => <ellipse cx="80" cy="126" rx="52" ry="8" fill="var(--slate-200)" />

export function EmptyFolder() {
  return (
    <svg className="vh-stack" viewBox="0 0 160 140" aria-hidden="true">
      <Shadow />
      {/* likod at tab */}
      <path d="M26 34q0-8 8-8h30l12 12h46q8 0 8 8v60H26Z" fill="var(--cyan-700)" />
      {/* mga papel */}
      <path d="M40 40l74-8 6 62-74 8Z" fill="var(--cyan-100)" />
      <path d="M36 48h82v54H36Z" fill="var(--cyan-50)" />
      <path d="M48 58h44M48 68h56" stroke="var(--cyan-300)" strokeWidth="5" strokeLinecap="round" />
      {/* harap at kapal */}
      <path d="M130 66l10-4-10 50-8 6Z" fill="var(--cyan-600)" />
      <path d="M18 66q-1-6 6-6h100q7 0 6 6l-8 46q-1 6-7 6H32q-6 0-7-6Z" fill="var(--cyan-400)" />
      <path d="M26 68h94" stroke="var(--cyan-200)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function EmptyChecklist() {
  return (
    <svg className="vh-stack" viewBox="0 0 160 140" aria-hidden="true">
      <Shadow />
      {/* kapal ng board */}
      <rect x="46" y="24" width="84" height="98" rx="14" fill="var(--cyan-700)" />
      <rect x="36" y="18" width="84" height="98" rx="14" fill="var(--cyan-400)" />
      <rect x="44" y="28" width="68" height="80" rx="8" fill="var(--cyan-50)" />
      {/* clip */}
      <rect x="60" y="10" width="36" height="18" rx="7" fill="var(--cyan-600)" />
      <rect x="64" y="10" width="28" height="7" rx="3.5" fill="var(--cyan-300)" />
      {[46, 66, 86].map((y) => (
        <g key={y} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M54 ${y}l5 5 9-10`} stroke="var(--cyan-600)" strokeWidth="5" />
          <path d={`M78 ${y}h24`} stroke="var(--cyan-200)" strokeWidth="6" />
        </g>
      ))}
    </svg>
  )
}