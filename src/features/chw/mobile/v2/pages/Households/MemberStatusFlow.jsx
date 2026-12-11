import { useEffect, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import sleepArt from '@/features/chw/mobile/v2/assets/sleep.svg'
import { Avatar, Demo, PatientTags, Tick, LockIcon, ListRowSkeleton, TYPE_TAG, TYPE_OPTIONS } from './HouseholdMembers'
import { ConfirmSheet } from './HouseholdCreate'
import { OptionSheet } from './HouseholdActions'
import '../CHW/PatientList.css'
import '../CHW/AddPatient.css'
import './HouseholdList.css'
import './HouseholdCreate.css'
import './HouseholdMembers.css'
import './HouseholdActions.css'
import './HouseholdAddMember.css'

const REASONS = ['Marriage', 'Death', 'Overseas Work', 'Live-in Contract Termination', 'Other (specify)']
const TRANSFER_REASONS = ['Work Necessity', 'Domestic Dispute', 'Lease Contract Termination', 'Eviction', 'Other (specify)']
const NEEDS_SPECIFY = ['Other Relative', 'Non-Relative']
const PAGE = 8
const ROLE_LABELS = new Set(Object.values(TYPE_TAG).map((t) => t.label))
const HEAD = 'Household Head'
const isHead = (m) => m.tags.some((t) => t.label === HEAD)
const setRole = (m, type) => ({
  ...m,
  tags: [{ ...(TYPE_TAG[type] || TYPE_TAG.Other) }, ...m.tags.filter((t) => !ROLE_LABELS.has(t.label))],
})
const roleLabel = (m) => m.tags.find((t) => ROLE_LABELS.has(t.label))?.label
// First name lang para maikli: "Dela Cruz, Rafael D." -> "Rafael"
const firstName = (name = '') => (name.split(',')[1] || name).trim().replace(/(\s+[A-Z]\.)+$/, '')
const formatDate = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const todayIso = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const Icon = (props) => <SolarIcon focusable={false} {...props} />
const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
    <path d="M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z" />
  </svg>
)

export default function MemberStatusFlow({ kind, member, members, household, households = [], getRoster, onTransfer, onApply, onClose }) {
  const restoring = kind === 'reactivate'
  const resolving = kind === 'resolve' // member = kasalukuyang Household Head
  const moving = kind === 'transfer'
  // Naka-freeze sa umpisa para hindi magbago ang screen pagkatapos mag-save
  const [{ wasHead, candidates, noHead }] = useState(() => {
    const others = members.filter((m) => m.id !== member.id && m.status === 'Active')
    if (kind === 'resolve') return { wasHead: false, candidates: others.filter((m) => m.needsRole), noHead: false }
    return { wasHead: isHead(member), candidates: others, noHead: !others.some(isHead) }
  })
  const needsHead = !restoring && !resolving && wasHead && candidates.length > 0
  const flow = resolving ? ['roles'] : [
    ...(needsHead ? ['head', ...(candidates.length > 1 ? ['roles'] : [])] : []),
    ...(moving ? ['destination', 'details', 'type'] : ['details']),
  ]
  const [view, setView] = useState(flow[0])
  const [roles, setRoles] = useState({})
  const [q, setQ] = useState('')
  const [headId, setHeadId] = useState(null)
  const [destId, setDestId] = useState(null)
  const [visible, setVisible] = useState(PAGE)
  const [reason, setReason] = useState('')
  const [specify, setSpecify] = useState('')
  const [since, setSince] = useState('')
  const [notes, setNotes] = useState('')
  const [type, setType] = useState('')
  const [typeNote, setTypeNote] = useState('')
  const [picker, setPicker] = useState(false)
  const [dlg, setDlg] = useState(null)
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timers = useRef([])
  const body = useRef(null)
  const sentinel = useRef(null)

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const at = flow.indexOf(view)
  const last = at === flow.length - 1
  const goView = (next) => { setQ(''); setVisible(PAGE); setView(next) }
  const picking = view === 'head'
  const choosing = view === 'destination'
  const form = view === 'details' || view === 'type'
  const newHead = resolving ? member : candidates.find((m) => m.id === headId)
  const rest = candidates.filter((m) => m.id !== headId)
  const STEP_TITLES = {
    head: 'Select New Household Head', roles: 'Set Relationships', destination: 'Select Destination',
    details: moving ? 'Transfer Details' : 'Member Details', type: 'Member Type',
  }
  const roleOf = (m) => roles[m.id] || ''
  const pending = rest.filter((m) => !roleOf(m)).length
  const pickHead = (id) => {
    if (id !== headId) setRoles({})
    setHeadId(id)
  }
  const text = q.trim().toLowerCase()
  const shown = candidates.filter((m) => m.name.toLowerCase().includes(text) || m.mrn.toLowerCase().includes(text))

  /* ----- destination ----- */
  const places = households.filter((h) => h.id !== household?.id && h.status === 'Active'
    && (h.name.toLowerCase().includes(text) || h.id.toLowerCase().includes(text) || h.place.toLowerCase().includes(text)))
  const hasMore = places.length > visible
  const dest = households.find((h) => h.id === destId)
  const destHead = dest ? getRoster?.(dest).find((m) => m.id !== member.id && m.status === 'Active' && isHead(m)) : null
  const destHasHead = Boolean(destHead)
  const typeItems = [HEAD, ...TYPE_OPTIONS]
  const [typeError, setTypeError] = useState('')
  const pickDest = (id) => {
    if (id !== destId) { setType(''); setTypeNote(''); setTypeError('') }
    setDestId(id)
  }

  useEffect(() => {
    if (!choosing || !hasMore || !sentinel.current) return undefined
    let timeout
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !timeout) timeout = setTimeout(() => setVisible((n) => n + PAGE), 700)
    }, { root: body.current })
    observer.observe(sentinel.current)
    return () => { observer.disconnect(); clearTimeout(timeout) }
  }, [choosing, hasMore, visible, text])

  /* ----- validation ----- */
  const other = reason === 'Other (specify)'
  const detailsOk = Boolean(reason && since && since <= todayIso() && (!other || specify.trim()))
  const needsKind = NEEDS_SPECIFY.includes(type)
  const restoreType = noHead ? HEAD : type
  const ready = restoring ? Boolean(restoreType)
    : moving && view === 'type' ? Boolean(dest && type && (!needsKind || typeNote.trim()))
    : detailsOk
  const canContinue = picking ? Boolean(headId) : choosing ? Boolean(destId) : view === 'details' ? detailsOk : true

  const dirty = Boolean(headId || destId || reason || since || notes || type || Object.keys(roles).length)
  const title = resolving ? 'Set Relationships' : moving ? 'Transfer Member' : restoring ? 'Restore Member' : 'Deactivate Member'
  const action = restoring ? 'Restore Member'
    : moving ? (wasHead ? 'Transfer Household Head' : 'Transfer Member')
    : wasHead ? 'Deactivate Household Head' : 'Deactivate Member'

  const leave = (result) => {
    if (leaving) return
    setLeaving(true)
    later(() => onClose(result), 340)
  }
  const closeDlg = (after) => {
    if (dlgOut) return
    setDlgOut(true)
    later(() => { setDlg(null); setDlgOut(false); after?.() }, 220)
  }
  const back = () => {
    if (at > 0) return goView(flow[at - 1])
    if (dirty) return setDlg('discard')
    leave()
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !dlg && !picker && back()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const apply = () => {
    if (busy) return
    setBusy(true)
    later(() => {
      const now = new Date()
      const today = formatDate(now)
      if (resolving) {
        onApply((list) => list.map((m) => {
          if (!roles[m.id]) return m
          const to = TYPE_TAG[roles[m.id]].label
          return { ...setRole(m, roles[m.id]), needsRole: false, prevRole: undefined,
            log: [{ type: 'role', date: today, role: to }, ...(m.log || [])] }
        }))
        setBusy(false)
        return leave({ message: 'Relationships saved' })
      }
      const why = other ? specify.trim() : reason
      const date = since ? formatDate(new Date(`${since}T00:00:00`)) : today
      const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
      const out = moving ? { type: 'transferred_out', date, time, to: dest.name, reason: why, notes: notes.trim() } : null

      onApply((list) => list.map((m) => {
        const log = m.log || []
        if (m.id === member.id) {
          if (restoring) {
            return { ...setRole(m, restoreType), needsRole: false, status: 'Active', reason: undefined, date: undefined, notes: undefined,
              log: [{ type: 'reactivated', date: today, role: TYPE_TAG[restoreType].label }, ...log] }
          }
          if (moving) {
            return { ...m, status: 'Transferred', to: dest.name, reason: why, date, time, notes: notes.trim(), needsRole: false,
              log: [out, ...log] }
          }
          return { ...m, status: 'Inactive', reason: why, date, notes: notes.trim(),
            log: [{ type: 'deactivated', date, time, reason: why, notes: notes.trim() }, ...log] }
        }
        if (needsHead && m.id === headId) {
          return { ...setRole(m, HEAD), needsRole: false, log: [{ type: 'head', date: today }, ...log] }
        }
        if (needsHead && m.status === 'Active') {
          const value = roleOf(m)
          const from = m.needsRole ? m.prevRole : roleLabel(m)
          const to = TYPE_TAG[value || 'Not sure yet'].label
          return { ...setRole(m, value || 'Not sure yet'), needsRole: !value, prevRole: value ? undefined : from,
            log: from === to ? log : [{ type: 'role', date: today, role: to }, ...log] }
        }
        return m
      }))

      if (moving) {
        onTransfer({
          ...setRole(member, type), status: 'Active', needsRole: false, joined: date,
          reason: undefined, date: undefined, time: undefined, to: undefined, notes: notes.trim(),
          typeNote: needsKind ? typeNote.trim() : '',
          log: [{ type: 'transferred_in', date, time, from: household.name, role: TYPE_TAG[type].label, reason: why, notes: notes.trim() }, ...(member.log || [])],
        }, dest)
      }
      setBusy(false)
      closeDlg(() => setDlg('success'))
    }, 750)
  }
  const done = () => closeDlg(() => leave({
    message: restoring ? 'Member restored' : moving ? 'Member transferred' : 'Member deactivated',
    highlight: member.id,
  }))

  const select = (id, label, value, placeholder) => (
    <div className="ap-field">
      <label className="ap-label" htmlFor={id}>{label}<span className="ap-req" aria-hidden="true">*</span></label>
      <button type="button" id={id} aria-haspopup="dialog"
        className={`ap-input ap-select${value ? '' : ' is-placeholder'}`} onClick={() => setPicker(true)}>
        <span>{value || placeholder}</span>
        <Icon name="down" size={16} />
      </button>
    </div>
  )
  const textField = (id, label, value, onChange) => (
    <div className="ap-field">
      <label className="ap-label" htmlFor={id}>{label}<span className="ap-req" aria-hidden="true">*</span></label>
      <input id={id} className="ap-input" value={value} maxLength={100} onChange={(e) => onChange(e.target.value)} />
    </div>
  )

  const sheet = view === 'roles'
    ? { title: 'Select Relationship', items: TYPE_OPTIONS, value: roles[picker] || '', choose: (v) => setRoles((r) => ({ ...r, [picker]: v })) }
    : restoring || view === 'type'
      ? { title: 'Select a Member Type', items: restoring ? TYPE_OPTIONS : typeItems, value: type, choose: (v) => {
          if (!restoring && v === HEAD && destHead) {
            setType('')
            setTypeNote('')
            return setTypeError(`${dest.name} already has a Household Head. Choose another member type.`)
          }
          setTypeError('')
          setType(v)
          setTypeNote('')
        } }
      : { title: moving ? 'Reason for Transfer' : 'Reason for Deactivation', items: moving ? TRANSFER_REASONS : REASONS, value: reason, choose: setReason }

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="ms-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={back}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="ms-title">{title}</h1>
          <span className="pl-topbar__spacer" />
        </header>

        {flow.length > 1 && (
          <div className="hc-stepper am-stepper" role="group" aria-label={`Step ${at + 1} of ${flow.length}`}>
            <p className="hc-step__title"><b>Step {at + 1} of {flow.length}:</b> {STEP_TITLES[view]}</p>
            <div className="hc-step__bars" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${flow.length}, 1fr)` }}>
              {flow.map((v, i) => <i key={v} className={i === at ? 'is-now' : i < at ? 'is-done' : ''} />)}
            </div>
          </div>
        )}

        {(picking || choosing) && (
          <div className="am-tools">
            <label className="pl-search hc-pick__search">
              <MagnifierIcon size={20} aria-hidden="true" />
              <input type="search" value={q} aria-label={choosing ? 'Search household' : 'Search household member'}
                placeholder={choosing ? 'Search household name or ID...' : 'Search household member...'}
                onChange={(e) => { setQ(e.target.value); setVisible(PAGE) }} />
            </label>
            <p className="am-count" aria-live="polite">
              {choosing
                ? `${places.length} ${places.length === 1 ? 'household' : 'households'}`
                : `${shown.length} ${shown.length === 1 ? 'member' : 'members'}`}
            </p>
          </div>
        )}

        <div className={form ? 'ap-scroll' : 'am-body'} key={view} ref={body}>
          {picking ? (
            shown.length ? (
              <ul className="pl-list mem-list" role="radiogroup" aria-label="Household members">
                {shown.map((m, i) => {
                  const on = headId === m.id
                  return (
                    <li key={m.id} style={{ '--i': i % PAGE }}>
                      <button type="button" role="radio" aria-checked={on} className={`pl-row mem-pick${on ? ' is-on' : ''}`} onClick={() => pickHead(m.id)}>
                        <span className="pl-row__top">
                          <Avatar patient={m} />
                          <span className="pl-row__id"><strong>{m.name}</strong><Demo p={m} /></span>
                          <Tick on={on} />
                        </span>
                        <PatientTags p={m} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : <p className="pl-empty">No household members match your search.</p>
          ) : choosing ? (
            places.length ? (
              <>
                <ul className="pl-list mem-list" role="radiogroup" aria-label="Households">
                  {places.slice(0, visible).map((h, i) => {
                    const on = destId === h.id
                    return (
                      <li key={h.id} style={{ '--i': i % PAGE }}>
                        <button type="button" role="radio" aria-checked={on} className={`pl-row hl-row mem-pick${on ? ' is-on' : ''}`} onClick={() => pickDest(h.id)}>
                          <span className="pl-row__top">
                            <span className="pl-avatar pl-avatar--user hl-avatar" aria-hidden="true">
                              {h.photo ? <img className="hl-avatar__img" src={h.photo} alt="" /> : <HomeGlyph />}
                            </span>
                            <span className="pl-row__id">
                              <strong>{h.name}</strong>
                              <span className="pl-row__meta"><span className="pl-tag pl-tag--mrn">{h.id}</span></span>
                            </span>
                            <Tick on={on} />
                          </span>
                          <span className="hl-addr"><Icon name="pin" size={16} />{h.place}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
                {hasMore && <ul className="pl-list mem-list" ref={sentinel} aria-busy="true" aria-label="Loading more"><ListRowSkeleton /></ul>}
              </>
            ) : <p className="pl-empty">No households match your search.</p>
          ) : view === 'roles' ? (
            <ul className="am-rel" aria-label="Member relationships">
              {rest.map((m) => {
                const value = roleOf(m)
                const was = m.needsRole ? m.prevRole : roleLabel(m)
                return (
                  <li key={m.id} className="am-rel__card">
                    <div className="am-rel__who">
                      <Avatar patient={m} />
                      <span className="am-rel__txt">
                        <strong>{m.name}</strong>
                        {was && <small>Before: {was}{resolving ? '' : ` of ${firstName(member.name)}`}</small>}
                      </span>
                    </div>
                    <div className="ap-field am-rel__field">
                      <label className="ap-label" htmlFor={`rel-${m.id}`}>{firstName(m.name)} is {firstName(newHead?.name)}’s…</label>
                      <button type="button" id={`rel-${m.id}`} aria-haspopup="dialog"
                        className={`ap-input ap-select${value ? '' : ' is-placeholder'}`} onClick={() => setPicker(m.id)}>
                        <span>{value || 'Tap to choose'}</span>
                        <Icon name="down" size={16} />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <>
              <section className="ap-card am-summary" style={{ '--i': 0 }} aria-label="Selected member">
                <div className="pl-row mem-summary">
                  <span className="pl-row__top">
                    <Avatar patient={member} />
                    <span className="pl-row__id"><strong>{member.name}</strong><Demo p={member} /></span>
                  </span>
                  <PatientTags p={member} />
                </div>
              </section>

              <section className="ap-card" style={{ '--i': 1 }} aria-label={STEP_TITLES[view]}>
                <div className="ap-fields">
                  {view === 'type' ? (
                    <>
                      <div className="ap-field">
                        <label className="ap-label" htmlFor="ms-type">Member Type in {dest?.name}<span className="ap-req" aria-hidden="true">*</span></label>
                        <button type="button" id="ms-type" aria-haspopup="dialog"
                          className={`ap-input ap-select${type ? '' : ' is-placeholder'}${typeError ? ' is-invalid' : ''}`}
                          aria-invalid={typeError ? 'true' : undefined} onClick={() => setPicker(true)}>
                          <span>{type || 'Select a member type...'}</span>
                          <Icon name="down" size={16} />
                        </button>
                        {typeError && <div className="ap-msg" role="alert"><span className="ap-msg__err">{typeError}</span></div>}
                      </div>
                      {needsKind && textField('ms-kind', 'Specify', typeNote, setTypeNote)}
                    </>
                  ) : restoring ? (
                    noHead ? (
                      <div className="ap-field">
                        <label className="ap-label" htmlFor="ms-type">Member Type</label>
                        <span className="hc-lock">
                          <input id="ms-type" className="ap-input" readOnly tabIndex={-1} value={HEAD} />
                          <LockIcon />
                        </span>
                      </div>
                    ) : select('ms-type', 'Member Type', type, 'Select a member type...')
                  ) : (
                    <>
                      {select('ms-reason', moving ? 'Reason for Transfer' : 'Reason for Deactivation', reason, 'Select a reason...')}
                      {other && textField('ms-specify', 'Specify', specify, setSpecify)}
                      <div className="ap-field">
                        <label className="ap-label" htmlFor="ms-since">{moving ? 'Transferred Since' : 'Inactive Since'}<span className="ap-req" aria-hidden="true">*</span></label>
                        <input id="ms-since" className="ap-input" type="date" max={todayIso()} value={since} onChange={(e) => setSince(e.target.value)} />
                      </div>
                      <div className="ap-field">
                        <label className="ap-label" htmlFor="ms-notes">Notes/Remarks<span className="ap-opt">Optional</span></label>
                        <textarea id="ms-notes" className="ap-input hd-deactivation__notes" value={notes} maxLength={240} onChange={(e) => setNotes(e.target.value)} />
                        <div className="hd-deactivation__count">{notes.length}/240</div>
                      </div>
                    </>
                  )}
                </div>
              </section>
            </>
          )}
        </div>

        <footer className="ap-actions">
          {at > 0 && <button type="button" className="ap-btn ap-btn--ghost" onClick={() => goView(flow[at - 1])}>Previous</button>}
          {resolving ? (
            <button type="button" className="ap-btn ap-btn--primary" disabled={busy || !Object.keys(roles).length} onClick={() => setDlg('save')}>Save Relationships</button>
          ) : last ? (
            <button type="button" className="ap-btn ap-btn--primary" disabled={!ready} onClick={() => setDlg('confirm')}>{action}</button>
          ) : (
            <button type="button" className="ap-btn ap-btn--primary" disabled={!canContinue}
              onClick={() => (view === 'roles' ? setDlg(pending > 0 ? 'later' : 'sure') : goView(flow[at + 1]))}>Continue</button>
          )}
        </footer>

        {picker && <OptionSheet title={sheet.title} items={sheet.items} value={sheet.value} onChoose={sheet.choose} onClose={() => setPicker(false)} />}

        {dlg === 'confirm' && (
          <ConfirmSheet key="confirm" kind={restoring || moving ? 'confirm' : 'discard'} out={dlgOut}
            title={restoring ? 'Restore Member?' : `${action}?`}
            text={restoring ? 'This member will be restored to the household and become active again.'
              : <>
                  {moving
                    ? <><b>{member.name}</b> will move to <b>{dest?.name}</b>.</>
                    : <>Deactivate <b>{member.name}</b>?</>}
                  {needsHead && <> <b>{newHead?.name}</b> will be the new Household Head.</>}
                  {needsHead && pending > 0 && <> <b>{pending} {pending === 1 ? 'member' : 'members'}</b> will be <span className="pl-tag pl-tag--gray">No role yet</span>.</>}
                </>}
            ok={restoring ? 'Yes, Restore Member' : moving ? 'Yes, Transfer' : 'Yes, Deactivate'}
            okTone={restoring || moving ? 'primary' : 'danger-solid'}
            cancel="Cancel" busy={busy} busyLabel={restoring ? 'Restoring…' : moving ? 'Transferring…' : 'Deactivating…'}
            closeOnScrim={!busy} onOk={apply} onCancel={() => !busy && closeDlg()} />
        )}
        {dlg === 'later' && (
          <ConfirmSheet key="later" kind="confirm" out={dlgOut} title="Skip for Now?"
            text={<><b>{pending} {pending === 1 ? 'member' : 'members'}</b> will be <span className="pl-tag pl-tag--gray">No role yet</span>. Answer later in <b>Household Details</b>.</>}
            ok="Yes, Skip for Now" cancel="Go Back"
            onOk={() => closeDlg(() => goView(flow[at + 1]))} onCancel={() => closeDlg()} />
        )}
        {dlg === 'sure' && (
          <ConfirmSheet key="sure" kind="confirm" out={dlgOut} title="Are the Roles Correct?"
            text={<>You <b>can’t edit</b> them later.</>}
            ok="Yes, Continue" cancel="Check Again"
            onOk={() => closeDlg(() => goView(flow[at + 1]))} onCancel={() => closeDlg()} />
        )}
        {dlg === 'save' && (
          <ConfirmSheet key="save" kind="confirm" out={dlgOut} title="Are the Roles Correct?"
            text={<>You <b>can’t edit</b> them later.</>}
            ok="Yes, Save" cancel="Check Again" busy={busy} busyLabel="Saving…" closeOnScrim={!busy}
            onOk={apply} onCancel={() => !busy && closeDlg()} />
        )}
        {dlg === 'success' && (
          <ConfirmSheet key="success" kind="success" art={restoring ? undefined : sleepArt} out={dlgOut}
            title={restoring ? 'Member Restored!' : moving ? (wasHead ? 'Household Head Transferred' : 'Member Transferred') : 'Member Deactivated'}
            text={restoring ? 'The member is now active in the household.'
              : moving ? `The member is now part of ${dest?.name}.${needsHead ? ' A new Household Head has been assigned.' : ''}`
              : needsHead ? 'The member is no longer part of the household. A new Household Head has been assigned.'
              : 'The member is no longer part of the household.'}
            ok="Understood" onOk={done} onCancel={done} />
        )}
        {dlg === 'discard' && (
          <ConfirmSheet key="discard" kind="discard" out={dlgOut} title="Leave Without Saving?"
            text="Your changes will be lost if you leave this page."
            ok="Yes, Leave" okTone="danger-solid" cancel="No, Stay"
            onOk={() => closeDlg(() => leave())} onCancel={() => closeDlg()} />
        )}
      </section>
    </div>
  )
}