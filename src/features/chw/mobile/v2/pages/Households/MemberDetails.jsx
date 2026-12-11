import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import LiquidBg from '@/features/chw/mobile/v2/pages/Households/LiquidBg'
import useScrollBar from '@/features/chw/mobile/v2/hooks/useScrollBar'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import './HouseholdCreate.css'
import './MemberDetails.css'
import './HouseholdActions.css'
import { PenNewSquareIcon } from '@solar-icons/react/linear/pen-new-square'
const Icon = ({ size = 20, ...props }) => <SolarIcon size={size} {...props} />
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const ADDRESS_LABELS = ['Region', 'Province', 'City / Municipality', 'Barangay', 'Purok', 'House no. / Street', 'Zip Code']
const ROLES = ['Household Head', 'Spouse', 'Child', 'Parent', 'Grandparent', 'Grandchild', 'Sibling', 'Other Relative', 'Non-Relative', 'Other', 'No role yet']
const ICON_TAGS = ['Philhealth', 'PWD', 'Senior', 'Pregnant', ...ROLES]
const TABS = ['Info', 'Surveys', 'History']
export const CURRENT_STAFF = 'CHW Reyes' // mock: palitan ng naka-login na user

const STATUS_ICON = {
  Inactive: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 8l5 5M22 8l-5 5',
  Transferred: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',
}
export const StatusIcon = ({ status, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={STATUS_ICON[status]} />
  </svg>
)

const formatDate = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '')
  ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  : iso || '—')

function Flag({ language }) {
  if (language.startsWith('English')) {
    return (
      <svg className="pd-flag" viewBox="0 0 18 12" aria-hidden="true">
        <path fill="#fff" d="M0 0h18v12H0z" />
        <path stroke="#B22234" strokeWidth="1.7" d="M0 1h18M0 4.3h18M0 7.7h18M0 11h18" />
        <path fill="#3C3B6E" d="M0 0h8v6H0z" />
      </svg>
    )
  }
  if (language.startsWith('Tagalog')) {
    return (
      <svg className="pd-flag" viewBox="0 0 18 12" aria-hidden="true">
        <path fill="#0038A8" d="M0 0h18v6H0z" /><path fill="#CE1126" d="M0 6h18v6H0z" />
        <path fill="#fff" d="M0 0l9 6-9 6z" /><circle cx="3" cy="6" r="1.4" fill="#FCD116" />
      </svg>
    )
  }
  return null
}

function Field({ label, tone, count, flush, children }) {
  return (
    <section className={`pd-block${tone ? ` pd-block--${tone}` : ''}`}>
      <div className="pd-block__head">
        <h2>{label}</h2>
        {count > 0 && <span className="pd-count">{count}</span>}
      </div>
      <div className={`pd-box${flush ? ' pd-box--flush' : ''}`}>{children}</div>
    </section>
  )
}

function Row({ icon, label, children }) {
  return (
    <li className="pd-row">
      <span className="pd-row__icon"><Icon name={icon} size={18} /></span>
      <div className="pd-row__txt"><small>{label}</small><div className="pd-row__val">{children}</div></div>
    </li>
  )
}

function Tabs({ tab, stuck, onTab }) {
  const list = useRef(null)
  const [line, setLine] = useState({ x: 0, w: 0 })
  useLayoutEffect(() => {
    const measure = () => {
      const on = list.current?.querySelector('.pd-tab.is-on')
      if (on) setLine({ x: on.offsetLeft, w: on.offsetWidth })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [tab])
  return (
    <div className={`pd-tabs${stuck ? ' is-stuck' : ''}`}>
      <div className="pd-tabs__list" role="tablist" aria-label="Member sections" ref={list}>
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={`pd-tab${tab === t ? ' is-on' : ''}`} onClick={() => onTab(t)}>{t}</button>
        ))}
        <span className="pd-tabs__line" aria-hidden="true" style={{ width: line.w, transform: `translateX(${line.x}px)` }} />
      </div>
    </div>
  )
}

const LOG_META = {
  added: { title: 'Added to household', tone: 'ok', icon: 'plus' },
  transferred_in: { title: 'Transferred in', tone: 'ok', icon: 'in' },
  transferred_out: { title: 'Transferred out', tone: 'off', icon: 'out' },
  deactivated: { title: 'Deactivated', tone: 'off', icon: 'off' },
  reactivated: { title: 'Reactivated', tone: 'ok', icon: 'restore' },
  head: { title: 'Assigned as Household Head', tone: 'ok', icon: 'star' },
  role: { title: 'Relationship updated', tone: 'ok', icon: 'swap' },
  created: { title: 'Household created', tone: 'ok', icon: 'plus' },
  restored: { title: 'Household restored', tone: 'ok', icon: 'restore' },
  updated: { title: 'Details updated', tone: 'ok', icon: 'pen' },
}
const LOG_ICON = {
  plus: 'M12 5v14M5 12h14',
  in: 'M20 12H4M10 6l-6 6 6 6',
  out: 'M4 12h16M14 6l6 6-6 6',
  off: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 8l5 5M22 8l-5 5',
  restore: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  swap: 'M16 3l4 4-4 4M20 7H8M8 21l-4-4 4-4M4 17h12',
  pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
}
// mock: palitan ng buong pangalan ng staff galing backend
const STAFF = { 'CHW Reyes': 'Maria Reyes', 'CHW Santos': 'Jose Santos', 'CHW Cruz': 'Ana Cruz' }
const staffName = (by) => STAFF[by] || by.replace(/^CHW\s+/, '')
const logRows = (e) => [
  ['From', e.from],
  ['To', e.to],
  [e.type === 'role' ? 'Now' : 'Role', e.role || (e.type === 'head' ? 'Household Head' : '')],
  ['Reason', e.reason],
].filter(([, v]) => v)
const buildLog = (m) => {
  if (m.log?.length) return m.log
  const out = []
  if (m.status === 'Inactive') out.push({ type: 'deactivated', date: m.date, reason: m.reason })
  if (m.status === 'Transferred') out.push({ type: 'transferred_out', date: m.date, time: m.time, to: m.to })
  if (m.joined) out.push({ type: 'added', date: m.joined })
  return out
}

const LOG_ACTION = {
  added: () => 'added this member to the household',
  transferred_in: () => 'transferred this member in',
  transferred_out: () => 'transferred this member out',
  deactivated: (subject) => `deactivated this ${subject}`,
  reactivated: () => 'reactivated this member',
  head: () => 'made this member the Household Head',
  role: () => 'updated this member’s relationship',
  created: () => 'created this household',
  restored: () => 'restored this household',
  updated: () => 'updated the household details',
}
export function Activity({ m, subject = 'member' }) {
  const [shown, setShown] = useState(5)
  const log = buildLog(m)
  if (!log.length) return <div className="pd-box"><span className="pd-none">No activity recorded</span></div>
  const left = log.length - shown
  return (
    <>
    <ol className="tl">
      {log.slice(0, shown).map((e, i) => {
        const meta = LOG_META[e.type] || { title: e.type, tone: 'ok', icon: 'plus' }
        const rows = logRows(e)
        return (
          <li key={i} className={`tl-item tl-item--${meta.tone}`} style={{ '--i': i < 5 ? i : (i - 5) % 10 }}>
            <span className="tl-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={LOG_ICON[meta.icon]} /></svg>
            </span>
            <article className="tl-card">
              <header className="tl-head">
                <h3>{meta.title}</h3>
                <time>{[e.date, e.time].filter(Boolean).join(' · ')}</time>
              </header>
              {(rows.length > 0 || e.notes) && (
                <div className="tl-body">
                  {rows.length > 0 && (
                    <dl>
                      {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                    </dl>
                  )}
                  {e.notes && <p>{e.notes}</p>}
                </div>
              )}
              {e.by && (
                <p className="tl-by">
                  <b>{staffName(e.by)}</b> {LOG_ACTION[e.type]?.(subject) || 'made this change'}
                </p>
              )}
            </article>
          </li>
        )
      })}
    </ol>
    {left > 0 && (
      <button type="button" className="tl-more" onClick={() => setShown((n) => n + 10)}>
        Show {Math.min(10, left)} more
      </button>
    )}
    </>
  )
}
const FabSvg = ({ size = 24, d }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const D = {
  pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  x: 'M6 6l12 12M18 6L6 18',
  transfer: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',
  off: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 8l5 5M22 8l-5 5',
  restore: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
}

function MemberFab({ status, open, setOpen, onAction }) {
  if (status === 'Inactive') {
    return (
      <button type="button" className="pl-fab hd-fab" aria-label="Restore member" onClick={() => onAction('reactivate')}>
        <FabSvg size={26} d={D.restore} />
      </button>
    )
  }
  if (status !== 'Active') return null

  const items = [
    { key: 'deactivate', tone: 'danger', label: 'Deactivate Member', d: D.off, i: 1 },
    { key: 'transfer', tone: 'primary', label: 'Transfer Member', d: D.transfer, i: 0 },
  ]
  return (
    <div className={`hd-dial${open ? ' is-open' : ''}`}>
      <div className="hd-dial__scrim" aria-hidden="true" onClick={() => setOpen(false)} />
      <ul className="hd-dial__list">
        {items.map((a) => (
          <li key={a.key} style={{ '--i': a.i }}>
            <button type="button" className={`hd-dial__item hd-dial__item--${a.tone}`} tabIndex={open ? 0 : -1}
              onClick={() => { setOpen(false); onAction(a.key) }}>
              <span className="hd-dial__label">{a.label}</span>
              <span className="hd-dial__icon"><FabSvg d={a.d} /></span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={`pl-fab hd-fab${open ? ' is-open' : ''}`} aria-expanded={open}
        aria-label={open ? 'Close actions' : 'Member actions'} onClick={() => setOpen(!open)}>
        <span className="hd-fab__icon hd-fab__icon--pen"><PenNewSquareIcon size={26} aria-hidden="true" /></span>
        <span className="hd-fab__icon hd-fab__icon--x"><FabSvg d={D.x} /></span>
      </button>
    </div>
  )
}
function NotesSheet({ member: m, onClose }) {
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const close = () => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(onClose, wait(220))
  }
  const drag = useSheetDrag(close)
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const moved = m.status === 'Transferred'
  // mock: palitan ng totoong notes galing backend
  const MOCK_NOTES = {
    Deceased: 'Pumanaw sa ospital dahil sa komplikasyon ng hypertension. Nakumpirma ng pamilya sa home visit.',
    Relocated: 'Lumipat na sa Cebu para sa bagong trabaho. Na-inform ang household head.',
  }
  const noteText = m.notes || (moved
    ? 'Lumipat sa bahay ng asawa. Kumpleto na ang transfer papers at na-update ang address.'
    : MOCK_NOTES[m.reason])
  const rows = [
    ['Date', `${m.date || '—'}${m.time ? ` · ${m.time}` : ''}`],
    ...(m.reason ? [['Reason', m.reason]] : []),
    ...(moved ? [['Transferred to', m.to || '—']] : []),
  ]

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={close} />
      <div className={`ap-sheet hc-pick hc-pick--form${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="md-notes-t">
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-pick__head">
            <div className="hc-pick__title"><h2 id="md-notes-t">{moved ? 'Transfer Details' : 'Deactivation Details'}</h2></div>
            <button type="button" className="pl-round" aria-label="Close" onClick={close}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>
        <div className="md-notes">
          <section>
            <h3 className="md-notes__label">Details</h3>
            <div className="md-notes__card">
              <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="pd-num">{v}</dd></div>)}</dl>
            </div>
          </section>
          <section>
            <h3 className="md-notes__label">Notes / Remarks</h3>
            <p className={`md-notes__box${noteText ? '' : ' is-empty'}`}>{noteText || 'No notes recorded'}</p>
          </section>
        </div>
      </div>
    </div>
  )
}

export default function MemberDetails({ member: m, household, address = [], tagIcon: TagIcon, renderSurveys, onClose, onSay, onAction, paused, toast }) {
  const [leaving, setLeaving] = useState(false)
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
    const [dial, setDial] = useState(false)
  const [tab, setTab] = useState('Info')
  const [notes, setNotes] = useState(false)
  const timer = useRef(null)
  const scroller = useRef(null)
  const { bar, stuck, onScroll } = useScrollBar()
  const female = m.sex === 'Female'
  const active = m.status === 'Active'
  const allTags = [...m.tags, ...(m.extraTags || [])]
  const role = allTags.find((t) => ROLES.includes(t.label))
  const allergies = m.allergies || []
  const languages = m.languages || []
  const summary = [address[3], address[2], address[1]].filter(Boolean).join(', ') || 'Not provided'
  const close = () => {
    if (leaving) return
    setLeaving(true)
    timer.current = setTimeout(onClose, wait(340))
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !paused && !notes && (dial ? setDial(false) : menu ? setMenu(false) : close())
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const run = (name) => () => { setMenu(false); onSay?.(`${name}: not connected yet`) }
  const goTab = (next) => {
    setTab(next)
    const box = scroller.current
    const hero = box?.querySelector('.pd-hero')
    if (box && hero && box.scrollTop > hero.offsetHeight - 61) box.scrollTo({ top: hero.offsetHeight - 61 })
  }
  const tagIcon = (label) => (ICON_TAGS.includes(label) && TagIcon ? <TagIcon label={label} /> : <i className="pd-dot" />)

  return (
    <div className={`ap-layer pd-v2${leaving ? ' is-leaving' : ''}`} inert={paused}>
      <div className="ap-scrim" aria-hidden="true" />
      <div className={`pd-screen pd-screen--layer${active ? '' : ' is-inactive'}`} role="dialog" aria-modal="true" aria-label={`${m.name} details`}>
        <header className="pd-topbar" ref={bar}>
          <button type="button" className="pd-round pd-round--back" aria-label="Back" onClick={close}><Icon name="back" size={18} className="pd-chev" /></button>
          <div className="pd-topbar__title"><span aria-hidden={!stuck}>{m.name}</span></div>
          <button type="button" className="pd-round pd-round--more" aria-label="Member actions" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name="more" size={16} /></button>
          {menu && (
            <>
              <button type="button" className="pd-dismiss" aria-label="Close menu" onClick={() => setMenu(false)} />
              <div className="pd-popover">
                <button type="button" onClick={run('Print Face Sheet')}><Icon name="print" />Print Face Sheet</button>
                <button type="button" onClick={run('View Misc. Documents')}><Icon name="clip" />View Misc. Documents</button>
              </div>
            </>
          )}
        </header>

        <main className="pd-content" ref={scroller} onScroll={onScroll}>
          <section className="pd-hero pd-hero--liquid" aria-label="Member profile">
            <LiquidBg muted={!active} />
            <div className="pd-hero__avatar">
              {m.photo
                ? <img src={m.photo} alt={`Photo of ${m.name}`} />
                : <span className="md-avatar" aria-hidden="true"><i className="fi fi-rs-user" /></span>}
            </div>
            <div className="pd-hero__sheet">
              <h1 className="pd-hero__name">{m.name}</h1>
              <div className="pd-demo">
                <span className={`pd-sex pd-sex--${female ? 'female' : 'male'}`} aria-hidden="true"><Icon name={female ? 'female' : 'male'} size={16} /></span>
                {m.sex}<i aria-hidden="true">·</i><span className="pd-num">{m.age} y/o</span>
              </div>
              <div className="pd-hero__meta">
                <span className="pd-badge pd-badge--mrn">{m.mrn}</span>
                <span className={`pd-badge pd-badge--${active ? 'active' : 'inactive'}`}>{m.status}</span>
                {role && <span className={`pd-badge pd-badge--role pd-badge--${role.color}`}>{tagIcon(role.label)}{role.label}</span>}
              </div>
            </div>
          </section>

          <Tabs tab={tab} stuck={stuck} onTab={goTab} />

          <div className="pd-body" key={tab}>
            {(m.status === 'Inactive' || m.status === 'Transferred') && (
              <button type="button" className="md-banner" aria-haspopup="dialog" onClick={() => setNotes(true)}>
                <StatusIcon status={m.status} />  
                <span>
                  <b>{m.status === 'Inactive' ? 'Deactivated' : `Transferred to ${m.to}`}</b>
                  <small>{m.date}{m.status === 'Inactive'
                    ? (m.reason ? ` · Reason: ${m.reason}` : '')
                    : (m.time ? ` · ${m.time}` : '')}</small>
                </span>
                <Icon name="right" size={16} className="md-banner__chev" />
              </button>
            )}

            {tab === 'Info' && (
              <>
                <Field label="Allergies" tone="alert" count={allergies.length}>
                  <div className="pd-chips">
                    {allergies.map((a) => <span key={a} className="pd-chip pd-chip--orange">{a}</span>)}
                    {!allergies.length && <span className="pd-none">None recorded</span>}
                  </div>
                </Field>

                <Field label="Tags" count={allTags.length}>
                  <div className="pd-chips">
                    {allTags.map(({ label, color }) => (
                      <span key={label} className={`pd-chip pd-chip--${color}`}>{tagIcon(label)}{label}</span>
                    ))}
                    {!allTags.length && <span className="pd-none">None recorded</span>}
                  </div>
                </Field>

                <Field label="Personal details" flush>
                  <ul className="pd-rows">
                    <Row icon="calendar" label="Member since"><span className="pd-num">{m.joined || '—'}</span></Row>
                    <Row icon="calendar" label="Birthdate"><span className="pd-num">{formatDate(m.birthdate)}</span></Row>
                    <Row icon="globe" label="Ethnicity">{m.ethnicity || 'None recorded'}</Row>
                    <Row icon="chat" label="Languages">
                      {(languages.length ? languages : ['None recorded']).map((l) => (
                        <div className="pd-line" key={l}>{languages.length > 0 && <Flag language={l} />}{l}</div>
                      ))}
                    </Row>
                    <Row icon="phone" label="Phone number">
                      {m.phone
                        ? <><a className="pd-phone pd-num" href={`tel:${m.phone.replace(/[^+\d]/g, '')}`}>{m.phone}</a><span className="pd-sub"> · Home</span></>
                        : 'Not provided'}
                    </Row>
                  </ul>
                </Field>

                <Field label="Address">
                  <button type="button" className="pd-acc" aria-expanded={open} aria-controls="md-addr" onClick={() => setOpen(!open)}>
                    <span className="pd-acc__txt"><b>{summary}</b><small>{open ? 'Hide full address' : 'Show full address'}</small></span>
                    <Icon name="down" size={14} className="pd-chev pd-acc__chev" />
                  </button>
                  <div className={`pd-acc__panel${open ? ' is-open' : ''}`} id="md-addr" aria-hidden={!open}>
                    <div>
                      <dl className="pd-addr">
                        {ADDRESS_LABELS.map((label, i) => (
                          <div key={label}><dt>{label}</dt><dd className={/\d/.test(address[i] || '') ? 'pd-num' : undefined}>{address[i] || '—'}</dd></div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </Field>
              </>
            )}

            {tab === 'Surveys' && renderSurveys?.(m)}

            {tab === 'History' && (
              <section className="pd-block">
                <div className="pd-block__head"><h2>History</h2></div>
                <Activity m={m} />
              </section>
            )}
          </div>
        </main>
                {onAction && <MemberFab status={m.status} open={dial} setOpen={setDial} onAction={onAction} />}
        {toast}
        {notes && <NotesSheet member={m} onClose={() => setNotes(false)} />}
      </div>
    </div>
  )
}