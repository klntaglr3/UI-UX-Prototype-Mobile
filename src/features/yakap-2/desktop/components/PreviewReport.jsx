import { useEffect, useRef } from 'react'
import { XMarkIcon, ArrowDownTrayIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline'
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
        <a className="pr-btn" href={file} target="_blank" rel="noopener noreferrer"><ArrowTopRightOnSquareIcon aria-hidden="true" />Open PDF</a>
      </div>
      <object className="pr-doc" data={`${file}#toolbar=1&navpanes=0&view=FitH`} type="application/pdf" aria-label={filename}>
        <div className="pr-fallback">
          <p>This browser cannot show the PDF preview.</p>
          <a href={file} target="_blank" rel="noopener noreferrer">Open PDF in a new tab</a>
        </div>
      </object>
    </dialog>
  )
}