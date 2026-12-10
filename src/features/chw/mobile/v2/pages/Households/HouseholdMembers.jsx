import { useEffect, useMemo, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { PATIENTS, TagIcon } from '../CHW/PatientList'
import '../CHW/PatientList.css'
import '../CHW/AddPatient.css'
import './HouseholdMembers.css'
import './MemberRoleTags.css'

const Icon = (props) => <SolarIcon focusable={false} {...props} />
const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
)
const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
    <path d="M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z" />
  </svg>
)
export const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
)

function CheckMark({ small }) {
  return (
    <svg className={`ap-checkmark${small ? ' ap-checkmark--sm' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

export function Avatar({ patient }) {
  return patient.photo
    ? <img className="pl-avatar" src={patient.photo} alt="" />
    : <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>
}

export function ListRowSkeleton() {
  return (
    <li className="pl-skel" aria-hidden="true">
      <i className="sk pl-skel__avatar" />
      <div className="pl-skel__lines">
        <i className="sk" style={{ width: '100%', height: 20 }} />
        <div className="pl-skel__pills"><i className="sk" style={{ width: 54, height: 14 }} /><i className="sk" style={{ width: 54, height: 14 }} /></div>
        <i className="sk" style={{ width: 96, height: 14 }} />
      </div>
    </li>
  )
}

const art = (m) => Object.values(m)[0]
const membersArt = art(import.meta.glob('@/features/chw/mobile/v2/assets/members.svg', { eager: true, query: '?url', import: 'default' }))
const searchArt = art(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))

const PAGE = 8
export const ASSIST = ['None', 'PWD', 'Senior Citizen']
export const ASSIST_FEMALE = ['Pregnant'] // only offered for female members
export const ASSIST_FROM_TAG = { PWD: 'PWD', Senior: 'Senior Citizen', Pregnant: 'Pregnant' }
const ASSIST_TAG = {
  PWD: { label: 'PWD', color: 'sky' },
  'Senior Citizen': { label: 'Senior', color: 'slate' },
  Pregnant: { label: 'Pregnant', color: 'purple' },
}

/* Member type -> badge (label shown on the card, color class pl-tag--<color>) */
export const TYPE_TAG = {
  'Household Head': { label: 'Household Head', color: 'teal' },
  'Spouse / Partner': { label: 'Spouse', color: 'pink' },
  Child: { label: 'Child', color: 'amber' },
  Parent: { label: 'Parent', color: 'indigo' },
  Grandparent: { label: 'Grandparent', color: 'purple' },
  Grandchild: { label: 'Grandchild', color: 'lime' },
  Sibling: { label: 'Sibling', color: 'orange' },
  'Other Relative': { label: 'Other Relative', color: 'sky' },
  'Non-Relative': { label: 'Non-Relative', color: 'emerald' },
  Other: { label: 'Other', color: 'gray' },
  'Not sure yet': { label: 'Relationship not set', color: 'gray' },
}
export const TYPE_OPTIONS = ['Spouse / Partner', 'Child', 'Parent', 'Grandparent', 'Grandchild', 'Sibling', 'Other Relative', 'Non-Relative']

export const ROLE = {
  head: {
    type: 'Household Head', pick: 'Select Household Head', change: 'Change Household Head',
    add: 'Add this Household Head', added: 'Household Head Added Successfully',
  },
  member: {
    type: 'Household Member', pick: 'Select Member', change: 'Change Member',
    add: 'Add this Member', added: 'Member Added Successfully',
  },
}

/* ==================== SMALL PIECES ==================== */
const PlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
)
const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
)

/* Same checkbox look as the filter chips / record rows: cyan when selected, draw-in check */
export function Tick({ on, square }) {
  return <span className={`mem-tick${square ? ' mem-tick--sq' : ''}${on ? ' is-on' : ''}`} aria-hidden="true">{on && <CheckMark small />}</span>
}

export function Demo({ p }) {
  const female = p.sex === 'Female'
  return (
    <span className={`pl-row__demo pl-row__demo--${female ? 'female' : 'male'}`}>
      <Icon name={female ? 'female' : 'male'} size={16} />
      <b>{p.sex}</b>
      <span className="pl-num">· {p.age} y/o</span>
    </span>
  )
}

/* MRN, first tag, +N (same as the Patients list) */
export function PatientTags({ p }) {
  const isRole = (t) => Object.values(TYPE_TAG).some((r) => r.label === t.label)
  // May role (member na ng household): hanggang 3 badge, gaya ng Members list
  const shown = p.tags.slice(0, p.tags.some(isRole) ? 3 : 1)
  const extra = p.tags.length + (p.more || 0) - shown.length
  return (
    <span className="pl-row__tags">
      <span className="pl-tag pl-tag--mrn">{p.mrn}</span>
      {shown.map((t) => (
        <span key={t.label} className={`pl-tag pl-tag--${t.color}`}>
          {isRole(t) ? <span className="mem-tagicon" aria-hidden="true"><HomeGlyph /></span> : <TagIcon label={t.label} />}
          {t.label}
        </span>
      ))}
      {extra > 0 && <span className="pl-tag pl-tag--more">+{extra}</span>}
    </span>
  )
}

/* MRN and role always show, then the first existing tag and +N for the rest. */
function MemberCard({ m, index, canRemove, onRemove }) {
  const { patient: p, assist } = m
  const assistTags = assist.filter((a) => a !== 'None').map((a) => ASSIST_TAG[a])
  const used = new Set(assistTags.map((t) => t.label))
  const rest = [...assistTags, ...p.tags.filter((t) => !used.has(t.label))]
  const [first] = rest
  const tt = TYPE_TAG[m.type] || TYPE_TAG.Other
  const third = first
  const more = rest.length + p.more - (third ? 1 : 0)
  return (
    <li style={{ '--i': index }}>
      <article className="pl-row mem-card">
        <span className="pl-row__top">
          <Avatar patient={p} />
          <span className="pl-row__id">
            <strong>{p.name}</strong>
            <Demo p={p} />
          </span>
          {canRemove && (
            <button type="button" className="mem-x" aria-label={`Remove ${p.name}`} onClick={() => onRemove(m)}><XIcon /></button>
          )}
        </span>
        <span className="pl-row__tags">
          <span className="pl-tag pl-tag--mrn">{p.mrn}</span>
          <span className={`pl-tag pl-tag--${tt.color}`}><span className="mem-tagicon"><HomeGlyph /></span>{tt.label}</span>
          {third && (
            <span className={`pl-tag pl-tag--${third.color}`}><TagIcon label={third.label} />{third.label}</span>
          )}
          {more > 0 && <span className="pl-tag pl-tag--more">+{more}</span>}
        </span>
      </article>
    </li>
  )
}

/* ==================== STEP CONTENT ==================== */
export function MembersStep({ members, onAdd, onRemove }) {
  const hasHead = members.some((m) => m.role === 'head')

  if (!members.length) {
    return (
      <div className="mem-step">
        <div className="mem-empty">
          {membersArt && <img src={membersArt} alt="" />}
          <strong>No members yet.</strong>
          <p>Add the Household Head first</p>
          <button type="button" className="mem-add" onClick={(e) => onAdd('head', e.currentTarget)}><PlusIcon />Add Household Head Member</button>
        </div>
      </div>
    )
  }

  return (
    <div className="mem-step">
      <ul className="pl-list mem-list" aria-label="Household members">
        {members.map((m, i) => (
          <MemberCard key={m.patient.mrn} m={m} index={i} canRemove onRemove={onRemove} />
        ))}
      </ul>
      {hasHead && <button type="button" className="mem-add" onClick={(e) => onAdd('member', e.currentTarget)}><PlusIcon />Add Another Member</button>}
    </div>
  )
}

/* Read-only list for the Review step */
export function MemberSummary({ members }) {
  return (
    <ul className="pl-list mem-list" aria-label="Household members">
      {members.map((m, i) => <MemberCard key={m.patient.mrn} m={m} index={i} canRemove={false} onRemove={() => {}} />)}
    </ul>
  )
}

/* ==================== SHEET 1: pick a patient ==================== */
function PickSheet({ role, current, taken, swap, drag, onPick, onClose }) {
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState(current?.mrn ?? null)
  const [loading, setLoading] = useState(!swap)
  const [visible, setVisible] = useState(PAGE)
  const [atEnd, setAtEnd] = useState(false) // the loading skeleton is on screen
  const list = useRef(null)
  const sentinel = useRef(null)
  const text = q.trim().toLowerCase()

  useEffect(() => {
    if (!loading) return undefined
    const t = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(t)
  }, [loading])

  const matches = useMemo(() => PATIENTS.filter((p) => !taken.has(p.mrn) && (!text
    || p.name.toLowerCase().includes(text) || p.mrn.toLowerCase().includes(text)
    || p.tags.some((t) => t.label.toLowerCase().includes(text)))), [taken, text])
  const shown = matches.slice(0, visible)
  const left = matches.length - shown.length

  useEffect(() => {
    if (loading || !left || !sentinel.current) return undefined
    let timeout
    const observer = new IntersectionObserver(([entry]) => {
      setAtEnd(entry.isIntersecting)
      if (entry.isIntersecting && !timeout) timeout = setTimeout(() => setVisible((n) => n + PAGE), 900)
    }, { root: list.current })
    observer.observe(sentinel.current)
    return () => { observer.disconnect(); clearTimeout(timeout); setAtEnd(false) }
  }, [loading, left, visible, text])

  const scrollMore = () => list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })

  return (
    <div className={`ap-sheet hc-pick mem-sheet${swap ? ' is-swap' : ''}${drag.cls}`} style={drag.sheetStyle}
      role="dialog" aria-modal="true" aria-labelledby="mem-pick-t">
      <div className="hc-drag">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <div className="hc-pick__head">
          <div className="hc-pick__title"><h2 id="mem-pick-t">{ROLE[role].pick}</h2></div>
          <button type="button" className="pl-round" aria-label="Close" onClick={onClose}><XIcon /></button>
        </div>
      </div>

      <label className="pl-search hc-pick__search">
        <MagnifierIcon size={20} aria-hidden="true" />
        <input type="search" value={q} placeholder="Search patient, MRN, or tag..." aria-label="Search patients"
          onChange={(e) => { setQ(e.target.value); setVisible(PAGE) }} />
      </label>

      {!loading && matches.length > 0 && (
        <p className="mem-count" aria-live="polite">{matches.length} {matches.length === 1 ? 'member' : 'members'}</p>
      )}

      <div className="mem-scroll" ref={list}>
        {loading ? (
          <ul className="pl-list mem-list" aria-busy="true" aria-label="Loading patients">{[0, 1, 2, 3].map((i) => <ListRowSkeleton key={i} />)}</ul>
        ) : matches.length ? (
          <>
            <ul className="pl-list mem-list" role="radiogroup" aria-label="Patients">
              {shown.map((p, i) => {
                const on = picked === p.mrn
                return (
                  <li key={p.mrn} style={{ '--i': i % PAGE }}>
                    <button type="button" role="radio" aria-checked={on} className={`pl-row mem-pick${on ? ' is-on' : ''}`} onClick={() => setPicked(p.mrn)}>
                      <span className="pl-row__top">
                        <Avatar patient={p} />
                        <span className="pl-row__id"><strong>{p.name}</strong><Demo p={p} /></span>
                        <Tick on={on} />
                      </span>
                      <PatientTags p={p} />
                    </button>
                  </li>
                )
              })}
            </ul>
            {left > 0 && (
              <ul className="pl-list mem-list" ref={sentinel} aria-busy="true" aria-label="Loading more"><ListRowSkeleton /><ListRowSkeleton /></ul>
            )}
          </>
        ) : (
          <div className="ps-empty hc-pick__empty" role="status" aria-live="polite">
            {searchArt && <img src={searchArt} alt="" />}
            {text ? (
              <><strong>No results for “{q.trim()}”</strong><p>Check the spelling or try a different name, MRN, or tag.</p></>
            ) : (
              <><strong>No patients to add</strong><p>Everyone is already in this household.</p></>
            )}
          </div>
        )}
      </div>

      <div className="mem-foot">
        {!loading && left > 0 && !atEnd && (
          <button type="button" className="mem-more" onClick={scrollMore}>Scroll for {left} more<ChevronDown /></button>
        )}
        <button type="button" className="ap-btn ap-btn--primary" disabled={!picked}
          onClick={() => onPick(PATIENTS.find((p) => p.mrn === picked))}>Continue</button>
      </div>
    </div>
  )
}

/* ==================== SHEET 2: member details ==================== */
function DetailsSheet({ role, patient, swap, drag, onBack, onSave, onClose }) {
  const [assist, setAssist] = useState(() => patient.tags.map((t) => ASSIST_FROM_TAG[t.label]).filter(Boolean))
  const [type, setType] = useState('')
  const [view, setView] = useState('form') // 'form' | 'type'
  const isHead = role === 'head'

  const options = patient.sex === 'Female' ? [...ASSIST, ...ASSIST_FEMALE] : ASSIST

  const toggle = (a) => setAssist((cur) => {
    if (a === 'None') return cur.includes('None') ? [] : ['None']
    return cur.includes(a) ? cur.filter((x) => x !== a) : [...cur.filter((x) => x !== 'None'), a]
  })

  /* ----- type list (same sheet, header with back arrow) ----- */
  if (view === 'type') {
    return (
      <div className={`ap-sheet hc-pick mem-sheet mem-sheet--details mem-sheet--types${swap ? ' is-swap' : ''}${drag.cls}`} style={drag.sheetStyle}
        role="dialog" aria-modal="true" aria-labelledby="mem-type-t">
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-pick__head">
            <button type="button" className="pl-round" aria-label="Back" onClick={() => setView('form')}><Icon name="back" size={18} className="pl-chev" /></button>
            <div className="hc-pick__title"><h2 id="mem-type-t">Select a Member Type</h2></div>
            <button type="button" className="pl-round" aria-label="Close" onClick={onClose}><XIcon /></button>
          </div>
        </div>
        <div className="mem-scroll" role="radiogroup" aria-label="Member type">
          {TYPE_OPTIONS.map((o) => {
            const on = type === o
            return (
              <button key={o} type="button" role="radio" aria-checked={on} className="ap-pick__row" aria-current={on ? 'true' : undefined}
                onClick={() => { setType(o); setView('form') }}>
                <span>{o}</span>
                {on && <CheckMark />}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className={`ap-sheet hc-pick mem-sheet mem-sheet--details${swap ? ' is-swap' : ''}${drag.cls}`} style={drag.sheetStyle}
      role="dialog" aria-modal="true" aria-labelledby="mem-det-t">
      <div className="hc-drag">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <div className="hc-pick__head">
          <div className="hc-pick__title"><h2 id="mem-det-t">Member Details</h2></div>
          <button type="button" className="pl-round" aria-label="Close" onClick={onClose}><XIcon /></button>
        </div>
      </div>

      <div className="mem-scroll">
        <div className="pl-row mem-summary">
          <span className="pl-row__top">
            <Avatar patient={patient} />
            <span className="pl-row__id"><strong>{patient.name}</strong><Demo p={patient} /></span>
          </span>
          <PatientTags p={patient} />
        </div>

        <div className="ap-fields">
          <div className="ap-field">
            <label className="ap-label" htmlFor="mem-type">Member Type</label>
            {isHead ? (
              <span className="hc-lock">
                <input id="mem-type" className="ap-input" readOnly tabIndex={-1} value={ROLE[role].type} />
                <LockIcon />
              </span>
            ) : (
              <button type="button" id="mem-type" aria-haspopup="dialog"
                className={`ap-input ap-select${type ? '' : ' is-placeholder'}`} onClick={() => setView('type')}>
                <span>{type || 'Select Type...'}</span>
                <Icon name="down" size={16} />
              </button>
            )}
          </div>

          <div className="ap-field" role="group" aria-labelledby="mem-assist">
            <span className="ap-label" id="mem-assist">Special Assistance<span className="ap-opt">Optional</span></span>
            <div className="mem-opts">
              {options.map((a) => {
                const on = assist.includes(a)
                return (
                  <button key={a} type="button" role="checkbox" aria-checked={on} className={`mem-cb${on ? ' is-on' : ''}`} onClick={() => toggle(a)}>
                    <span>{a}</span>
                    <Tick on={on} square />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mem-foot">
        <button type="button" className="ap-btn ap-btn--ghost" onClick={onBack}>{ROLE[role].change}</button>
        <button type="button" className="ap-btn ap-btn--primary" disabled={!isHead && !type}
          onClick={() => onSave(assist, isHead ? 'Household Head' : type)}>{ROLE[role].add}</button>
      </div>
    </div>
  )
}

/* ==================== SHEET: choose a new Household Head ==================== */
export function HeadSheet({ members, out, onPick, onNew, onClose }) {
  const [picked, setPicked] = useState(null)
  const drag = useSheetDrag(onClose)
  const others = members.filter((m) => m.role !== 'head')
  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={onClose} />
      <div className={`ap-sheet mem-sheet mem-sheet--details${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="mem-head-t">
        <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
        <div className="hc-pick__head">
          <div className="hc-pick__title">
            <h2 id="mem-head-t">Choose New Household Head</h2>
            <p>The current head becomes a regular member.</p>
          </div>
          <button type="button" className="pl-round" aria-label="Close" onClick={onClose}><XIcon /></button>
        </div>
        <div className="mem-scroll" role="radiogroup" aria-label="Members">
          <ul className="pl-list mem-list">
            {others.map((m, i) => {
              const on = picked === m.patient.mrn
              const p = m.patient
              return (
                <li key={p.mrn} style={{ '--i': i }}>
                  <button type="button" role="radio" aria-checked={on} className={`pl-row mem-pick${on ? ' is-on' : ''}`} onClick={() => setPicked(p.mrn)}>
                    <span className="pl-row__top">
                      <Avatar patient={p} />
                      <span className="pl-row__id"><strong>{p.name}</strong><Demo p={p} /></span>
                      <Tick on={on} />
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="mem-foot">
          <button type="button" className="ap-btn ap-btn--primary" disabled={!picked}
            onClick={() => onPick(others.find((m) => m.patient.mrn === picked))}>Make Household Head</button>
          <button type="button" className="ap-btn ap-btn--ghost" onClick={onNew}>
            <PlusIcon />Add a New Person as Head
          </button>
        </div>
      </div>
    </div>
  )
}

/* Rendered outside the scroller so the sheet covers the whole screen */
export function MemberSheets({ flow, out, drag, members, onClose, onPick, onBack, onSave }) {
  const taken = useMemo(() => new Set(members.map((m) => m.patient.mrn)), [members])
  if (!flow) return null
  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={onClose} />
      {flow.patient
        ? <DetailsSheet key="details" role={flow.role} patient={flow.patient} swap={flow.swap} drag={drag} onBack={onBack} onSave={onSave} onClose={onClose} />
        : <PickSheet key="pick" role={flow.role} current={flow.last} taken={taken} swap={flow.swap} drag={drag} onPick={onPick} onClose={onClose} />}
    </div>
  )
}