import { useEffect, useRef } from 'react'
import { XMarkIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline'
import { PrinterIcon } from '@heroicons/react/20/solid'
import './PreviewReport.css'

export default function PreviewReport({ file, filename, onFax, onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="pr" aria-labelledby="pr-title" onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}>
      <header className="pr-head">
        <h2 id="pr-title">Preview Report</h2>
        <button type="button" className="pr-close" aria-label="Close" onClick={onClose}><XMarkIcon aria-hidden="true" /></button>
      </header>
      <div className="pr-bar">
        <button type="button" className="pr-btn" onClick={onFax}><PrinterIcon aria-hidden="true" />Fax</button>
        <a className="pr-btn" href={file} download={filename}><ArrowDownTrayIcon aria-hidden="true" />Download</a>
      </div>
      {/* toolbar at thumbnails ay galing sa PDF viewer ng browser */}
      <iframe className="pr-doc" src={file} title={filename} />
    </dialog>
  )
}