import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'

import { Add, ArrowDown2, CloseCircle, Code, Edit2, ExportSquare, Eye, EyeSlash, Headphone, LogoutCurve, Mobile, Monitor, TickCircle, Trash, Verify } from 'iconsax-reactjs'
import { SiFigma, SiGoogledocs, SiGoogledrive, SiGoogleslides } from 'react-icons/si'
import { features } from '@/registry'
import { PRODUCT_STATUS, getVersionStatus, setVersionStatus, subscribeProductVisibility } from '@/productVisibility'
import { supabase } from '@/lib/supabase'
import { HISTORY, loadHistory } from '@/pages/Home/versionData'
import EmptyStack from '@/pages/Home/EmptyStack'
import VelocityBolt from '@/pages/Home/VelocityBolt'
import '@/pages/Home/VersionHistory.css'
import './AdminPage.css'
import useMacDialog from '@/pages/Home/useMacDialog'
import LoginBackdrop from './LoginBackdrop'
import ViaEmail from '@/pages/Home/ViaEmail'
const LINKS = {
  SRS: [SiGoogledocs, '#4285F4'], Slides: [SiGoogleslides, '#F4B400'],
  Drive: [SiGoogledrive, '#1FA463'], Figma: [SiFigma, '#F24E1E'],
}
const STATUSES = ['For Approval', 'Approved']
const VERSION_TAGS = { Current: 'current', 'For approval': 'approval', 'Not approved': 'pending' }



// Sliding thumb, gaya ng chips sa Version History
function Segmented({ label, options, value, onChange }) {
  const index = options.findIndex((o) => o.value === value)
  return (
    <div className="adm-seg" role="group" aria-label={label} style={{ '--n': options.length, '--i': index }}>
      <span aria-hidden="true" />
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.value}{o.count !== undefined && <small className="adm-count">{o.count}</small>}
        </button>
      ))}
    </div>
  )
}
const FILTERS = ['All', 'For Approval', 'Approved']
const today = () => new Date().toLocaleDateString('en-CA')
const formatDate = (d) => new Date(`${d.slice(0, 10)}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const toRows = (changes = []) => (changes.length ? changes : ['']).map((c) => (typeof c === 'string' ? { title: c, desc: '' } : { title: c.title, desc: c.desc || '' }))
const toChanges = (rows) => rows.filter((r) => r.title.trim()).map((r) => (r.desc.trim() ? { title: r.title.trim(), desc: r.desc.trim() } : r.title.trim()))

const Brand = () => <b className="adm-brand"><VelocityBolt />Velocity</b>

// Each new letter mounts on its own, so only what was just typed animates
const Typed = ({ text }) => Array.from(String(text)).map((char, i) => <span className="adm-letter" key={i}>{char}</span>)

function PatchView({ patch }) {
  const links = Object.entries(patch.links || {}).filter(([name, url]) => url && LINKS[name])
  return (
    <div className="vh adm-preview">
      <article className="vh-detail">
        <header className="vh-title">
          <h2><Typed text={patch.title || 'Untitled patch'} /></h2>
          <p>
            <span className="vh-status" data-status={patch.status}>{patch.status === 'Approved' && <Verify size={18} variant="Bold" color="currentColor" aria-hidden="true" />}{patch.status}</span>
            <span>Version <Typed text={patch.id || '0.0'} /></span>
            {patch.date && <time dateTime={patch.date}>{formatDate(patch.date)}</time>}
          </p>
        </header>
        <section className="vh-summary">
          <h3>What changed<span className="vh-count">{patch.changes.length}</span></h3>
          {!patch.changes.length && <p className="vh-none">Nothing has changed yet.</p>}
          <ul className="vh-changes">
            {patch.changes.map((c, i) => {
              const { title, desc } = typeof c === 'string' ? { title: c } : c
              return (
                <li className="vh-fold" key={i}><div><div className="vh-card">
                  <TickCircle size={22} variant="Bold" color="currentColor" aria-hidden="true" />
                  <h4><Typed text={title} /></h4>
                  {desc && <p><Typed text={desc} /></p>}
                </div></div></li>
              )
            })}
          </ul>
        </section>
        {links.length > 0 && (
          <section className="vh-files">
            <h3>Documents</h3>
            <div className="vh-docs">
              {links.map(([name, url]) => {
                const [Icon, color] = LINKS[name]
                return (
                  <a key={name} href={url} target="_blank" rel="noreferrer">
                    <Icon size={24} color={color} aria-hidden="true" />
                    <span><b>{name}</b></span>
                    <ExportSquare className="vh-docs__arrow" size={18} color="currentColor" aria-hidden="true" />
                  </a>
                )
              })}
            </div>
          </section>
        )}
        {patch.feedback?.length > 0 && (
          <section className="vh-suggest">
            <h3>Suggestions<span className="vh-count">{patch.feedback.length}</span></h3>
            <ul className="vh-notes">
              {patch.feedback.map((f, i) => (
                <li className="vh-note" key={i}>
                  <div className="vh-note__body">
                    <p className="vh-note__head"><b>{f.team}</b><span>{f.name}</span>{f.date && <time dateTime={f.date}>{new Date(f.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</time>}</p>
                    {f.text && <p className="vh-note__text">{f.text}</p>}
{f.viaEmail && <ViaEmail />}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  )
}

// Dialog na dumudulas mula sa kanan; ginagamit ng view at form
function Drawer({ label, wide, onClose, children }) {
  const [dialog, close] = useMacDialog(onClose)

  return (
    <dialog className={`adm-drawer ${wide ? 'is-wide' : ''}`} ref={dialog} aria-label={label} onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => e.target === dialog.current && close()}>
      {children(close)}
    </dialog>
  )
}

const CloseButton = ({ onClick }) => (
  <button type="button" className="adm-icon" aria-label="Close" onClick={onClick}><Add size={28} color="currentColor" style={{ rotate: '45deg' }} /></button>
)



function Login({ message }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [show, setShow] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const result = await supabase.auth.signInWithPassword({ email, password })
    setError(result.error ? result.error.message : '')
    setBusy(false)
  }

  return (
    <div className="adm-auth">
      <aside>
        <LoginBackdrop />
        <Brand />
        <div className="adm-pitch">
          <h2>Move fast. Ship clear.</h2>
          <p>Keep your team in step with every update and idea.</p>
        </div>
      </aside>
      <form onSubmit={submit}>
        <header>
          <h1>Sign in</h1>
          <p>Use your admin account to continue.</p>
        </header>
        <label className="adm-field">Email<input type="email" autoComplete="username" placeholder="name@enov8tive.com" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="adm-field">Password
          <span className="adm-password">
            <input type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="adm-icon" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} onClick={() => setShow((v) => !v)}>
              {show ? <EyeSlash size={20} color="currentColor" /> : <Eye size={20} color="currentColor" />}
            </button>
          </span>
        </label>
        {(error || message) && <p className="adm-alert" role="alert">{error || message}</p>}
        <button className="adm-btn adm-btn--primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        {message && <button type="button" className="adm-btn" onClick={() => supabase.auth.signOut()}>Sign out</button>}
      </form>
    </div>
  )
}

// Iisang modal para sa lahat ng kumpirmasyon
function Confirm({ title, message, action, danger, onConfirm, onClose }) {
  const [dialog, close] = useMacDialog(onClose)
  return (
    <dialog className="adm-confirm" ref={dialog} aria-labelledby="adm-confirm-title" onCancel={(e) => { e.preventDefault(); e.stopPropagation(); close() }}>
      <h2 id="adm-confirm-title">{title}</h2>
      <p>{message}</p>
      <footer>
        <button type="button" className="adm-btn" autoFocus onClick={() => close()}>Cancel</button>
        <button type="button" className={`adm-btn ${danger ? 'adm-btn--delete' : 'adm-btn--primary'}`} onClick={() => close(() => { onClose(); onConfirm() })}>{action}</button>
      </footer>
    </dialog>
  )
}
function Suggestion({ item, onRemove }) {
  const Icon = item.team === 'Client Experience' ? Headphone : Code
  return (
    <li>
      <i data-team={item.team} aria-hidden="true"><Icon size={18} color="currentColor" /></i>
      <div>
        <b>{item.name || item.team}</b>
{item.text && <p>{item.text}</p>}
<small>{item.team}, v{item.patch}{item.date && `, ${formatDate(item.date)}`}</small>
{item.viaEmail && <ViaEmail />}
      </div>
      <button type="button" className="adm-icon adm-delete" aria-label={`Remove suggestion from ${item.name || item.team}`} title="Remove" onClick={() => onRemove(item)}><Trash size={18} color="currentColor" /></button>
    </li>
  )
}

function PatchDrawer({ patch, productId, versionId, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    number: patch?.id ?? '', title: patch?.title ?? '', date: patch?.date ?? today(),
    status: patch?.status ?? 'For Approval', changes: toRows(patch?.changes), links: patch?.links || {},
  }))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(null)
  const [tab, setTab] = useState('Edit')
  const [open, setOpen] = useState(0) // isang change lang ang nakabukas
  const [added, setAdded] = useState(false)

  const addChange = () => {
    setForm({ ...form, changes: [...form.changes, { title: '', desc: '' }] })
    setOpen(form.changes.length)
    setAdded(true)
  }
  const removeChange = (i) => {
    setForm({ ...form, changes: form.changes.filter((_, n) => n !== i) })
    setOpen(open === i ? -1 : open > i ? open - 1 : open)
  }
  // dito ang check dahil hindi ma-focus ng browser ang nakatagong field
  const submit = (e, close) => {
    e.preventDefault()
    const missing = form.changes.findIndex((r) => !r.title.trim() && r.desc.trim())
    const bad = missing >= 0 ? missing : toChanges(form.changes).length ? -1 : 0
    if (bad >= 0) {
      setOpen(bad)
      setTab('Edit')
      return setError(`Add a title to change ${bad + 1}.`)
    }
    setError('')
    setAsking(() => close)
  }
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  // Collapse the row first, then remove it
  const removeLink = (name, button) => {
    const drop = () => setForm((current) => {
      const { [name]: _, ...links } = current.links
      return { ...current, links }
    })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return drop()
    const row = button.closest('.adm-link')
    button.disabled = true
    row.animate(
      [{ height: `${row.offsetHeight}px`, opacity: 1 }, { height: 0, minHeight: 0, marginBottom: '-8px', opacity: 0, translate: '-12px 0' }],
      { duration: 300, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards' },
    ).onfinish = drop
  }
  const setChange = (i, key, value) => setForm({ ...form, changes: form.changes.map((r, n) => (n === i ? { ...r, [key]: value } : r)) })

  const save = async (close) => {
    setBusy(true)
    const row = {
      ...form,
      product_id: productId,
      version_id: versionId,
      number: form.number.trim(),
      title: form.title.trim(),
      changes: toChanges(form.changes),
      links: Object.fromEntries(Object.entries(form.links).filter(([, url]) => url)),
    }
    const { error: failed } = patch
      ? await supabase.from('patches').update(row).eq('id', patch.dbId)
      : await supabase.from('patches').insert(row)
    setBusy(false)
    if (failed) return setError(failed.code === '23505' ? 'That patch number already exists for this version.' : failed.message)
    close(() => onSaved(patch ? 'Changes saved.' : 'Patch published.'))
  }

  const preview = { ...form, id: form.number, changes: toChanges(form.changes), feedback: patch?.feedback }

  return (
    <Drawer label={patch ? 'Edit patch' : 'New patch'} wide onClose={onClose}>
      {(close) => (
      <form onSubmit={(e) => submit(e, close)}>
        <header>
          <h2>{patch ? 'Edit patch' : 'New patch'}</h2>
          <CloseButton onClick={() => close()} />
        </header>
        <div className="adm-switch"><Segmented label="View" value={tab} onChange={setTab} options={[{ value: 'Edit' }, { value: 'Preview' }]} /></div>
        <div className="adm-split" data-tab={tab}>
        <div className="adm-drawer__body">
          <label className="adm-field">Title<input required autoFocus placeholder="e.g. Patient list improvements" value={form.title} onChange={set('title')} /></label>
          <div className="adm-row">
            <label className="adm-field">Patch number<input required placeholder="e.g. 2.1" value={form.number} onChange={set('number')} /></label>
            <label className="adm-field">Date<input type="date" required value={form.date} onChange={set('date')} /></label>
          </div>
          <div className="adm-field">Status
            <Segmented label="Status" value={form.status} onChange={(status) => setForm({ ...form, status })} options={STATUSES.map((value) => ({ value }))} />
          </div>
          <fieldset>
            <legend>What changed <span className="adm-count">{form.changes.length}</span></legend>
            <ol className="adm-changes">
              {form.changes.map((row, i) => (
                <li key={i} data-open={open === i}>
                  <div className="adm-change__head">
                    <button type="button" aria-expanded={open === i} onClick={() => { setAdded(false); setOpen(open === i ? -1 : i) }}>
                      <span className="adm-count">{i + 1}</span>
                      <span>{row.title || 'Untitled change'}</span>
                      <ArrowDown2 size={16} color="currentColor" aria-hidden="true" />
                    </button>
                    {form.changes.length > 1 && <button type="button" className="adm-icon adm-delete" aria-label={`Remove change ${i + 1}`} onClick={() => removeChange(i)}><Trash size={18} color="currentColor" /></button>}
                  </div>
                  <div className="adm-collapse">
                    <div>
                      <div className="adm-change">
                        <label className="adm-field">Title<input autoFocus={added && open === i} placeholder="e.g. Status filter" value={row.title} onChange={(e) => setChange(i, 'title', e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addChange() } }} /></label>
                        <label className="adm-field">Description<textarea rows={2} placeholder="e.g. Narrow the list to one status." value={row.desc} onChange={(e) => setChange(i, 'desc', e.target.value)} /></label>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <button type="button" className="adm-btn adm-add" onClick={addChange}><Add size={20} color="currentColor" aria-hidden="true" />Add change</button>
          </fieldset>
          <fieldset>
            <legend>Links (optional)</legend>
            {Object.entries(LINKS).filter(([name]) => form.links[name] !== undefined).map(([name, [Icon, color]]) => (
              <div key={name} className="adm-link">
                <Icon size={20} color={color} aria-hidden="true" />
                <span>{name}</span>
                <input type="url" autoFocus={!form.links[name]} aria-label={`${name} link`} placeholder={`Paste the ${name} link`} value={form.links[name]} onChange={(e) => setForm({ ...form, links: { ...form.links, [name]: e.target.value } })} />
                <button type="button" className="adm-icon adm-delete" aria-label={`Remove ${name} link`} onClick={(e) => removeLink(name, e.currentTarget)}><Trash size={18} color="currentColor" /></button>
              </div>
            ))}
            <div className="adm-linkadd">
              {Object.entries(LINKS).filter(([name]) => form.links[name] === undefined).map(([name, [Icon, color]]) => (
                <button key={name} type="button" className="adm-btn" onClick={() => setForm({ ...form, links: { ...form.links, [name]: '' } })}>
                  <Icon size={16} color={color} aria-hidden="true" />Add {name}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <aside className="adm-pane" aria-label="Preview"><PatchView patch={preview} /></aside>
        </div>
        <footer>
          {error && <p className="adm-alert" role="alert">{error}</p>}
          <button type="button" className="adm-btn" onClick={() => close()}>Cancel</button>
          <button className="adm-btn adm-btn--primary" disabled={busy}>{busy ? 'Saving…' : patch ? 'Save changes' : 'Publish patch'}</button>
        </footer>
        {asking && (
          <Confirm
            title={patch ? 'Save changes?' : 'Publish this patch?'}
            message={patch ? 'The updated patch will show in Version History right away.' : `Patch ${form.number} will be visible to everyone in Version History.`}
            action={patch ? 'Save changes' : 'Publish patch'}
            onConfirm={() => save(asking)}
            onClose={() => setAsking(null)}
          />
        )}
      </form>
      )}
    </Drawer>
  )
}

function Dashboard() {
  const [productId, setProductId] = useState(features[0].id)
  const [versionId, setVersionId] = useState(features[0].versions[0].id)
  const [filter, setFilter] = useState('All')
  const [drawer, setDrawer] = useState(null) // null = sarado, { patch } = bukas
  const [viewing, setViewing] = useState(null)
  const [ask, setAsk] = useState(null)
  const [allNotes, setAllNotes] = useState(false)
  const [team, setTeam] = useState('All')
  const [note, setNote] = useState('')
  const [scope, setScope] = useState('This version')
  // "mixed" kapag magkakaiba ang status ng mga version
  const productStatus = useSyncExternalStore(subscribeProductVisibility, () => {
    if (scope !== 'All versions') return getVersionStatus(productId, versionId)
    const all = new Set(features.find((f) => f.id === productId).versions.map((v) => getVersionStatus(productId, v.id)))
    return all.size === 1 ? [...all][0] : 'mixed'
  }, () => 'live')


  useEffect(() => {
    if (!note) return undefined
    const id = setTimeout(() => setNote(''), 3500)
    return () => clearTimeout(id)
  }, [note])

  const [email, setEmail] = useState('')
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email || '')) }, [])

  const product = features.find((f) => f.id === productId)
  const patches = HISTORY[productId]?.[versionId] || []
  const count = (status) => (status === 'All' ? patches.length : patches.filter((p) => p.status === status).length)
  const shown = filter === 'All' ? patches : patches.filter((p) => p.status === filter)

  const version = product.versions.find((v) => v.id === versionId)
  const tagLabel = Object.keys(VERSION_TAGS).find((label) => VERSION_TAGS[label] === version.tag)

  const suggestions = patches.flatMap((p) => p.feedback.map((f) => ({ ...f, patch: p.id }))).sort((a, b) => String(b.date).localeCompare(String(a.date)))
  const teams = ['All', ...new Set(suggestions.map((f) => f.team))]
  const teamNotes = team === 'All' ? suggestions : suggestions.filter((f) => f.team === team)

  const changeTag = async (label) => {
    const tag = VERSION_TAGS[label]
    const rows = [{ product_id: productId, version_id: versionId, tag }]
    // isa lang ang Current, maliban sa Desktop/Mobile na magkasabay
    if (tag === 'current' && product.platform !== 'both') {
      product.versions
        .filter((v) => v.id !== versionId && v.tag === 'current')
        .forEach((v) => rows.push({ product_id: productId, version_id: v.id, tag: 'pending' }))
    }
    const { error } = await supabase.from('version_status').upsert(rows)
    if (error) return setNote({ error: error.message })
    await loadHistory()
    setNote(`${version.label} is now “${label}”.`)
  }


  const finish = async (message) => {
    setDrawer(null)
    await loadHistory()
    setNote(message)
  }

  const remove = (p) => setAsk({
    title: 'Delete this patch?',
    message: `“${p.title}” and its suggestions will be permanently deleted.`,
    action: 'Delete patch',
    danger: true,
    onConfirm: async () => {
      const { error } = await supabase.from('patches').delete().eq('id', p.dbId)
      if (error) return setNote({ error: error.message })
      finish('Patch deleted.')
    },
  })

  const removeSuggestion = (item) => setAsk({
    title: 'Remove this suggestion?',
    message: `The suggestion from ${item.name || item.team} will be permanently deleted.`,
    action: 'Remove',
    danger: true,
    onConfirm: async () => {
      setNote('')
      const { data, error } = await supabase.from('suggestions').delete().eq('id', item.id).select()
      if (error || !data.length) return setNote({ error: error?.message || 'You don’t have permission to remove this.' })
      await loadHistory()
      setNote('Suggestion removed.')
    },
  })

  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <Brand />
        <nav aria-label="Products">
          {[['mobile', 'Mobile', Mobile], ['desktop', 'Desktop', Monitor]].map(([platform, label, Device]) => (
            <div className="adm-group" key={platform}>
              <h3><Device size={16} color="currentColor" aria-hidden="true" />{label}</h3>
              {features.filter((f) => f.platform === platform || f.platform === 'both').map((f) => {
                // ang "both" ay may sariling version para sa bawat platform
                const both = f.platform === 'both'
                const target = both ? platform : f.versions[0].id
                const active = f.id === productId && (!both || versionId === platform)
                const lists = both ? [HISTORY[f.id]?.[platform] || []] : Object.values(HISTORY[f.id] || {})
                return (
                  <button key={f.id} type="button" aria-current={active ? 'page' : undefined} onClick={() => { setProductId(f.id); setVersionId(target); setNote('') }}>
                    <span>{f.title}</span>
                    <small className="adm-count">{lists.reduce((n, list) => n + list.length, 0)}</small>
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="adm-user">
          <i aria-hidden="true">{email.charAt(0).toUpperCase()}</i>
          <div><b>{email.split('@')[0]}</b><small>Administrator</small></div>
          <button type="button" className="adm-icon" aria-label="Sign out" title="Sign out" onClick={() => setAsk({ title: 'Sign out?', message: 'You will need your password to sign in again.', action: 'Sign out', onConfirm: () => supabase.auth.signOut() })}><LogoutCurve size={20} color="currentColor" /></button>
        </div>
      </aside>

      <section className="adm-main">
      <header className="adm-head">
        <div>
          <h1>{product.title}</h1>
          <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        <Link className="adm-btn" to={`/history/${productId}?version=${versionId}`}><ExportSquare size={18} color="currentColor" aria-hidden="true" />View history</Link>
        <button type="button" className="adm-btn adm-btn--primary" onClick={() => { setNote(''); setDrawer({}) }}><Add size={20} color="currentColor" aria-hidden="true" />New patch</button>
      </header>

      <div className="adm-tabs" role="group" aria-label="Version" style={{ '--i': product.versions.findIndex((v) => v.id === versionId) }}>
        <span aria-hidden="true" />
        {product.versions.map((v) => (
          <button key={v.id} type="button" aria-pressed={v.id === versionId} onClick={() => { setVersionId(v.id); setNote('') }}>{v.label}</button>
        ))}
      </div>

      <div className="adm-grid">
        <div className="adm-col">
                   <section className="adm-card">
            <header>
              <h2>Patches</h2>
              <Segmented label="Filter by status" value={filter} onChange={setFilter} options={FILTERS.map((value) => ({ value, count: count(value) }))} />
            </header>
            <ul className="adm-list" key={`${productId}:${versionId}:${filter}`}>
              {shown.map((p, i) => (
                <li key={p.dbId} style={{ '--d': `${Math.min(i, 8) * 50}ms` }}>
                  <div className="adm-info">
                    <h2><button type="button" onClick={() => setViewing(p)}>{p.title}</button></h2>
                    <p><span className="adm-count">v{p.id}</span>{formatDate(p.date)}<span>{p.changes.length} {p.changes.length === 1 ? 'change' : 'changes'}</span>{p.feedback.length > 0 && <span>{p.feedback.length} {p.feedback.length === 1 ? 'suggestion' : 'suggestions'}</span>}</p>
                  </div>
                  <span className="adm-status" data-status={p.status}>{p.status === 'Approved' && <Verify size={18} variant="Bold" color="currentColor" aria-hidden="true" />}{p.status}</span>
                  <button type="button" className="adm-icon" aria-label={`Edit ${p.title}`} title="Edit" onClick={() => { setNote(''); setDrawer({ patch: p }) }}><Edit2 size={18} color="currentColor" /></button>
                  <button type="button" className="adm-icon adm-delete" aria-label={`Delete ${p.title}`} title="Delete" onClick={() => remove(p)}><Trash size={18} color="currentColor" /></button>
                </li>
              ))}
              {!shown.length && (
                <li className="adm-empty">
                  <EmptyStack />
                  <b>{patches.length ? 'Nothing with this status' : 'No patches yet'}</b>
                  <p>{patches.length ? 'Pick another filter to see more.' : 'Publish the first patch for this version.'}</p>
                </li>
              )}
            </ul>
          </section>
        </div>

        <aside className="adm-col">
          <section className="adm-card">
            <header><h2>Version status</h2></header>
            <p>Shown on the Home page</p>
            <div className="adm-options" role="group" aria-label="Version status">
              {Object.keys(VERSION_TAGS).map((label) => (
                <button key={label} type="button" aria-pressed={label === tagLabel} onClick={() => label !== tagLabel && setAsk({
                  title: 'Change version status?',
                  message: `${product.title}, ${version.label} will show as “${label}” on the Home page.`,
                  action: 'Change status',
                  onConfirm: () => changeTag(label),
                })}>
                  {label}
                  {label === tagLabel && <TickCircle size={20} variant="Bold" color="currentColor" aria-hidden="true" />}
                </button>
              ))}
            </div>
          </section>

          <section className="adm-card">
            <header><h2>Visibility</h2></header>
            <p>{productStatus === 'mixed' ? 'Versions have different settings.' : productStatus === 'live' ? 'People can open this.' : 'Shown on the Home page, but not yet open.'}</p>
            <Segmented label="Apply to" value={scope} onChange={setScope} options={[{ value: 'This version' }, { value: 'All versions' }]} />
            <div className="adm-options" role="group" aria-label="Visibility">
              {Object.entries(PRODUCT_STATUS).map(([value, label]) => {
                const whole = scope === 'All versions'
                const target = whole ? `${product.title} (all versions)` : `${product.title}, ${version.label}`
                return (
                  <button key={value} type="button" aria-pressed={value === productStatus} onClick={() => value !== productStatus && setAsk({
                    title: 'Change visibility?',
                    message: `${target} will show as “${label}” on the Home page.`,
                    action: 'Change visibility',
                    onConfirm: async () => {
                      const ids = whole ? product.versions.map((v) => v.id) : [versionId]
                      const error = await setVersionStatus(productId, ids, value)
                      setNote(error ? { error: error.message } : `${target} is now “${label}”.`)
                    },
                  })}>
                    {label}
                    {value === productStatus && <TickCircle size={20} variant="Bold" color="currentColor" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
          </section>

          <section className="adm-card">
            <header><h2>Latest suggestions</h2></header>
            {!suggestions.length && <p>No suggestions yet.</p>}
            <ul className="adm-feed">
              {suggestions.slice(0, 3).map((f) => <Suggestion key={f.id} item={f} onRemove={removeSuggestion} />)}
            </ul>
            {suggestions.length > 3 && (
              <button type="button" className="adm-btn adm-more" onClick={() => { setTeam('All'); setAllNotes(true) }}>View all {suggestions.length}</button>
            )}
          </section>
        </aside>
      </div>
      </section>

      {note && (
        <div className="adm-toast" data-error={Boolean(note.error)} role={note.error ? 'alert' : 'status'} key={note.error || note}>
          {note.error ? <CloseCircle size={22} variant="Bold" color="currentColor" aria-hidden="true" /> : <TickCircle size={22} variant="Bold" color="currentColor" aria-hidden="true" />}
          <span>{note.error || note}</span>
          <button type="button" className="adm-icon" aria-label="Dismiss" onClick={() => setNote('')}><Add size={20} color="currentColor" style={{ rotate: '45deg' }} /></button>
        </div>
      )}

      {ask && <Confirm {...ask} onClose={() => setAsk(null)} />}

      {allNotes && (
        <Drawer label="All suggestions" onClose={() => setAllNotes(false)}>
          {(close) => (
            <div>
              <header>
                <h2>Suggestions ({suggestions.length})</h2>
                <CloseButton onClick={() => close()} />
              </header>
              <div className="adm-pane adm-all">
                <Segmented label="Team" value={team} onChange={setTeam} options={teams.map((value) => ({ value }))} />
                <ul className="adm-feed">
                  {teamNotes.map((f) => <Suggestion key={f.id} item={f} onRemove={removeSuggestion} />)}
                </ul>
              </div>
            </div>
          )}
        </Drawer>
      )}

      {viewing && (
        <Drawer label={viewing.title} onClose={() => setViewing(null)}>
          {(close) => (
            <div className="adm-drawer__view">
              <header>
                <h2>Preview</h2>
                <button type="button" className="adm-btn" onClick={() => close(() => { setViewing(null); setDrawer({ patch: viewing }) })}><Edit2 size={18} color="currentColor" aria-hidden="true" />Edit</button>
                <CloseButton onClick={() => close()} />
              </header>
              <div className="adm-pane"><PatchView patch={viewing} /></div>
            </div>
          )}
        </Drawer>
      )}
      {drawer && <PatchDrawer patch={drawer.patch} productId={productId} versionId={versionId} onClose={() => setDrawer(null)} onSaved={finish} />}
    </div>
  )
}

export default function AdminPage() {
  const [state, setState] = useState({ loading: true })

  useEffect(() => {
    const check = async (session) => {
      if (!session) return setState({})
      const { data } = await supabase.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle()
      setState({ admin: Boolean(data), denied: !data })
    }
    supabase.auth.getSession().then(({ data }) => check(data.session))
    // setTimeout: iwas deadlock kapag tumawag ng Supabase sa loob ng auth callback
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setTimeout(() => check(session), 0))
    return () => data.subscription.unsubscribe()
  }, [])

  if (state.loading) return null

  return (
    <main className="adm">
      {state.admin ? <Dashboard /> : <Login message={state.denied ? 'This account has no access.' : ''} />}
    </main>
  )
}