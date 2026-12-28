import { useEffect, useRef } from 'react'
import { ChevronDownIcon, ChevronRightIcon, ExclamationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline'
import './NoteModal.css'
import './AssessModal.css'

function Shell({ title, sub, className, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className={`nm am ${className}`} aria-label={title || sub || 'Dialog'} onClose={onClose}>
      <header className="nm-title">
        <div>{title && <h1>{title}</h1>}<p>{sub}</p></div>
        <button type="button" aria-label="Close" onClick={onClose}><XMarkIcon /></button>
      </header>
      {children}
    </dialog>
  )
}

export function IssuesModal({ member, onFix, onClose }) {
  const fixable = member.errors.filter((e) => e.field)
  return (
    <Shell className="yk-issues" title="Errors and warnings" sub={`${member.name} · PIN ${member.id}`} onClose={onClose}>
      <div className="yk-issues-body">
        {[...new Set(member.errors.map((e) => e.group))].map((group, i) => {
          const list = member.errors.filter((e) => e.group === group)
          return (
            <details key={group} open={i === 0}>
              <summary><span>{group}</span><b>{list.length}</b><ChevronDownIcon aria-hidden="true" /></summary>
              <ul>
                {list.map((e) => (
                  <li key={e.text}>
                    {e.field
                      ? <button type="button" onClick={() => onFix(e.field)}><ExclamationCircleIcon />{e.text}<em>Fix<ChevronRightIcon /></em></button>
                      : <p><ExclamationCircleIcon />{e.text}</p>}
                  </li>
                ))}
              </ul>
            </details>
          )
        })}
      </div>
      <footer className="nm-foot">
        <button type="button" className="nm-btn" onClick={onClose}>Close</button>
        {fixable.length > 0 && <button type="button" className="nm-btn nm-save" onClick={() => onFix(fixable[0].field)}>Fix first item</button>}
      </footer>
    </Shell>
  )
}
