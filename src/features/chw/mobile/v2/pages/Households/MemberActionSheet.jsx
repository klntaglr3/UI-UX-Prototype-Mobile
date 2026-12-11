import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Refresh04Icon } from '@hugeicons/core-free-icons'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { MemberTagIcon } from './HouseholdDetails'
import './HouseholdCreate.css'
import './MemberActionSheet.css'

const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

const UserIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="7.5" r="4.5" />
    <path d="M3.5 21c0-4.4 3.8-7 8.5-7s8.5 2.6 8.5 7c0 .6-.4 1-1 1h-15c-.6 0-1-.4-1-1z" />
  </svg>
)
const TransferIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" />
  </svg>
)
const DeactivateIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="10" cy="7" r="4" />
    <path d="M2.500 21c0-4 3.400-6.500 7.500-6.500.6 0 1.100 0 1.700.1-.5.9-.7 1.900-.7 2.900 0 1.400.5 2.700 1.300 3.500H3.500c-.6 0-1-.4-1-1z" />
    <circle cx="18" cy="18" r="4.500" />
    <path d="M16.300 16.300l3.400 3.400M19.700 16.300l-3.400 3.400" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" fill="none" />
  </svg>
)
const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
)

const ACTIONS = {
  view: { key: 'view', title: 'View Details', text: 'Tags, personal info, household.', icon: <UserIcon />, chev: true },
  transfer: { key: 'transfer', title: 'Transfer to another household', text: 'Move them to a different household.', icon: <TransferIcon /> },
  deactivate: { key: 'deactivate', title: 'Deactivate member', text: 'Removes them from community and statistical data', icon: <DeactivateIcon />, tone: 'danger' },
  reactivate: { key: 'reactivate', title: 'Reactivate Member', text: 'Include them in community data again.', icon: <HugeiconsIcon icon={Refresh04Icon} size={24} aria-hidden="true" /> },
}
const BY_STATUS = {
  Active: ['view', 'transfer', 'deactivate'],
  Inactive: ['view', 'reactivate'],
  Transferred: ['view'],
}

function Chips({ m }) {
  const off = m.status !== 'Active'
  return (
    <div className="ma-chips">
      <span className={`pl-tag pl-tag--${off ? 'inactive' : 'mrn'}`}>{m.mrn}</span>
      {m.status === 'Active' && m.tags.map((t) => (
        <span key={t.label} className={`pl-tag pl-tag--${t.color}`}><MemberTagIcon label={t.label} />{t.label}</span>
      ))}
      {m.status === 'Inactive' && (
        <>
          <span className="pl-tag pl-tag--inactive">Inactive</span>
          {m.reason && <span className="pl-tag pl-tag--slate">Reason: {m.reason}</span>}
        </>
      )}
      {m.status === 'Transferred' && <span className="pl-tag pl-tag--slate">To {m.to}</span>}
      {off && m.date && (
        <span className="pl-tag pl-tag--slate"><SolarIcon name="calendar" size={12} />{m.date}{m.time ? ` · ${m.time}` : ''}</span>
      )}
    </div>
  )
}

export default function MemberActionSheet({ member, viewOnly, onAction, onClose }) {
  const [out, setOut] = useState(false)
  const timer = useRef(null)

  const close = (after) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(() => { onClose(); after?.() }, wait(220))
  }
  const drag = useSheetDrag(() => close())

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const actions = ((!viewOnly && BY_STATUS[member.status]) || ['view']).map((k) => ACTIONS[k])

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet ma-sheet${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-label={`Actions for ${member.name}`}>
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-pick__head">
            <div className="hc-pick__title">
              <h2>{member.name}</h2>
            </div>
            <button type="button" className="pl-round" aria-label="Close" onClick={() => close()}><XIcon /></button>
          </div>
          <Chips m={member} />
        </div>

        <div className="ma-actions">
          {actions.map((a) => (
            <button key={a.key} type="button" className={`ma-act${a.tone ? ` ma-act--${a.tone}` : ''}`}
              onClick={() => close(() => onAction(a.key, member))}>
              <span className="ma-act__icon" aria-hidden="true">{a.icon}</span>
              <span className="ma-act__txt"><strong>{a.title}</strong><small>{a.text}</small></span>
              {a.chev && <SolarIcon name="right" size={16} className="ma-act__chev" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}