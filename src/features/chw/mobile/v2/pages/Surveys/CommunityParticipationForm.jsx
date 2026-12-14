import { useEffect, useRef, useState } from 'react'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { translate as t, TConfirmSheet as ConfirmSheet } from './surveyLang'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdMembers.css'
import './CommunityNeedsForm.css'
import './CommunityParticipationForm.css'
import './SurveyForm.css'
import useSurveySync, { SyncNote, useStuck } from './useSurveySync'
/* mock: palitan ng totoong listahan */
const GROUPS = [
  { key: 'dev', title: 'Community Development', items: ['Clean-up drives', 'Volunteer registry', 'Community Consultations'] },
  { key: 'health', title: 'Health Services', items: ['Blood donation', 'Medical missions', 'Nutrition programs'] },
  { key: 'safety', title: 'Emergency & Safety', items: ['Blood donation'] },
  { key: 'social', title: 'Social Programs', items: ['Youth programs', 'Senior citizen activities', "Women's groups"] },
  { key: 'skills', title: 'Livelihood & Skills', items: ['Livelihood seminars'] },
]
/* id = group:label, kasi may dalawang "Blood donation" */
const ALL = GROUPS.flatMap((g) => g.items.map((label) => ({ id: `${g.key}:${label}`, label, group: g.key })))
const TOTAL = ALL.length
const TITLE = 'Community Participation'

/* natatandaan habang bukas ang app: palitan ng backend */
const records = {}
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

export function withParticipationRecord(survey, householdId) {
  const r = records[householdId]
  if (survey.key !== 'community' || !r) return survey
  const count = r.picked?.length || 0
  const done = r.submitted
  return {
    ...survey,
    total: TOTAL,
    answered: done ? TOTAL : count,
    pct: done ? 100 : Math.round((count / TOTAL) * 100),
    status: done ? 'Completed' : count ? 'In Progress' : 'Not Started',
    date: r.date || survey.date,
  }
}

export function Option({ label, on, mixed, count, onToggle, strong }) {
  return (
    <label className={`cp-opt${on ? ' is-on' : ''}${mixed ? ' is-mixed' : ''}${strong ? ' cp-opt--all' : ''}`}>
      <input type="checkbox" checked={on} onChange={onToggle} aria-checked={mixed ? 'mixed' : on} />
      <span className="cp-opt__txt">{t(label)}</span>
      {count !== undefined && <b className="cp-count" aria-label={`${count} selected`}>{count}</b>}
      <span className={`mem-tick${on || mixed ? ' is-on' : ''}`} aria-hidden="true">
        {(on || mixed) && (
          <svg className="ap-checkmark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d={mixed ? 'M6 12h12' : 'M5 12.5l4.5 4.5L19 7.5'} />
          </svg>
        )}
      </span>
    </label>
  )
}

export default function CommunityParticipationForm({ household, onClose }) {
  const [picked, setPicked] = useState(() => records[household.id]?.picked || [])
  const [dlg, setDlg] = useState(null)
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const timers = useRef([])
  const count = picked.length
  const allOn = count === TOTAL
  const ready = count > 0
  const { sync, push, clear } = useSurveySync(Boolean(records[household.id]?.picked?.length), count > 0)
  const [progressRef, stuck] = useStuck()

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const update = (next) => {
    setPicked(next)
    records[household.id] = { picked: next, submitted: false }
    if (next.length) push()
    else clear()
  }
  const toggle = (id) => update(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])
  const toggleAll = () => update(allOn ? [] : ALL.map((o) => o.id))

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  const requestLeave = () => {
    if (leaving || dlg) return
    if (count > 0 && !records[household.id]?.submitted) setDlg('leave')
    else leave()
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !dlg && requestLeave()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const closeDlg = (after) => {
    setDlgOut(true)
    later(() => { setDlg(null); setDlgOut(false); after?.() }, 220)
  }
  const submit = () => {
    if (busy) return
    setBusy(true)
    later(() => {
      records[household.id] = {
        picked, submitted: true,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      }
      push()
      setBusy(false)
      closeDlg(() => setDlg('success'))
    }, 800)
  }

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="cp-title">
        <header className="pl-topbar" ref={bar}>
          <button type="button" className="pl-round" aria-label="Back" onClick={requestLeave}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="cp-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>{t('Survey Form')}</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>Community Participation</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={(e) => { e.preventDefault(); if (ready) setDlg('confirm') }}>
          <div className="ap-scroll" onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head">
                <div>
                  <h2>{t(TITLE)}</h2>
                  <p>What assistance is the household requesting?</p>
                </div>
              </header>

              <div className={`cn-progress cn-progress--sticky${stuck ? ' is-stuck' : ''}`} ref={progressRef} role="group" aria-label="Survey progress">
                <div className="cn-progress__row">
                  <span><b>{count}</b> {t('of {total} selected', { total: TOTAL })}</span>
                  <SyncNote status={sync} />
                </div>
                <i><b style={{ width: `${(count / TOTAL) * 100}%` }} /></i>
              </div>

              <div className="cp-wrap sf-fields">
                <Option strong label="Select all that applies" on={allOn} mixed={count > 0 && !allOn} count={count} onToggle={toggleAll} />

                {GROUPS.map((g) => {
                  const n = picked.filter((id) => id.startsWith(`${g.key}:`)).length
                  return (
                    <fieldset className="ap-fieldset" key={g.key}>
                      <legend className="ap-label">{g.title}<span className="ap-opt">{n} of {g.items.length}</span></legend>
                      <div className="cp-list">
                        {g.items.map((label) => {
                          const id = `${g.key}:${label}`
                          return <Option key={id} label={label} on={picked.includes(id)} onToggle={() => toggle(id)} />
                        })}
                      </div>
                    </fieldset>
                  )
                })}
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!ready}>
              {ready ? t('Submit Survey') : t('Select at least 1')}
            </button>
          </footer>
        </form>

        {dlg === 'confirm' && (
          <ConfirmSheet key="confirm" kind="confirm" out={dlgOut} title="Submit Survey?"
            text="Please make sure the answers are correct."
            ok="Yes, Submit" cancel="Check Again" busy={busy} busyLabel="Submitting…" closeOnScrim={!busy}
            onOk={submit} onCancel={() => !busy && closeDlg()} />
        )}
        {dlg === 'leave' && (
          <ConfirmSheet key="leave" kind="confirm" out={dlgOut} title="Save and Exit?"
            text="Your answers are saved. You can continue this survey anytime."
            ok="Save and Exit" cancel="Continue Survey"
            onOk={() => closeDlg(leave)} onCancel={() => closeDlg()} />
        )}
        {dlg === 'success' && (
          <ConfirmSheet key="success" kind="success" out={dlgOut} title="Survey Submitted!"
            text={navigator.onLine
              ? `The answers for ${household.name} are saved.`
              : `Saved on this device. It will be sent when you're back online.`}
            ok="Got it!" onOk={() => closeDlg(leave)} onCancel={() => closeDlg(leave)} />
        )}
      </section>
    </div>
  )
}