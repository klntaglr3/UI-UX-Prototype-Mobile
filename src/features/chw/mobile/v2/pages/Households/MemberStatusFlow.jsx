import { useEffect, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import sleepArt from '@/features/chw/mobile/v2/assets/sleep.svg'
import { Avatar, Demo, PatientTags, Tick, LockIcon, TYPE_TAG, TYPE_OPTIONS } from './HouseholdMembers'
import { ConfirmSheet } from './HouseholdCreate'
import { OptionSheet } from './HouseholdActions'
import '../CHW/PatientList.css'
import '../CHW/AddPatient.css'
import './HouseholdCreate.css'
import './HouseholdMembers.css'
import './HouseholdActions.css'
import './HouseholdAddMember.css'

const REASONS = ['Marriage', 'Death', 'Overseas Work', 'Live-in Contract Termination', 'Other (specify)']
const ROLE_LABELS = new Set(Object.values(TYPE_TAG).map((t) => t.label))
const HEAD = 'Household Head'
const isHead = (m) => m.tags.some((t) => t.label === HEAD)
const setRole = (m, type) => ({
  ...m,
  tags: [{ ...(TYPE_TAG[type] || TYPE_TAG.Other) }, ...m.tags.filter((t) => !ROLE_LABELS.has(t.label))],
})
const roleLabel = (m) => m.tags.find((t) => ROLE_LABELS.has(t.label))?.label
// [role ng bagong head sa dating head][role ng member sa dating head] -> suggested type sa bagong head
// Kapag wala rito, blangko: puwedeng sagutin mamaya
const SUGGEST = {
  Spouse: { Child: 'Child', Grandchild: 'Grandchild' },
  Child: { Spouse: 'Parent', Child: 'Sibling', Parent: 'Grandparent' },
  Sibling: { Parent: 'Parent', Sibling: 'Sibling' },
  Parent: { Child: 'Grandchild', Sibling: 'Child' },
}
const suggestFor = (head, m) => (roleLabel(m) === 'Non-Relative' ? 'Non-Relative' : SUGGEST[head && roleLabel(head)]?.[roleLabel(m)] || '')
const formatDate = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const todayIso = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const Icon = (props) => <SolarIcon focusable={false} {...props} />

export default function MemberStatusFlow({ kind, member, members, onApply, onClose }) {
  const restoring = kind === 'reactivate'
  const resolving = kind === 'resolve' // member = kasalukuyang Household Head
  // Naka-freeze sa umpisa para hindi magbago ang screen pagkatapos mag-save
  const [{ wasHead, candidates, noHead }] = useState(() => {
    const others = members.filter((m) => m.id !== member.id && m.status === 'Active')
    if (kind === 'resolve') return { wasHead: false, candidates: others.filter((m) => m.needsRole), noHead: false }
    return { wasHead: isHead(member), candidates: others, noHead: !others.some(isHead) }
  })
  const needsHead = !restoring && wasHead && candidates.length > 0
  const [view, setView] = useState(resolving ? 'roles' : needsHead ? 'head' : 'details')
  const [roles, setRoles] = useState({}) // mga pinili ng user; ang wala rito ay suggestion
  const [q, setQ] = useState('')
  const [headId, setHeadId] = useState(null)
  const [reason, setReason] = useState('')
  const [specify, setSpecify] = useState('')
  const [since, setSince] = useState('')
  const [notes, setNotes] = useState('')
  const [type, setType] = useState('')
  const [picker, setPicker] = useState(false)
  const [dlg, setDlg] = useState(null) // null | 'confirm' | 'success' | 'discard'
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timers = useRef([])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const picking = view === 'head'
  const newHead = resolving ? member : candidates.find((m) => m.id === headId)
  const rest = candidates.filter((m) => m.id !== headId)
  const flow = resolving ? ['roles'] : needsHead ? ['head', ...(candidates.length > 1 ? ['roles'] : []), 'details'] : ['details']
  const at = flow.indexOf(view)
  const STEP_TITLES = { head: 'Select New Household Head', roles: 'Confirm Relationships', details: 'Member Details' }
  const roleOf = (m) => roles[m.id] ?? suggestFor(newHead, m)
  const pending = rest.filter((m) => !roleOf(m)).length
  const pickHead = (id) => {
    if (id !== headId) setRoles({}) // iba na ang head, iba na rin ang relationships
    setHeadId(id)
  }
  const other = reason === 'Other (specify)'
  const restoreType = noHead ? HEAD : type
  const ready = restoring
    ? Boolean(restoreType)
    : Boolean(reason && since && since <= todayIso() && (!other || specify.trim()))
  const dirty = Boolean(headId || reason || since || notes || type || Object.keys(roles).length)
  const title = resolving ? 'Resolve Relationships' : restoring ? 'Restore Member' : 'Deactivate Member'
  const action = restoring ? 'Restore Member' : wasHead ? 'Deactivate Household Head' : 'Deactivate Member'
  const text = q.trim().toLowerCase()
  const shown = candidates.filter((m) => m.name.toLowerCase().includes(text) || m.mrn.toLowerCase().includes(text))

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
    if (at > 0) return setView(flow[at - 1])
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
      const today = formatDate(new Date())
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
      onApply((list) => list.map((m) => {
        const log = m.log || []
        if (m.id === member.id) {
          if (restoring) {
            return { ...setRole(m, restoreType), needsRole: false, status: 'Active', reason: undefined, date: undefined, notes: undefined,
              log: [{ type: 'reactivated', date: today, role: TYPE_TAG[restoreType].label }, ...log] }
          }
          const why = other ? specify.trim() : reason
          const date = formatDate(new Date(`${since}T00:00:00`))
          return { ...m, status: 'Inactive', reason: why, date, notes: notes.trim(),
            log: [{ type: 'deactivated', date, reason: why }, ...log] }
        }
        if (needsHead && m.id === headId) {
          return { ...setRole(m, HEAD), needsRole: false, log: [{ type: 'head', date: today }, ...log] }
        }
        // Bagong head: i-apply ang relationship na na-confirm para sa bawat member
        if (needsHead && m.status === 'Active') {
          const value = roleOf(m)
          const from = m.needsRole ? m.prevRole : roleLabel(m)
          const to = TYPE_TAG[value || 'Other'].label
          return { ...setRole(m, value || 'Other'), needsRole: !value, prevRole: value ? undefined : from,
            log: from === to ? log : [{ type: 'role', date: today, from, role: to }, ...log] }
        }
        return m
      }))
      setBusy(false)
      closeDlg(() => setDlg('success'))
    }, 750)
  }
  const done = () => closeDlg(() => leave({
    message: restoring ? 'Member restored' : 'Member deactivated',
    highlight: member.id, // restore: sa Active tab, deactivate: sa Inactive tab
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

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="ms-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={back}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="ms-title">{title}</h1>
          <span className="pl-topbar__spacer" />
        </header>

        {needsHead && (
          <div className="hc-stepper am-stepper" role="group" aria-label={`Step ${at + 1} of ${flow.length}`}>
            <p className="hc-step__title"><b>Step {at + 1} of {flow.length}:</b> {STEP_TITLES[view]}</p>
            <div className="hc-step__bars" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${flow.length}, 1fr)` }}>
              {flow.map((v, i) => <i key={v} className={i === at ? 'is-now' : i < at ? 'is-done' : ''} />)}
            </div>
          </div>
        )}

        {picking && (
          <div className="am-tools">
            <label className="pl-search hc-pick__search">
              <MagnifierIcon size={20} aria-hidden="true" />
              <input type="search" value={q} placeholder="Search household member..." aria-label="Search household member"
                onChange={(e) => setQ(e.target.value)} />
            </label>
            <p className="am-count" aria-live="polite">{shown.length} {shown.length === 1 ? 'member' : 'members'}</p>
          </div>
        )}

        <div className={view === 'details' ? 'ap-scroll' : 'am-body'} key={view}>
          {picking ? (
            shown.length ? (
              <ul className="pl-list mem-list" role="radiogroup" aria-label="Household members">
                {shown.map((m, i) => {
                  const on = headId === m.id
                  return (
                    <li key={m.id} style={{ '--i': i % 8 }}>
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
          ) : view === 'roles' ? (
            <>
              <p className="am-hint">How is each member related to <b>{newHead?.name}</b>?</p>
              <ul className="am-rel" aria-label="Member relationships">
                {/* Walang suggestion muna; naka-base sa suggestion para hindi tumalon ang cards */}
                {[...rest].sort((a, b) => Boolean(suggestFor(newHead, a)) - Boolean(suggestFor(newHead, b))).map((m) => {
                  const value = roleOf(m)
                  const suggested = roles[m.id] === undefined && Boolean(value)
                  const was = m.needsRole ? m.prevRole : roleLabel(m)
                  return (
                    <li key={m.id} className={`am-rel__card${value ? '' : ' is-empty'}`}>
                      <div className="am-rel__who">
                        <Avatar patient={m} />
                        <span className="am-rel__txt">
                          <strong id={`rel-${m.id}`}>{m.name}</strong>
                          <small>Was {was || 'not set'}</small>
                        </span>
                      </div>
                      <div className="am-rel__field">
                        <span className="am-rel__label">Now
                          {suggested && <em className="pl-tag pl-tag--mrn">Suggested</em>}
                          {!value && <em className="pl-tag pl-tag--amber">Needs answer</em>}
                        </span>
                        <button type="button" aria-haspopup="dialog" aria-describedby={`rel-${m.id}`}
                          className={`ap-input ap-select${value ? '' : ' is-placeholder'}`} onClick={() => setPicker(m.id)}>
                          <span>{value || 'Select relationship...'}</span>
                          <Icon name="down" size={16} />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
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

              <section className="ap-card" style={{ '--i': 1 }} aria-label="Member details">
              <div className="ap-fields">
                {restoring ? (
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
                    {select('ms-reason', 'Reason for Deactivation', reason, 'Select a reason...')}
                    {other && (
                      <div className="ap-field">
                        <label className="ap-label" htmlFor="ms-specify">Specify<span className="ap-req" aria-hidden="true">*</span></label>
                        <input id="ms-specify" className="ap-input" value={specify} maxLength={100} onChange={(e) => setSpecify(e.target.value)} />
                      </div>
                    )}
                    <div className="ap-field">
                      <label className="ap-label" htmlFor="ms-since">Inactive Since<span className="ap-req" aria-hidden="true">*</span></label>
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
          {view === 'roles' && pending > 0 && <p className="am-pending" role="status">{pending} still blank. You can resolve {pending === 1 ? 'it' : 'them'} later.</p>}
          {at > 0 && <button type="button" className="ap-btn ap-btn--ghost" onClick={() => setView(flow[at - 1])}>Previous</button>}
          {resolving ? (
            <button type="button" className="ap-btn ap-btn--primary" disabled={busy || !Object.keys(roles).length} onClick={apply}>{busy ? 'Saving…' : 'Save Relationships'}</button>
          ) : view === 'details' ? (
            <button type="button" className="ap-btn ap-btn--primary" disabled={!ready} onClick={() => setDlg('confirm')}>{action}</button>
          ) : (
            <button type="button" className="ap-btn ap-btn--primary" disabled={picking && !headId}
              onClick={() => (view === 'roles' && pending > 0 ? setDlg('later') : setView(flow[at + 1]))}>Continue</button>
          )}
        </footer>

        {picker && (
          <OptionSheet title={restoring ? 'Select a Member Type' : view === 'roles' ? 'Select Relationship' : 'Reason for Deactivation'}
            items={restoring ? TYPE_OPTIONS : view === 'roles' ? TYPE_OPTIONS : REASONS}
            value={restoring ? type : view === 'roles' ? roleOf(rest.find((m) => m.id === picker)) : reason}
            onChoose={restoring ? setType : view === 'roles' ? (v) => setRoles((r) => ({ ...r, [picker]: v })) : setReason}
            onClose={() => setPicker(false)} />
        )}

        {dlg === 'confirm' && (
          <ConfirmSheet key="confirm" kind={restoring ? 'confirm' : 'discard'} out={dlgOut}
            title={restoring ? 'Restore Member?' : `${action}?`}
            text={restoring ? 'This member will be restored to the household and become active again.'
              : needsHead ? 'Are you sure you want to remove this member as the Household Head? The other members’ relationships will be updated. Any left blank will show “Other” until resolved.'
              : wasHead ? 'Are you sure you want to remove this member as the Household Head?'
              : 'Are you sure you want to deactivate this member?'}
            ok={restoring ? 'Yes, Restore Member' : 'Yes, Deactivate'} okTone={restoring ? 'primary' : 'danger-solid'}
            cancel={restoring ? 'Cancel' : 'No, Cancel'}
            busy={busy} busyLabel={restoring ? 'Restoring…' : 'Deactivating…'} closeOnScrim={!busy}
            onOk={apply} onCancel={() => !busy && closeDlg()} />
        )}
        {dlg === 'later' && (
          <ConfirmSheet key="later" kind="confirm" out={dlgOut} title="Resolve Later?"
            text={`${pending} ${pending === 1 ? 'member' : 'members'} will be marked as “Other” for now. You can resolve this from Household Details.`}
            ok="Yes, Resolve Later" cancel="Go Back"
            onOk={() => closeDlg(() => setView('details'))} onCancel={() => closeDlg()} />
        )}
        {dlg === 'success' && (
          <ConfirmSheet key="success" kind="success" art={restoring ? undefined : sleepArt} out={dlgOut}
            title={restoring ? 'Member Restored!' : 'Member Deactivated'}
            text={restoring ? 'The member is now active in the household.'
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