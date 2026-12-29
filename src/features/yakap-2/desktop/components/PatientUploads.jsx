import { useRef, useState, useSyncExternalStore } from 'react'
import { ArrowUpTrayIcon, TrashIcon } from '@heroicons/react/24/outline'
import './Dropdown.css'
import './PatientUploads.css'

// Sa memory lang: nawawala pag ni-reload. Palitan ng API kapag may backend na.
let docs = []
const listeners = new Set()
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
const save = (next) => { docs = next; listeners.forEach((fn) => fn()) }

function useDocs(patient) {
  const all = useSyncExternalStore(subscribe, () => docs, () => docs)
  return all.filter((d) => d.patientId === patient?.id)
}

const remove = (doc) => {
  if (!window.confirm(`Remove ${doc.name} from Misc. Documents?`)) return
  URL.revokeObjectURL(doc.url)
  save(docs.filter((d) => d !== doc))
}

function DocRow({ doc }) {
  return (
    <div className="af-row up-row">
      <a href={doc.url} target="_blank" rel="noreferrer" aria-label={`View ${doc.name}`}><img src={doc.url} alt="" /></a>
      <span><b>{doc.name}</b><small>{doc.source} screenshot · {doc.added}</small></span>
      <button type="button" className="up-del" aria-label={`Remove ${doc.name}`} onClick={() => remove(doc)}><TrashIcon /></button>
    </div>
  )
}

// source = 'PCU' o 'MCA'. Diretso sa Misc. Documents pagkapili ng file
export function UploadScreenshot({ source, patient }) {
  const input = useRef(null)
  const [error, setError] = useState('')
  const mine = useDocs(patient).filter((d) => d.source === source)
  const add = (e) => {
    const files = [...e.target.files]
    const images = files.filter((f) => f.type.startsWith('image/'))
    e.target.value = '' // para mapili ulit ang parehong file
    setError(images.length < files.length ? 'Only image files can be uploaded.' : '')
    const added = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
    save([...docs, ...images.map((f) => ({ id: crypto.randomUUID(), patientId: patient.id, source, name: f.name, url: URL.createObjectURL(f), added }))])
  }

  return (
    <>
      <button type="button" className="nm-btn" disabled={!patient} onClick={() => input.current.click()}><ArrowUpTrayIcon width="18" height="18" aria-hidden="true" />Upload Screenshot</button>
      <input ref={input} type="file" accept="image/*" multiple hidden aria-label={`${source} screenshot`} onChange={add} />
      {(error || mine.length > 0) && (
        <div className="up-list">
          {error && <p className="up-error" role="alert">{error}</p>}
          {mine.length > 0 && <p className="nm-hint" role="status">Saved to Misc. Documents</p>}
          {mine.map((d) => <DocRow key={d.id} doc={d} />)}
        </div>
      )}
    </>
  )
}

export function MiscDocuments({ patient }) {
  const list = useDocs(patient)
  if (!list.length) return <p className="pf-empty">Misc. Documents has no records yet.</p>
  return <div className="up-page">{list.map((d) => <DocRow key={d.id} doc={d} />)}</div>
}
