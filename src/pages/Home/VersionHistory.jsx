import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { Add, ArrowLeft2, Code, ExportSquare, Headphone, TickCircle, Verify } from 'iconsax-reactjs'
import { features } from '@/registry'
import { HISTORY, loadHistory } from './versionData'
import { SiFigma, SiGmail, SiGoogledocs, SiGoogledrive, SiGoogleslides } from 'react-icons/si'
import ViaEmail from './ViaEmail'
import { supabase } from '@/lib/supabase'
import { markSeen } from './seen'
import EmptyStack from './EmptyStack'
import { EmptyFolder } from './EmptyIcons'
import './VersionHistory.css'
import { isVersionDisabled } from '@/productVisibility'
const EmptyBubble = lazy(() => import('./EmptyBubble'))
const TEAMS = [{ name: 'Tech', Icon: Code }, { name: 'Client Experience', Icon: Headphone }]
const FEEDBACK_EMAIL = '' // ilagay ang email ng team
const DOCS = {
  SRS: { Icon: SiGoogledocs, color: '#4285F4', hint: 'Google Docs' },
  Slides: { Icon: SiGoogleslides, color: '#F4B400', hint: 'Google Slides' },
  Drive: { Icon: SiGoogledrive, color: '#1FA463', hint: 'Google Drive' },
  Figma: { Icon: SiFigma, color: '#F24E1E', hint: 'Design draft' },
}

const formatDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

const MAX_TEXT = 500

// Sliding thumb: CSS lang ang morph, walang pagsukat
function TeamChips({ value, onChange }) {
  return (
    <div className="vh-chips" data-active={TEAMS.findIndex((t) => t.name === value)}>
      <span className="vh-pill" aria-hidden="true" />
      {TEAMS.map(({ name, Icon }) => (
        <label key={name} className="vh-chip">
          <input type="radio" name="team" checked={value === name} onChange={() => onChange(name)} />
          <span><Icon size={18} color="currentColor" aria-hidden="true" />{name}</span>
        </label>
      ))}
    </div>
  )
}

// Parang Mac: lumalaki mula sa button, at bumabalik doon pag sinara
function macFrames(dialog, origin) {
  const d = dialog.getBoundingClientRect()
  const o = origin.getBoundingClientRect()
  const x = o.left + o.width / 2 - (d.left + d.width / 2)
  const y = o.top + o.height / 2 - (d.top + d.height / 2)
  return [
    { transform: `translate(${x}px, ${y}px) scale(.15, .06)`, opacity: 0 },
    { transform: `translate(${x * 0.3}px, ${y * 0.3}px) scale(.6, .75)`, opacity: 1, offset: 0.45 },
    { transform: 'none', opacity: 1 },
  ]
}
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function SuggestionModal({ subject, origin, onSubmit, onClose }) {
  const dialog = useRef(null)
  const closing = useRef(false)
  const [team, setTeam] = useState(TEAMS[0].name)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
const [viaEmail, setViaEmail] = useState(false)
const ready = name.trim() && (viaEmail || text.trim())

  useEffect(() => {
    const el = dialog.current
    if (el.open) return
    el.showModal()
    if (!reduceMotion()) el.animate(macFrames(el, origin), { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)' })
  }, [origin])

  const close = () => {
    const el = dialog.current
    if (closing.current) return
    closing.current = true
    if (reduceMotion()) return el.close()
    el.dataset.closing = ''
    el.animate(macFrames(el, origin).reverse().map(({ offset, ...f }) => f), { duration: 320, easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' })
      .onfinish = () => el.close()
  }
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (sending || !ready) return
    setSending(true)
    setFailed(false)
    const saved = await onSubmit({ team, name: name.trim(), text: text.trim(), viaEmail })
    setSending(false)
    if (saved) close()
    else setFailed(true)
  }

  return (
    <dialog ref={dialog} className="vh-modal" aria-labelledby="vh-modal-title" onClose={onClose} onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => e.target === dialog.current && close()}>
      <form onSubmit={submit}>
        <header>
          <div>
            <h2 id="vh-modal-title">Add suggestion</h2>
            <p>{subject}</p>
          </div>
          <button type="button" className="vh-icon" aria-label="Close" onClick={close}><Add size={28} color="currentColor" style={{ rotate: '45deg' }} /></button>
        </header>

        <fieldset>
          <legend>Department</legend>
          <TeamChips value={team} onChange={setTeam} />
        </fieldset>

        <label className="vh-field">
          Name
          <input autoFocus autoComplete="name" maxLength={50} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        </label>

        <label className="vh-field">
          Suggestion
          <textarea rows={6} maxLength={MAX_TEXT} placeholder="What should we change, and why?" value={text} onChange={(e) => setText(e.target.value)} />
          <small className="vh-limit" data-full={text.length >= MAX_TEXT}>{text.length}/{MAX_TEXT}</small>
        </label>

<label className="vh-check">
  <input type="checkbox" checked={viaEmail} onChange={(e) => setViaEmail(e.target.checked)} />
  <SiGmail size={18} color="#EA4335" aria-hidden="true" />
  I'll send it by email (PDF or file)
</label>

{viaEmail && (
  <a className="vh-mail" target="_blank" rel="noreferrer"
    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${FEEDBACK_EMAIL}&su=${encodeURIComponent(`Suggestion: ${subject}`)}`}>
    Open Gmail
  </a>
)}

{failed && <p className="vh-error" role="alert">Couldn't save your suggestion. Your text is still here, so please try again.</p>}
        <footer>
          <button type="button" className="vh-btn" onClick={close}>Cancel</button>
          <button type="submit" className="vh-btn vh-btn--primary" disabled={sending || !ready}>{sending ? 'Adding…' : 'Add suggestion'}</button>
        </footer>
      </form>
    </dialog>
  )
}



function Fold({ index, open, limit, total, children }) {
  const hidden = !open && index >= limit
  // pababa ang stagger kapag bumubukas, pataas kapag nagsasara
  const order = index < limit ? 0 : open ? index - limit : total - 1 - index
  return (
    <li className="vh-fold" data-hidden={hidden} style={{ '--i': order }}>
      <div>{children}</div>
    </li>
  )
}

function MoreButton({ open, total, onClick }) {
  return (
    <button type="button" className="vh-more" aria-expanded={open} onClick={onClick}>
      {open ? 'Show less' : `Show all ${total}`}
    </button>
  )
}

function MarkSeen({ featureId, versionId, patchId }) {
  useEffect(() => { markSeen(featureId, versionId, patchId) }, [featureId, versionId, patchId])
  return null
}

function Empty({ Art, title, children }) {
  return (
    <div className="vh-empty">
      <Art />
      <b>{title}</b>
      <p>{children}</p>
    </div>
  )
}

function Documents({ links }) {
  return (
    <section className="vh-files">
      <h3>Documents</h3>
      {!Object.values(links).some(Boolean) && <Empty Art={EmptyFolder} title="No documents yet">Links to files will show up here.</Empty>}
      <div className="vh-docs">
        {Object.entries(links).filter(([label, url]) => url && DOCS[label]).map(([label, url]) => {
          const { Icon, color, hint } = DOCS[label]
          return (
            <a key={label} href={url} target="_blank" rel="noreferrer">
              <Icon size={24} color={color} aria-hidden="true" />
              <span><b>{label}</b><small>{hint}</small></span>
              <ExportSquare className="vh-docs__arrow" size={18} color="currentColor" aria-hidden="true" />
            </a>
          )
        })}
      </div>
    </section>
  )
}

function Patch({ patch, title, storeKey }) {
  const [modal, setModal] = useState(false)
  const [allChanges, setAllChanges] = useState(false)
  const [allNotes, setAllNotes] = useState(false)
  const [sentAt, setSentAt] = useState(0)
  useEffect(() => {
    if (!sentAt) return undefined
    const id = setTimeout(() => setSentAt(0), 3500)
    return () => clearTimeout(id)
  }, [sentAt])

  const feedback = patch.feedback
  const add = async (item) => {
    const { error } = await supabase
      .from('suggestions')
      .insert({ patch_id: patch.dbId, team: item.team, name: item.name, text: item.text, via_email: item.viaEmail })
    if (error) {
      console.error('Suggestion insert failed:', error.code, error.message)
      alert(`${error.code}: ${error.message}`)
      return false
    }
    await loadHistory()
    setSentAt(Date.now())
    return true
  }

  return (
    <>
      <article className="vh-detail">
      <section className="vh-summary">
        <header className="vh-title">
          <h2>{patch.title}</h2>
          <p>
            <span className="vh-status" data-status={patch.status}>
              {patch.status === 'Approved'
                ? <Verify size={18} variant="Bold" color="currentColor" aria-hidden="true" />
                : null}
              {patch.status}
            </span>
            <span>Version {patch.id}</span>
            <time dateTime={patch.date}>{formatDate(patch.date)}</time>
          </p>
        </header>
        <h3>What changed<span className="vh-count">{patch.changes.length}</span></h3>
        <ul className="vh-changes">
          {patch.changes.map((c, i) => {
            // puwedeng string lang, o { title, desc }
            const { title: heading, desc } = typeof c === 'string' ? { title: c } : c
            return (
              <Fold key={heading} index={i} open={allChanges} limit={4} total={patch.changes.length}>
                <div className="vh-card">
                  <TickCircle size={22} variant="Bold" color="currentColor" aria-hidden="true" />
                  <h4>{heading}</h4>
                  {desc && <p>{desc}</p>}
                </div>
              </Fold>
            )
          })}
        </ul>
        {patch.changes.length > 4 && <MoreButton open={allChanges} total={patch.changes.length} onClick={() => setAllChanges((v) => !v)} />}
      </section>

      <section className="vh-suggest">
        <div className="vh-row">
          <h3>Suggestions{feedback.length > 0 && <span className="vh-count">{feedback.length}</span>}</h3>
          <button type="button" className="vh-btn" onClick={(e) => setModal(e.currentTarget)}><Add size={20} color="currentColor" aria-hidden="true" />Add suggestion</button>
        </div>
        <ul className="vh-notes">
          {feedback.map((f, i) => {
            const Icon = TEAMS.find((t) => t.name === f.team)?.Icon || Code
            return (
              <Fold key={feedback.length - i} index={i} open={allNotes} limit={3} total={feedback.length}>
                <div className="vh-note">
                  <span className="vh-note__icon" data-team={f.team}><Icon size={20} color="currentColor" aria-hidden="true" /></span>
                  <div className="vh-note__body">
                    <p className="vh-note__head">
                      <b>{f.name || f.team}</b>
                      {f.name && <span>{f.team}</span>}
                      {f.date && <time dateTime={f.date}>{formatDate(f.date)}</time>}
                    </p>
                    {f.text && <p className="vh-note__text">{f.text}</p>}
{f.viaEmail && <ViaEmail />}
                  </div>
                </div>
              </Fold>
            )
          })}
        </ul>
        {feedback.length > 3 && <MoreButton open={allNotes} total={feedback.length} onClick={() => setAllNotes((v) => !v)} />}
        {!feedback.length && (
          <div className="vh-empty">
            <Suspense fallback={<div className="vh-3d" />}><EmptyBubble /></Suspense>
            <b>No suggestions yet</b>
            <p>Share what should change in this patch.</p>
          </div>
        )}

      </section>

      {modal && <SuggestionModal origin={modal} subject={`${title}, patch ${patch.id}`} onSubmit={add} onClose={() => setModal(false)} />}
    </article>

      {sentAt > 0 && (
        <div className="vh-toast" role="status" key={sentAt}>
          <TickCircle size={22} variant="Bold" color="currentColor" aria-hidden="true" />
          Suggestion added
        </div>
      )}

    </>
  )
}

export default function VersionHistory() {
  const { featureId } = useParams()
  // nasa URL ang version at patch para ma-share ang mismong tinitingnan
  const [params, setParams] = useSearchParams()
  const feature = features.find((f) => f.id === featureId)
  const history = HISTORY[featureId]

  const [all, setAll] = useState(false)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  if (!feature) return <Navigate to="/" replace />
 

  const versions = feature.versions
  const version = versions.find((v) => v.id === params.get('version'))
    || versions.find((v) => v.tag === 'current') || versions[0]
  const patches = history?.[version.id] || []
  const patch = patches.find((p) => p.id === params.get('patch')) || patches[0]


  return (
    <main className="vh">
      <div className="vh__wrap">
        <Link className="vh__back" to={feature.platform === 'desktop' ? '/?view=desktop' : '/'}>
          <ArrowLeft2 size={18} color="currentColor" aria-hidden="true" />All previews
        </Link>

        <header className="vh__head">
          <div>
            <h1>{feature.title}</h1>
            <p>{feature.versions.find((v) => v.id === version.id).description}</p>
          </div>
          {!isVersionDisabled(feature.id, version.id) && <Link className="vh-btn vh-btn--primary" to={version.path}>Open prototype<ExportSquare size={18} color="currentColor" aria-hidden="true" /></Link>}
        </header>

        <div className="vh-tabs" role="group" aria-label="Version" style={{ '--n': versions.length, '--i': versions.indexOf(version) }}>
          <span className="vh-tabs__thumb" aria-hidden="true" />
          {versions.map((v) => (
            <button type="button" key={v.id} aria-pressed={v.id === version.id} onClick={() => setParams({ version: v.id }, { replace: true })}>
              {v.label}
              {v.tag && <small data-tag={v.tag}>{{ current: 'Current', approval: 'For approval', pending: 'Not approved' }[v.tag]}</small>}
            </button>
          ))}
        </div>
        <div className="vh__grid" key={version.id}>
          <aside className="vh-side">
            <nav className="vh-history" aria-label="Patches">
              <h3>Patches<span className="vh-count">{patches.length}</span></h3>
              {!patches.length && <Empty Art={EmptyStack} title="No patches yet">Releases will be listed here.</Empty>}
              <ol className="vh-tl">
                {patches.map((p, i) => {
                  // 6 muna ang kita; kasama pa rin ang napili kahit luma
                  const hidden = !all && i >= 6 && p.id !== patch.id
                  // stagger: pababa kapag bumubukas, pataas kapag nagsasara
                  const order = i < 6 ? 0 : all ? i - 6 : patches.length - 1 - i
                  return (
                    <li key={p.id} data-hidden={hidden} style={{ '--i': order }}>
                      <div>
                        <button type="button" className="vh-item" aria-current={p.id === patch.id} onClick={() => setParams({ version: version.id, patch: p.id }, { replace: true })}>
                          <b>{p.title}</b>
                          <span className="vh-item__meta">
                            <span className="vh-ver">v{p.id}</span>
                            <time dateTime={p.date}>{formatDate(p.date).replace(/, \d{4}$/, '')}</time>
                          </span>
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ol>
              {patches.length > 6 && <MoreButton open={all} total={patches.length} onClick={() => setAll((v) => !v)} />}
            </nav>
            <Documents links={patch?.links || {}} />
          </aside>

          {patch ? (
            <>
              <Patch key={`${version.id}:${patch.id}`} patch={patch} title={feature.title} storeKey={`${featureId}:${patch.id}`} />
              <MarkSeen featureId={featureId} versionId={version.id} patchId={patches[0].id} />
            </>
          ) : (
            <article className="vh-detail">
              <Empty Art={EmptyStack} title="No patches yet">Changes, documents and suggestions for {version.label} will appear after the first patch.</Empty>
            </article>
          )}
        </div>
      </div>
    </main>
  )
}