import { useEffect, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { translate as t, TConfirmSheet as ConfirmSheet } from './surveyLang'
import { PickSheet } from '@/features/chw/mobile/v2/pages/CHW/AssessmentForm'
import useSurveySync, { SyncNote, useStuck } from './useSurveySync'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdMembers.css'
import './CommunityNeedsForm.css'
import './DigitalReadinessForm.css'
import './DisasterReadinessForm.css'
import './HouseholdNeedsForm.css'
import './SurveyForm.css'

const TITLE = 'Socioeconomic Profile'

/* mock: palitan ng totoong listahan */
const INCOME = ['₱250,000 and below', '₱250,001 to ₱400,000', '₱400,001 to ₱800,000', '₱800,001 to ₱2,000,000', '₱2,000,001 to ₱8,000,000', '₱8,000,000 and above']
const LIVELIHOOD = ['Security Personnel', 'Farmer', 'Fisherfolk', 'Driver', 'Teacher', 'Nurse', 'Vendor', 'Construction Worker', 'Factory Worker', 'Office Staff', 'Veterinarian', 'Chef', 'Carpenter', 'Electrician', 'Barber / Beautician', 'Domestic Helper', 'Overseas Worker', 'None']
const EMPLOYMENT = ['Employed', 'Self-employed', 'Unemployed', 'Student', 'Retired', 'Homemaker']
const INCOME_RANGE = ['₱0', '₱5,000', '₱10,000', '₱15,000', '₱20,000', '₱30,000', '₱50,000', '₱100,000 and above']
const CHALLENGES = ['Heavy Debt & Loan Payments', 'Irregular Income', 'High Cost of Living', 'Medical Expenses', 'Education Expenses', 'No Major Challenges']
const SKILLS = ['Sales', 'Chef', 'Pottery', 'Carpentry', 'Sewing', 'Driving', 'Welding', 'Computer Skills', 'Farming', 'Massage / Wellness']
const BUSINESS = ['Food & Beverage (F&B)', 'Retail / Sari-sari Store', 'Agriculture', 'Services', 'Online Selling', 'Transport', 'Not Interested']
const TESDA = ['Slaughtering Operations NC II', 'Bread and Pastry Production NC II', 'Driving NC II', 'Welding NC II', 'Dressmaking NC II', 'Electrical Installation NC II', 'Computer Systems Servicing NC II']
const ASSIST = ['4Ps', 'Philhealth', 'Livelihood Program', 'Skills Training', 'Micro-financing', 'Starter Tools & Equipment']

const PICK = {
  income: { label: 'Income Bracket', options: INCOME, single: true },
  primary: { label: 'Primary Livelihood', options: LIVELIHOOD, single: true, tall: true, searchable: true },
  secondary: { label: 'Secondary Livelihood', options: LIVELIHOOD, tick: true, tall: true, searchable: true },
  employment: { label: 'Employment Status', options: EMPLOYMENT, single: true },
  from: { label: 'Monthly Income: From', options: INCOME_RANGE, single: true },
  to: { label: 'Monthly Income: To', options: INCOME_RANGE, single: true },
  challenge: { label: 'Financial Challenges', options: CHALLENGES, single: true },
  skills: { label: 'Skills', options: SKILLS, tick: true, tall: true, searchable: true },
  business: { label: 'Business Interests', options: BUSINESS, single: true },
  tesda: { label: 'TESDA Certifications', options: TESDA, tick: true, tall: true, searchable: true },
  assistance: { label: 'Interested in Livelihood Assistance', options: ASSIST, tick: true, tall: true, searchable: true },
}
const STEPS = [
  { text: 'Can the member sustain himself/herself?', keys: ['income', 'primary', 'secondary'] },
  { text: 'Work and monthly income', keys: ['employment', 'from', 'to'] },
  { text: 'Challenges, skills, and interests', keys: ['challenge', 'skills', 'business', 'tesda', 'assistance'] },
]
const REQUIRED = ['income', 'primary', 'employment', 'from', 'to', 'challenge', 'business']
const OPTIONAL = new Set(['secondary', 'skills', 'tesda', 'assistance'])
const TOTAL = REQUIRED.length

const EMPTY = { income: '', primary: '', secondary: [], employment: '', from: '', to: '', challenge: '', skills: [], business: '', tesda: [], assistance: [] }
const filled = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v))
const checksOf = (a) => REQUIRED.map((k) => filled(a[k]))
const touched = (a) => Object.values(a).some(filled)
const stepReady = (a, i) => STEPS[i].keys.filter((k) => !OPTIONAL.has(k)).every((k) => filled(a[k]))

/* natatandaan habang bukas ang app: palitan ng backend. Susi = member id */
const records = {}
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

export function withSocioRecord(survey, memberId) {
  const r = records[memberId]
  if (survey.key !== 'socioeconomic' || !r) return survey
  const count = checksOf(r.a).filter(Boolean).length
  return {
    ...survey,
    total: TOTAL,
    answered: r.submitted ? TOTAL : count,
    date: r.date || survey.date,
  }
}

function SelectField({ id, label, req, value, placeholder, onOpen }) {
  return (
    <div className="ap-field dz-reveal">
      <label className="ap-label dr-q" htmlFor={id}>{label}{req ? <span className="ap-req" aria-hidden="true">*</span> : <span className="ap-opt">Optional</span>}</label>
      <button type="button" id={id} aria-haspopup="dialog" className={`ap-input ap-select${value ? '' : ' is-placeholder'}`} onClick={onOpen}>
        <span>{value || placeholder}</span>
        <Icon name="right" size={16} />
      </button>
    </div>
  )
}

function MultiField({ id, label, req, value, onOpen, onChange }) {
  return (
    <div className="ap-field dz-reveal" role="group" aria-labelledby={id}>
      <span className="ap-label dr-q" id={id}>{label}{req ? <span className="ap-req" aria-hidden="true">*</span> : <span className="ap-opt">Optional</span>}</span>
      <div className="hn-sub">
        <button type="button" className="hn-search hn-trigger" aria-haspopup="dialog" onClick={onOpen}>
          <span>{value.length ? t('Tap to add or edit') : 'Search…'}</span>
          <MagnifierIcon size={18} aria-hidden="true" />
        </button>
        {value.length > 0 && (
          <div className="hn-tags">
            {value.map((v) => (
              <span key={v} className="hn-tag">
                {v}
                <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function SocioeconomicProfileForm({ member, onClose }) {
  const [a, setA] = useState(() => records[member.id]?.a || EMPTY)
  const [step, setStep] = useState(0)
  const [sheet, setSheet] = useState(null) // key ng picker
  const [dlg, setDlg] = useState(null)
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const bar = useRef(null)
  const scroller = useRef(null)
  const timers = useRef([])

  const checks = checksOf(a)
  const left = checks.filter((c) => !c).length
  const started = touched(a)
  const { sync, push, clear } = useSurveySync(Boolean(records[member.id] && touched(records[member.id].a)), started)
  const [progressRef, stuck] = useStuck()
  const pct = Math.round(((TOTAL - left) / TOTAL) * 100)
  const last = step === STEPS.length - 1
  const ok = stepReady(a, step)

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const onScroll = (e) => {
    const p = Math.min(1, Math.max(0, (e.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', p.toFixed(3))
    setScrolled(p > 0.5)
  }
  const set = (patch) => {
    const next = { ...a, ...patch }
    /* kapag mas mataas ang From kaysa To, i-clear ang To */
    if (next.from && next.to && INCOME_RANGE.indexOf(next.to) < INCOME_RANGE.indexOf(next.from)) next.to = ''
    setA(next)
    records[member.id] = { a: next, submitted: false }
    if (touched(next)) push()
    else clear()
  }
  const go = (n) => { setStep(n); scroller.current?.scrollTo({ top: 0 }) }

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  /* Fill Up Survey Again: burahin ang record at bumalik sa step 1 */
  const again = () => {
    delete records[member.id]
    setA(EMPTY)
    clear()
    go(0)
  }
  const requestLeave = () => {
    if (leaving || dlg) return
    if (started && !records[member.id]?.submitted) setDlg('leave')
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
      records[member.id] = {
        a, submitted: true,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      }
      push()
      setBusy(false)
      closeDlg(() => setDlg('success'))
    }, 800)
  }

  const renderField = (key) => {
    const cfg = PICK[key]
    const req = !OPTIONAL.has(key)
    if (Array.isArray(a[key])) {
      return <MultiField key={key} id={`se-${key}`} label={cfg.label} req={req} value={a[key]}
        onOpen={() => setSheet(key)} onChange={(v) => set({ [key]: v })} />
    }
    return <SelectField key={key} id={`se-${key}`} label={cfg.label} req={req} value={a[key]}
      placeholder="Select…" onOpen={() => setSheet(key)} />
  }

  const pick = sheet && PICK[sheet]
  /* To: hindi pwedeng mas mababa sa From */
  const options = sheet === 'to' && a.from ? INCOME_RANGE.slice(INCOME_RANGE.indexOf(a.from)) : pick?.options
  const sheetNode = pick && (
    <PickSheet field={{ label: pick.label, options, single: pick.single, noOther: true, tick: pick.tick, tall: pick.tall, searchable: pick.searchable }}
      selected={Array.isArray(a[sheet]) ? a[sheet] : a[sheet] ? [a[sheet]] : []}
      onChange={(v) => set({ [sheet]: Array.isArray(a[sheet]) ? v : v[0] || '' })}
      onClose={() => setSheet(null)} />
  )

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="se-title">
        <header className="pl-topbar" ref={bar}>
          <button type="button" className="pl-round" aria-label="Back" onClick={step ? () => go(step - 1) : requestLeave}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="se-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>{t('Form')}</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>{t(TITLE)}</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={(e) => { e.preventDefault(); if (!ok) return; if (last) setDlg('confirm'); else go(step + 1) }}>
          <div className="ap-scroll" ref={scroller} onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head">
                <div>
                  <h2>{t(TITLE)}</h2>
                  <p>{STEPS[step].text}</p>
                </div>
              </header>

              <div className={`cn-progress cn-progress--sticky${stuck ? ' is-stuck' : ''}`} ref={progressRef} role="group" aria-label="Survey progress">
                <div className="cn-progress__row">
                  <span><b>{TOTAL - left}</b> {t('of {total} answered', { total: TOTAL })}</span>
                  <SyncNote status={sync} />
                </div>
                <i><b style={{ width: `${pct}%` }} /></i>
              </div>

              <div className="ap-fields dz-fields" key={step}>
                {STEPS[step].keys.map(renderField)}
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!ok}>
              {last ? (left ? t('{n} more to answer', { n: left }) : t('Complete Form')) : t('Next')}
            </button>
            {step > 0 && <button type="button" className="ap-btn ap-btn--ghost" onClick={() => go(step - 1)}>{t('Previous')}</button>}
          </footer>
        </form>

        {pick && (pick.tall ? <div className="dr-tall">{sheetNode}</div> : sheetNode)}

        {dlg === 'confirm' && (
          <ConfirmSheet key="confirm" kind="confirm" out={dlgOut} title="Complete Form?"
            text="Are you sure you want to complete this form? Your responses will be saved."
            ok="Complete Form" cancel="Cancel" busy={busy} busyLabel="Saving…" closeOnScrim={!busy}
            onOk={submit} onCancel={() => !busy && closeDlg()} />
        )}
        {dlg === 'leave' && (
          <ConfirmSheet key="leave" kind="confirm" out={dlgOut} title="Save and Exit?"
            text="Your responses are saved. You can continue this form anytime."
            ok="Save and Exit" cancel="Continue Form"
            onOk={() => closeDlg(leave)} onCancel={() => closeDlg()} />
        )}
        {dlg === 'success' && (
          <ConfirmSheet key="success" kind="success" out={dlgOut} title="Form Completed!"
            text={navigator.onLine
              ? 'Your responses have been saved successfully. What would you like to do next?'
              : "Saved on this device. It will be sent when you're back online. What would you like to do next?"}
            ok="Fill Up Survey Again" cancel="Return to Survey List"
            onOk={() => closeDlg(again)} onCancel={() => closeDlg(leave)} />
        )}
      </section>
    </div>
  )
}