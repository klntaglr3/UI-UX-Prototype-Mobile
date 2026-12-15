import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { versionPath } from '@/registry'
import { Row } from '@/features/chw/mobile/v2/pages/Households/HouseholdList'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { MemberBody } from '@/features/chw/mobile/v2/pages/Households/HouseholdDetails'
import { translate as t, TConfirmSheet as ConfirmSheet } from './surveyLang'
import MemberSurveySearch from './MemberSurveySearch'
import SocioeconomicProfileForm, { withSocioRecord } from './SocioeconomicProfileForm'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdList.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdMembers.css'

const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

/* mock: palitan ng totoong progress galing backend */
const SURVEYS = [
  { key: 'socioeconomic', title: 'Socioeconomic Profile', text: 'Capture the member’s education, work, and income', total: 7, answered: 0 },
]
const TONE = { Completed: 'done', 'In Progress': 'prog', 'Not Started': 'none' }
const statusOf = (s) => (s.answered >= s.total ? 'Completed' : s.answered ? 'In Progress' : 'Not Started')
const FILTERS = ['All', 'Not Started', 'In Progress', 'Completed']

/* Surveys tab ng Member Details: Socioeconomic Profile, bumubukas ang form */
export function MemberSurveyList({ member: m }) {
  const root = useRef(null)
  const [socio, setSocio] = useState(false)
  const [filter, setFilter] = useState('All')
  const all = SURVEYS.map((s) => withSocioRecord(s, m.id)).map((s) => ({ ...s, status: statusOf(s) }))
  const list = all.filter((s) => filter === 'All' || s.status === filter)
  const host = socio ? root.current?.closest('.pd-screen') : null
  return (
    <div className="hs" ref={root}>
      <div className="pl-chips" role="group" aria-label="Survey status">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} className={`pl-chip${filter === f ? ' is-on' : ''}`} onClick={() => setFilter(f)}>
            {f}<span>{all.filter((s) => f === 'All' || s.status === f).length}</span>
          </button>
        ))}
      </div>
      {list.length ? (
        <ul key={filter} className="sv-items">
          {list.map((s) => <li key={s.key}><SurveyCard s={s} onClick={() => setSocio(true)} /></li>)}
        </ul>
      ) : <p className="pl-empty" role="status">{`No ${filter.toLowerCase()} surveys.`}</p>}
      {host && createPortal(<SocioeconomicProfileForm member={m} onClose={() => setSocio(false)} />, host)}
    </div>
  )
}

function SurveyCard({ s, onClick }) {
  return (
    <button type="button" className={`sv-item sv-item--${TONE[s.status]}`} onClick={onClick}>
      <span className="sv-item__head">
        <strong>{t(s.title)}</strong>
        <Icon name="right" size={16} />
      </span>
      <span className="sv-item__text">{t(s.text)}</span>
      <span className="sv-item__foot">
        <span className={`sv-st sv-st--${TONE[s.status]}`}>{s.status === 'In Progress' && <i aria-hidden="true" />}{t(s.status)}</span>
        <span>{s.status === 'Completed' && s.date ? s.date : s.status === 'In Progress' ? t('{done} of {total} answered', { done: s.answered, total: s.total }) : t('{n} questions', { n: s.total })}</span>
      </span>
    </button>
  )
}

/* Household ng member: card + diretso sa Household Details */
function HouseholdSheet({ member: m, paused, onAsk, onClose }) {
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const close = (after) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(() => { onClose(); after?.() }, wait(220))
  }
  const drag = useSheetDrag(() => close())
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !paused && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet sv-sheet${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="sv-mhh-t">
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-pick__head">
            <div className="hc-pick__title">
              <h2 id="sv-mhh-t">{t('Household')}</h2>
              <p>{m.name}</p>
            </div>
            <button type="button" className="pl-round" aria-label="Close" onClick={() => close()}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>
        <div className="sv-body">
          <ul className="pl-list"><Row h={m.hh} index={0} onOpen={onAsk} /></ul>
          <button type="button" className="ap-btn ap-btn--primary" onClick={() => onAsk(m.hh)}>{t('View Household Details')}</button>
        </div>
      </div>
    </div>
  )
}

export default function MemberSurveys({ member: m, onOpen, onClose }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('All')
  const [sheet, setSheet] = useState(false)
  const [socio, setSocio] = useState(false)
  const openSurvey = (s) => { if (s.key === 'socioeconomic') setSocio(true); else onOpen?.(s, m) }
  const [ask, setAsk] = useState(null) // household na pupuntahan, naghihintay ng confirm
  const [askOut, setAskOut] = useState(false)
  const [searching, setSearching] = useState(false)
  const [recent, setRecent] = useState([])
  const [searchHidden, setSearchHidden] = useState(false)
  const askTimer = useRef(null)
  useEffect(() => () => clearTimeout(askTimer.current), [])
  const closeAsk = (after) => {
    if (askOut) return
    setAskOut(true)
    askTimer.current = setTimeout(() => { setAsk(null); setAskOut(false); after?.() }, wait(220))
  }
  const openHousehold = (h) => navigate(versionPath('/households/details'), { state: { household: h } })
  const [leaving, setLeaving] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const timer = useRef(null)
  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
    setSearchHidden(e.currentTarget.scrollTop > 60)
  }
  const close = () => {
    if (leaving) return
    setLeaving(true)
    timer.current = setTimeout(onClose, wait(340))
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !sheet && !searching && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const all = SURVEYS.map((s) => withSocioRecord(s, m.id)).map((s) => ({ ...s, status: statusOf(s) }))
  const done = all.filter((s) => s.status === 'Completed').length
  const pct = Math.round((done / all.length) * 100)
  const text = q.trim().toLowerCase()
  const base = all.filter((s) => !text || `${s.title} ${s.text}`.toLowerCase().includes(text))
  const list = base.filter((s) => filter === 'All' || s.status === filter)

  return (
    <div className={`pl-screen chw-v2 sv-hh${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="sv-mem-t">
      <header className="pl-topbar" ref={bar}>
        <button type="button" className="pl-round" aria-label="Back" onClick={close}><Icon name="back" size={18} className="pl-chev" /></button>
        <h1 id="sv-mem-t">
          <span className="sv-fade sv-fade--page" aria-hidden={scrolled}>{t('Member Surveys')}</span>
          <span className="sv-fade sv-fade--name" aria-hidden={!scrolled}>{m.name}</span>
        </h1>
        <button type="button" className={`pl-round pl-topsearch${searchHidden ? ' is-shown' : ''}`} aria-label="Search surveys" onClick={() => setSearching(true)}>
          <MagnifierIcon size={20} aria-hidden="true" />
        </button>
      </header>

      <main className="pl-content sv-hh__body" onScroll={onScroll}>
        {/* .pd-screen display:contents: para gumana ang member card styles */}
        <div className="pd-screen" style={{ display: 'contents' }}>
          <button type="button" className="pl-row hm-row sv-hhcard" aria-haspopup="dialog" aria-label={`${m.name}, ${m.household}. View household`} onClick={() => setSheet(true)}>
            <MemberBody m={m} trailing={<Icon name="right" size={16} className="pl-row__chev" />} />
            <span className="sv-hhcard__prog">
              <b>{pct}%</b>
              <span><strong>{t('Survey progress')}</strong><small>{t('{done} of {total} surveys completed', { done, total: all.length })}</small></span>
              <span className="sv-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{ width: `${pct}%` }} /></span>
            </span>
          </button>
        </div>

        <div className="pl-tools sv-hh__tools">
          <label className="pl-search">
            <MagnifierIcon size={20} aria-hidden="true" />
            <input type="search" readOnly value="" placeholder={t('Search survey...')} aria-label="Search surveys" onClick={() => setSearching(true)} />
          </label>
          <div className="pl-filters">
            <div className="pl-chips" role="group" aria-label="Survey status">
              {FILTERS.map((f) => (
                <button key={f} type="button" aria-pressed={filter === f} className={`pl-chip${filter === f ? ' is-on' : ''}`} onClick={() => setFilter(f)}>
                  {t(f)}<span>{base.filter((s) => f === 'All' || s.status === f).length}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {list.length ? (
        <ul key={filter} className="sv-items">
          {list.map((s) => (
            <li key={s.key}><SurveyCard s={s} onClick={() => openSurvey(s)} /></li>
          ))}
        </ul>
        ) : (
          <p className="pl-empty" role="status">{`No ${filter.toLowerCase()} surveys.`}</p>
        )}
      </main>

      {searching && (
        <MemberSurveySearch surveys={all} recent={recent} onRecent={setRecent}
          renderCard={(s, onClick) => <SurveyCard s={s} onClick={onClick} />}
          onPick={openSurvey} onClose={() => setSearching(false)} />
      )}
      {socio && <SocioeconomicProfileForm member={m} onClose={() => setSocio(false)} />}
      {sheet && m.hh && <HouseholdSheet member={m} paused={Boolean(ask)} onAsk={setAsk} onClose={() => setSheet(false)} />}
      {ask && (
        <ConfirmSheet key="leave-page" kind="confirm" out={askOut} title="Leave this page?"
          text={`You’re about to leave Member Surveys and open ${ask.name}.`}
          ok="Yes, Continue" cancel="Stay Here"
          onOk={() => closeAsk(() => openHousehold(ask))} onCancel={() => closeAsk()} />
      )}
    </div>
  )
}