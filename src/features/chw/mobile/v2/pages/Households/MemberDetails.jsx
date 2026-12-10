import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import useScrollBar from '@/features/chw/mobile/v2/hooks/useScrollBar'
import './MemberDetails.css'

const Icon = ({ size = 20, ...props }) => <SolarIcon size={size} {...props} />
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const ADDRESS_LABELS = ['Region', 'Province', 'City / Municipality', 'Barangay', 'Purok', 'House no. / Street', 'Zip Code']
const ROLES = ['Household Head', 'Spouse', 'Child', 'Parent', 'Grandparent', 'Grandchild', 'Sibling', 'Other Relative', 'Non-Relative', 'Other', 'Relationship not set']
const ICON_TAGS = ['Philhealth', 'PWD', 'Senior', 'Pregnant', ...ROLES]
const TABS = ['Info', 'Household', 'Activity']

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

/* Log: gamitin ang m.log; kung wala, buuin mula sa status/joined */
const LOG_META = {
  added: { title: 'Added to household', tone: 'ok' },
  transferred_in: { title: 'Transferred in', tone: 'ok' },
  transferred_out: { title: 'Transferred out', tone: 'off' },
  deactivated: { title: 'Deactivated', tone: 'off' },
  reactivated: { title: 'Reactivated', tone: 'ok' },
  head: { title: 'Assigned as Household Head', tone: 'ok' },
  role: { title: 'Relationship updated', tone: 'ok' },
}
const buildLog = (m) => {
  if (m.log?.length) return m.log
  const out = []
  if (m.status === 'Inactive') out.push({ type: 'deactivated', date: m.date, reason: m.reason })
  if (m.status === 'Transferred') out.push({ type: 'transferred_out', date: m.date, time: m.time, to: m.to })
  if (m.joined) out.push({ type: 'added', date: m.joined })
  return out
}

function Activity({ m }) {
  const log = buildLog(m)
  if (!log.length) return <div className="pd-box"><span className="pd-none">No activity recorded</span></div>
  return (
    <div className="pd-box">
      <ol className="md-log">
        {log.map((e, i) => (
          <li key={i} className={`md-log__item md-log__item--${LOG_META[e.type]?.tone || 'ok'}`}>
            <span className="md-log__dot" aria-hidden="true" />
            <div className="md-log__txt">
              <b>{LOG_META[e.type]?.title || e.type}</b>
              <small className="pd-num">{e.date}{e.time ? ` · ${e.time}` : ''}</small>
              {e.from && <span>From {e.from}</span>}
              {e.to && <span>To {e.to}</span>}
              {e.role && <span>As {e.role}</span>}
              {e.reason && <span>Reason: {e.reason}</span>}
              {e.by && <span>By {e.by}</span>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function MemberDetails({ member: m, household, members = [], address = [], tagIcon: TagIcon, onOpenMember, onClose, onSay }) {
  const [leaving, setLeaving] = useState(false)
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [tab, setTab] = useState('Info')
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
  const related = members.filter((x) => x.id !== m.id && x.status === 'Active')
  const roleOf = (x) => [...x.tags, ...(x.extraTags || [])].find((t) => ROLES.includes(t.label))

  const close = () => {
    if (leaving) return
    setLeaving(true)
    timer.current = setTimeout(onClose, wait(340))
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && (menu ? setMenu(false) : close())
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
    <div className={`ap-layer pd-v2${leaving ? ' is-leaving' : ''}`}>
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
          <section className="pd-hero" aria-label="Member profile">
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
            {m.status === 'Inactive' && (
              <div className="md-banner" role="status"><Icon name="calendar" size={18} />
                <div><b>Deactivated</b><small>{m.date}{m.reason ? ` · Reason: ${m.reason}` : ''}</small></div></div>
            )}
            {m.status === 'Transferred' && (
              <div className="md-banner" role="status"><Icon name="calendar" size={18} />
                <div><b>Transferred to {m.to}</b><small>{m.date}{m.time ? ` · ${m.time}` : ''}</small></div></div>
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

            {tab === 'Household' && (
              <>
                <Field label="Current household">
                  <div className="md-hh">
                    <span className="md-hh__icon" aria-hidden="true">{TagIcon && <TagIcon label="Household Head" />}</span>
                    <div className="md-hh__txt">
                      <b>{household?.name || '—'}</b>
                      <small className="pd-num">{household?.id}</small>
                      <span>{summary}</span>
                    </div>
                  </div>
                  <dl className="pd-addr md-hh__meta">
                    <div><dt>Role</dt><dd>{role?.label || '—'}</dd></div>
                    <div><dt>Member since</dt><dd className="pd-num">{m.joined || '—'}</dd></div>
                  </dl>
                </Field>

                <Field label="Household members" count={related.length}>
                  {related.length ? (
                    <ul className="md-rel">
                      {related.map((x) => {
                        const r = roleOf(x)
                        return (
                          <li key={x.id}>
                            <button type="button" className="md-rel__row" onClick={() => onOpenMember?.(x)}>
                              <span className="pl-avatar pl-avatar--user" aria-hidden="true"><i className="fi fi-rs-user" /></span>
                              <span className="md-rel__txt"><strong>{x.name}</strong><small className="pd-num">{x.mrn}</small></span>
                              {r && <span className={`pl-tag pl-tag--${r.color}`}>{tagIcon(r.label)}{r.label}</span>}
                              <Icon name="right" size={16} className="md-rel__chev" />
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  ) : <span className="pd-none">No other active members</span>}
                  <p className="md-note">Roles are shown relative to the Household Head.</p>
                </Field>
              </>
            )}

            {tab === 'Activity' && (
              <section className="pd-block">
                <div className="pd-block__head"><h2>Activity log</h2></div>
                <Activity m={m} />
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}