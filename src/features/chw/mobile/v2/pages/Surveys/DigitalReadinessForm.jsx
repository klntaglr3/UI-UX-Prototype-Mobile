import { useEffect, useRef, useState } from 'react'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { translate as t, TConfirmSheet as ConfirmSheet } from './surveyLang'
/* AYUSIN ANG PATH: kung nasaan ang AssessmentForm.jsx */
import { PickSheet } from '@/features/chw/mobile/v2/pages/CHW/AssessmentForm'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdMembers.css'
import './CommunityNeedsForm.css'
import './DigitalReadinessForm.css'
import './SurveyForm.css'
import useSurveySync, { SyncNote, useStuck } from './useSurveySync'

/* mock: palitan ng totoong listahan */
const CHANNELS = ['SMS', 'Phone call', 'Messenger', 'Viber', 'Email', 'In person']
const LANGUAGES = ['Tagalog', 'English', 'Bisaya (Cebuano)', 'Ilocano', 'Other']
const WALLETS = ['Maya', 'GCash', 'Others']
const TITLE = 'Digital Readiness'
const TOTAL = 6 /* smartphone, computer, e-wallet, channel, language, literacy */
const TAG_LIMIT = 6 /* ilang tag ang makikita bago mag-"+N more" */

const EMPTY = { internet: [], phones: null, computers: null, ewallets: null, walletTypes: [], walletOther: '', channel: '', language: '', literacy: 0 }

/* natatandaan habang bukas ang app: palitan ng backend */
const records = {}
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

const checksOf = (a) => [
  a.phones !== null,
  a.computers !== null,
  a.ewallets !== null && (a.ewallets === 0 || (a.walletTypes.length > 0 && (!a.walletTypes.includes('Others') || a.walletOther.trim() !== ''))),
  !!a.channel,
  !!a.language,
  a.literacy > 0,
]

export function withDigitalRecord(survey, householdId) {
  const r = records[householdId]
  if (survey.key !== 'digital' || !r) return survey
  const count = checksOf(r.a).filter(Boolean).length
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

const Svg = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const D = { plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5' }
const STAR = 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.3-4.1 5.9-.9L12 3.5z'

/* Rolling na numero: gumugulong ang bawat digit pataas o pababa */
function Roll({ value }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value))
    return () => cancelAnimationFrame(id)
  }, [value])
  const digits = String(shown).split('')
  return (
    <span className="dr-roll" aria-hidden="true">
      {digits.map((d, i) => (
        <span className="dr-roll__col" key={digits.length - i}>
          <span className="dr-roll__strip" style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <i key={n}>{n}</i>)}
          </span>
        </span>
      ))}
    </span>
  )
}

function Stepper({ labelId, value, max, onChange }) {
  const v = value ?? 0
  return (
    <div className={`dr-step${value === null ? ' is-empty' : ''}`} role="group" aria-labelledby={labelId}>
      <output aria-live="polite">
        {value === null ? <span className="dr-dash">–</span> : <><Roll value={v} /><span className="dr-sr">{v}</span></>}
      </output>
      <div className="dr-step__btns">
        <button type="button" aria-label="Decrease" disabled={value === 0} onClick={() => onChange(Math.max(0, v - 1))}><Svg d={D.minus} size={18} /></button>
        <button type="button" aria-label="Increase" disabled={v >= max} onClick={() => onChange(v + 1)}><Svg d={D.plus} size={18} /></button>
      </div>
    </div>
  )
}

export default function DigitalReadinessForm({ household, members = [], onClose }) {
  const people = members.filter((m) => m.status === 'Active')
  /* kapag may magkapangalan, idagdag ang MRN para hindi magkamali ng pili */
  const dupes = new Set(people.map((m) => m.name).filter((n, i, all) => all.indexOf(n) !== i))
  const names = people.map((m) => (dupes.has(m.name) ? `${m.name} · ${m.mrn}` : m.name))
  const max = Math.max(people.length, 1)

  const [a, setA] = useState(() => records[household.id]?.a || EMPTY)
  const [sheet, setSheet] = useState(null) // null | 'members' | 'channel' | 'language'
  const [showAll, setShowAll] = useState(false)
  const [dlg, setDlg] = useState(null)
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const timers = useRef([])

  const checks = checksOf(a)
  const left = checks.filter((c) => !c).length
  const ready = left === 0
  const started = checks.some(Boolean) || a.internet.length > 0
  const { sync, push, clear } = useSurveySync(
    Boolean(records[household.id] && (checksOf(records[household.id].a).some(Boolean) || records[household.id].a.internet.length > 0)),
    started,
  )
  const [progressRef, stuck] = useStuck()
  const tags = showAll ? a.internet : a.internet.slice(0, TAG_LIMIT)
  const hidden = a.internet.length - TAG_LIMIT

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const set = (patch) => {
    const next = { ...a, ...patch }
    setA(next)
    records[household.id] = { a: next, submitted: false }
    if (checksOf(next).some(Boolean) || next.internet.length > 0) push()
    else clear()
  }
  const toggleWallet = (w) => set({ walletTypes: a.walletTypes.includes(w) ? a.walletTypes.filter((x) => x !== w) : [...a.walletTypes, w] })
  /* kapag 0 ang e-wallet users, burahin ang wallet answers */
  const setEwallets = (n) => set(n === 0 ? { ewallets: 0, walletTypes: [], walletOther: '' } : { ewallets: n })

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  const requestLeave = () => {
    if (leaving || dlg) return
    if (started && !records[household.id]?.submitted) setDlg('leave')
    else leave()
  }
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !dlg && !sheet && requestLeave()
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
        a, submitted: true,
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
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="dr-title">
        <header className="pl-topbar" ref={bar}>
          <button type="button" className="pl-round" aria-label="Back" onClick={requestLeave}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="dr-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>{t('Survey Form')}</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>Digital Readiness</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={(e) => { e.preventDefault(); if (ready) setDlg('confirm') }}>
          <div className="ap-scroll" onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head">
                <div>
                  <h2>{t(TITLE)}</h2>
                  <p>To check how well they use electronic communication.</p>
                </div>
              </header>

                            <div className={`cn-progress cn-progress--sticky${stuck ? ' is-stuck' : ''}`} ref={progressRef} role="group" aria-label="Survey progress">
                <div className="cn-progress__row">
                  <span><b>{TOTAL - left}</b> {t('of {total} answered', { total: TOTAL })}</span>
                  <SyncNote status={sync} />
                </div>
                <i><b style={{ width: `${((TOTAL - left) / TOTAL) * 100}%` }} /></i>
              </div>

              <div className="ap-fields sf-fields">
                {/* Multi-select: kapareho ng Assessment */}
                <div className="ap-field">
                  <label className="ap-label dr-q" htmlFor="dr-internet">Who in your household has access to the internet?<span className="ap-opt">Optional</span></label>
                  <div className="ms__box dr-ms">
                    <button type="button" id="dr-internet" aria-haspopup="dialog" className="ms__row ms__trigger" onClick={() => setSheet('members')}>
                      <span className="ms__ph">{a.internet.length ? `${a.internet.length} of ${people.length} selected` : 'Select members…'}</span>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                    </button>
                    {a.internet.length > 0 && (
                      <div className="ms__tags">
                        {tags.map((value) => (
                          <span key={value} className="ms__tag">
                            {value}
                            <button type="button" aria-label={`Remove ${value}`} onClick={() => set({ internet: a.internet.filter((x) => x !== value) })}>×</button>
                          </span>
                        ))}
                        {hidden > 0 && (
                          <button type="button" className="dr-more" aria-expanded={showAll} onClick={() => setShowAll((s) => !s)}>
                            {showAll ? 'Show less' : `+${hidden} more`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="ap-field">
                  <span className="ap-label dr-q" id="dr-phones">How many household members use a smartphone?<span className="ap-req" aria-hidden="true">*</span></span>
                  <Stepper labelId="dr-phones" value={a.phones} max={max} onChange={(n) => set({ phones: n })} />
                </div>

                <div className="ap-field">
                  <span className="ap-label dr-q" id="dr-computers">How many members of your household use a computer?<span className="ap-req" aria-hidden="true">*</span></span>
                  <Stepper labelId="dr-computers" value={a.computers} max={max} onChange={(n) => set({ computers: n })} />
                </div>

                <div className="ap-field">
                  <span className="ap-label dr-q" id="dr-ewallets">How many household members use e-wallets?<span className="ap-req" aria-hidden="true">*</span></span>
                  <Stepper labelId="dr-ewallets" value={a.ewallets} max={max} onChange={setEwallets} />
                </div>

                {a.ewallets > 0 && (
                  <fieldset className="ap-fieldset dr-reveal">
                    <legend className="ap-label dr-q">Specify each wallet<span className="ap-req" aria-hidden="true">*</span></legend>
                    <div className="ap-chips">
                      {WALLETS.map((w) => {
                        const on = a.walletTypes.includes(w)
                        return (
                          <button key={w} type="button" className="ap-chip" aria-pressed={on} onClick={() => toggleWallet(w)}>
                            {w}
                          </button>
                        )
                      })}
                    </div>
                    {a.walletTypes.includes('Others') && (
                      <input className="ap-input dr-other" placeholder="Specify other wallet" aria-label="Other wallet" value={a.walletOther}
                        onChange={(e) => set({ walletOther: e.target.value })} />
                    )}
                  </fieldset>
                )}

                <div className="ap-field">
                  <label className="ap-label dr-q" htmlFor="dr-channel">What is your preferred communication channel?<span className="ap-req" aria-hidden="true">*</span></label>
                  <button type="button" id="dr-channel" aria-haspopup="dialog" className={`ap-input ap-select${a.channel ? '' : ' is-placeholder'}`} onClick={() => setSheet('channel')}>
                    <span>{a.channel || 'Select channel…'}</span>
                    <Icon name="right" size={16} />
                  </button>
                </div>

                <div className="ap-field">
                  <label className="ap-label dr-q" htmlFor="dr-language">What is your preferred language?<span className="ap-req" aria-hidden="true">*</span></label>
                  <button type="button" id="dr-language" aria-haspopup="dialog" className={`ap-input ap-select${a.language ? '' : ' is-placeholder'}`} onClick={() => setSheet('language')}>
                    <span>{a.language || 'Select language…'}</span>
                    <Icon name="right" size={16} />
                  </button>
                </div>

                <div className="ap-field">
                  <span className="ap-label dr-q" id="dr-lit">Digital literacy level<span className="ap-req" aria-hidden="true">*</span></span>
                  <div className="dr-stars" role="radiogroup" aria-labelledby="dr-lit">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={a.literacy === n} aria-label={`${n} of 5${n === 1 ? ', very illiterate' : n === 5 ? ', very literate' : ''}`}
                        className={`dr-star${n <= a.literacy ? ' is-on' : ''}`} onClick={() => set({ literacy: n })}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>
                      </button>
                    ))}
                  </div>
                  <div className="dr-scale"><span>1 – Very Illiterate</span><span>5 – Very Literate</span></div>
            
                </div>
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!ready}>
              {ready ? t('Submit Survey') : t('{n} more to answer', { n: left })}
            </button>
          </footer>
        </form>

        {sheet === 'members' && (
          <div className="dr-tall">
            <PickSheet field={{ label: 'Household Members', options: names, noOther: true, tick: true, tall: true, searchable: true }}
              selected={a.internet} onChange={(internet) => set({ internet })} onClose={() => setSheet(null)} />
          </div>
        )}
        {sheet === 'channel' && (
          <PickSheet field={{ label: 'Preferred Channel', options: CHANNELS, single: true, noOther: true }}
            selected={a.channel ? [a.channel] : []} onChange={(n) => set({ channel: n[0] || '' })} onClose={() => setSheet(null)} />
        )}
        {sheet === 'language' && (
          <PickSheet field={{ label: 'Preferred Language', options: LANGUAGES, single: true, noOther: true }}
            selected={a.language ? [a.language] : []} onChange={(n) => set({ language: n[0] || '' })} onClose={() => setSheet(null)} />
        )}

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