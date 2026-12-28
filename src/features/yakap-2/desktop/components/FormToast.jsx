import { useEffect, useRef } from 'react'
import { CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/solid'
import './FormToast.css'

export default function FormToast({ message, onUndo, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    // top layer, para lumabas sa ibabaw ng modal
    if (!ref.current.matches(':popover-open')) ref.current.showPopover()
    const t = setTimeout(onClose, 5000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div ref={ref} popover="manual" className="ft" role="status">
      <CheckCircleIcon className="ft-icon" aria-hidden="true" />
      <span className="ft-text">{message}</span>
      {onUndo && <button type="button" className="ft-undo" onClick={onUndo}>Undo</button>}
      <button type="button" className="ft-close" aria-label="Dismiss" onClick={onClose}><XMarkIcon aria-hidden="true" /></button>
      <span className="ft-bar" />
    </div>
  )
}