import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { translate as t, TConfirmSheet as ConfirmSheet } from './surveyLang'
import { PickSheet } from '@/features/chw/mobile/v2/pages/CHW/AssessmentForm'
import { Option } from './CommunityParticipationForm'
import { useStuck, SyncNote } from './useSurveySync'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import './CommunityNeedsForm.css'
import './CommunityParticipationForm.css'
import './DigitalReadinessForm.css'
import './DisasterReadinessForm.css'
import './EnvironmentalAssessmentForm.css'

const TITLE = 'Environmental Assessment'
const STEPS = [
  { title: 'Sanitation', text: 'Household waste disposal and toilet facilities' },
  { title: 'Water & Household', text: 'Water sources, treatment, and household animals' },
  { title: 'Surroundings & Air', text: 'Nearby hazards, cleanliness, and air quality' },
]
const QUESTIONS = [
  { key: 'wasteDisposal', step: 0, label: 'How is garbage disposed of?', type: 'select', otherValue: 'Others', otherKey: 'wasteDisposalOther', options: ['Collected by Garbage Truck', 'Buried', 'Burned', 'Thrown in Vacant Lot/River', 'Composted', 'Others'] },
  { key: 'burnWaste', step: 0, label: 'Do you burn your waste?', type: 'single', options: ['Yes, regularly', 'Yes, occasionally', 'No', 'Not observed/not applicable'] },
  { key: 'toilet', step: 0, label: 'What type of toilet do you use?', type: 'select', otherValue: 'Others', otherKey: 'toiletOther', options: ['Toilet with Bidet', 'Toilet without Bidet', 'Pit Toilet / Other Basic Facility', 'No Toilet / Open Defecation', 'Others'] },
  { key: 'waterSource', step: 1, label: 'What is the main water source?', type: 'multi', otherValue: 'Others:', otherKey: 'waterSourceOther', options: ['Piped/Municipal Water', 'Spring', 'Deep Well', 'River/Lake', 'Shallow Well', 'Water Refilling Station', 'Others:'] },
  { key: 'animals', step: 1, label: 'Do you have animals at home?', type: 'multi', noneValue: 'None', options: ['None', 'Dogs', 'Cats', 'Goats', 'Pigs', 'Cattle/Carabao', 'Poultry (chickens/ducks)'] },
  { key: 'waterTreatment', step: 1, label: 'How is drinking water treated?', type: 'multi', noneValue: 'None', otherValue: 'Others:', otherKey: 'waterTreatmentOther', options: ['None', 'Filtration', 'Chlorination', 'Boiling', 'Others:'] },
  { key: 'hazards', step: 2, label: 'Any hazards nearby?', type: 'multi', noneValue: 'None Observed', otherValue: 'Others:', otherKey: 'hazardsOther', options: ['None Observed', 'Open Canal/Drainage', 'Chemical/Industrial Facility', 'Exposed Electrical Wires', 'Uncollected Garbage Piles', 'Flood-prone Area', 'Unsecured Animals', 'Others:'] },
  { key: 'breedingSites', step: 2, label: 'Any mosquito breeding sites nearby?', type: 'multi', noneValue: 'None Observed', options: ['None Observed', 'Stagnant Water Containers', 'Old Tires', 'Uncovered Water Storage', 'Plant Pots/Saucers', 'Clogged Drain/Canals'] },
  { key: 'airNotices', step: 2, label: 'What did you notice about the air?', type: 'multi', noneValue: 'No Noticeable Issues', options: ['Dust', 'Foul Odor', 'Smoke/Burning Smell', 'Vehicle Exhaust', 'No Noticeable Issues'] },
  { key: 'cleanliness', step: 2, label: 'Rate the community’s cleanliness', type: 'rating', low: 'Very Poor', high: 'Very Clean' },
  { key: 'airQuality', step: 2, label: 'Rate the overall air quality', type: 'rating', low: 'Very Poor', high: 'Very Good' },
]
const TOTAL = QUESTIONS.length
const EMPTY = {
  wasteDisposal: '', wasteDisposalOther: '', burnWaste: '', toilet: '', toiletOther: '',
  waterSource: [], waterSourceOther: '', animals: [], waterTreatment: [], waterTreatmentOther: '',
  hazards: [], hazardsOther: '', breedingSites: [], airNotices: [], cleanliness: 0, airQuality: 0,
}
const records = {}
const STAR = 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.3-4.1 5.9-.9L12 3.5z'
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)

const isAnswered = (question, answers) => {
  const value = answers[question.key]
  if (question.type === 'multi') {
    return value.length > 0 && (!question.otherValue || !value.includes(question.otherValue) || !!answers[question.otherKey].trim())
  }
  if (question.type === 'rating') return value > 0
  return !!value && (!question.otherValue || value !== question.otherValue || !!answers[question.otherKey].trim())
}
const checksOf = (answers) => QUESTIONS.map((question) => isAnswered(question, answers))

function withEnvironmentalRecord(survey, householdId) {
  const record = records[householdId]
  if (survey.key !== 'environment' || !record) return survey
  const count = checksOf(record.answers).filter(Boolean).length
  const done = record.submitted
  return {
    ...survey,
    total: TOTAL,
    answered: done ? TOTAL : count,
    pct: done ? 100 : Math.round((count / TOTAL) * 100),
    status: done ? 'Completed' : count ? 'In Progress' : 'Not Started',
    date: record.date || survey.date,
  }
}

function Question({ question, answers, setAnswer, toggleOption, onPick }) {
  const { key, label, type, options, otherValue, otherKey } = question
  const id = `ea-${key}`
  const value = answers[key]
  const otherSelected = type === 'multi' ? value.includes(otherValue) : value === otherValue

  return (
    <fieldset className="ap-fieldset ea-question">
      <legend className="ap-label dr-q" id={`${id}-label`}>{label}<span className="ap-req" aria-hidden="true">*</span></legend>

      {type === 'select' && (
        <button type="button" id={id} aria-labelledby={`${id}-label`} aria-haspopup="dialog" className={`ap-input ap-select${value ? '' : ' is-placeholder'}`} onClick={() => onPick(key)}>
          <span>{value || 'Select an answer…'}</span>
          <Icon name="right" size={16} />
        </button>
      )}

      {type === 'single' && (
        <div className="dz-choice dz-choice--stack" role="radiogroup" aria-labelledby={`${id}-label`}>
          {options.map((option) => (
            <button key={option} type="button" role="radio" aria-checked={value === option}
              className={`dz-opt${value === option ? ' is-on' : ''}`} onClick={() => setAnswer({ [key]: option })}>
              {option}
            </button>
          ))}
        </div>
      )}

      {type === 'multi' && (
        <div className="cp-list" role="group" aria-labelledby={`${id}-label`}>
          {options.map((option) => (
            <Option key={option} label={option} on={value.includes(option)} onToggle={() => toggleOption(question, option)} />
          ))}
        </div>
      )}

      {type === 'rating' && (
        <>
          <div className="dr-stars" role="radiogroup" aria-labelledby={`${id}-label`}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <button key={rating} type="button" role="radio" aria-checked={value === rating} aria-label={`${rating} of 5`}
                className={`dr-star${rating <= value ? ' is-on' : ''}`} onClick={() => setAnswer({ [key]: rating })}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>
              </button>
            ))}
          </div>
          <div className="dr-scale"><span>1 – {question.low}</span><span>5 – {question.high}</span></div>
        </>
      )}

      {otherSelected && otherKey && (
        <input className="ap-input ea-other" aria-label={`Specify other ${label}`} aria-required="true"
          placeholder="Please specify" value={answers[otherKey]} onChange={(e) => setAnswer({ [otherKey]: e.target.value })} />
      )}
    </fieldset>
  )
}

function EnvironmentalAssessmentForm({ household, onClose }) {
  const [answers, setAnswers] = useState(() => records[household.id]?.answers || EMPTY)
  const [step, setStep] = useState(0)
  const [picker, setPicker] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [dialogOut, setDialogOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [sync, setSync] = useState(() => (records[household.id] && checksOf(records[household.id].answers).some(Boolean) ? 'synced' : null))
  const bar = useRef(null)
  const [progressRef, stuck] = useStuck()
  const scroller = useRef(null)
  const timers = useRef([])
  const syncTimer = useRef(null)
  const questions = QUESTIONS.filter((question) => question.step === step)
  const checks = checksOf(answers)
  const answered = checks.filter(Boolean).length
  const remaining = questions.filter((question) => !isAnswered(question, answers)).length
  const ready = remaining === 0
  const started = answered > 0
  const last = step === STEPS.length - 1
  const pct = Math.round((answered / TOTAL) * 100)

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  const pushSync = useCallback(() => {
    clearTimeout(syncTimer.current)
    if (!navigator.onLine) return setSync('offline')
    setSync('saved')
    syncTimer.current = setTimeout(() => {
      setSync('syncing')
      syncTimer.current = setTimeout(() => setSync('synced'), wait(900))
    }, wait(1200))
  }, [])

  useEffect(() => () => {
    timers.current.forEach(clearTimeout)
    clearTimeout(syncTimer.current)
  }, [])

  useEffect(() => {
    const online = () => setSync((status) => {
      if (status === 'offline') { queueMicrotask(pushSync); return 'syncing' }
      return status
    })
    const offline = () => setSync((status) => (status ? 'offline' : status))
    const hidden = () => {
      if (document.visibilityState === 'hidden' && records[household.id] && checksOf(records[household.id].answers).some(Boolean)) pushSync()
    }
    window.addEventListener('online', online)
    window.addEventListener('offline', offline)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('online', online)
      window.removeEventListener('offline', offline)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [household.id, pushSync])

  const onScroll = (event) => {
    const progress = Math.min(1, Math.max(0, (event.currentTarget.scrollTop - 40) / 56))
    bar.current?.style.setProperty('--p', progress.toFixed(3))
    setScrolled(progress > 0.5)
  }
  const setAnswer = (patch) => {
    const next = { ...answers, ...patch }
    setAnswers(next)
    records[household.id] = { answers: next, submitted: false }
    if (checksOf(next).some(Boolean)) pushSync()
    else { clearTimeout(syncTimer.current); setSync(null) }
  }
  const toggleOption = (question, option) => {
    const current = answers[question.key]
    const none = question.noneValue
    const next = option === none
      ? current.includes(option) ? [] : [option]
      : current.includes(option)
        ? current.filter((value) => value !== option && value !== none)
        : [...current.filter((value) => value !== none), option]
    setAnswer({ [question.key]: next })
  }
  const go = (nextStep) => {
    setStep(nextStep)
    scroller.current?.scrollTo({ top: 0 })
  }

  const leave = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  const requestLeave = () => {
    if (leaving || dialog || picker) return
    if (started && !records[household.id]?.submitted) setDialog('leave')
    else leave()
  }
  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && !dialog && !picker && requestLeave()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const closeDialog = (after) => {
    setDialogOut(true)
    later(() => { setDialog(null); setDialogOut(false); after?.() }, 220)
  }
  const submit = () => {
    if (busy) return
    setBusy(true)
    later(() => {
      records[household.id] = {
        answers, submitted: true,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      }
      pushSync()
      setBusy(false)
      closeDialog(() => setDialog('success'))
    }, 800)
  }
  const pickedQuestion = QUESTIONS.find((question) => question.key === picker)

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="ea-title">
        <header className="pl-topbar" ref={bar}>
          <button type="button" className="pl-round" aria-label="Back" onClick={step ? () => go(step - 1) : requestLeave}>
            <Icon name="back" size={18} className="pl-chev" />
          </button>
          <h1 id="ea-title">
            <span className="cn-fade cn-fade--page" aria-hidden={scrolled}>{t('Survey Form')}</span>
            <span className="cn-fade cn-fade--name" aria-hidden={!scrolled}>{TITLE}</span>
          </h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={(event) => {
          event.preventDefault()
          if (!ready) return
          if (last) setDialog('confirm')
          else go(step + 1)
        }}>
          <div className="ap-scroll" ref={scroller} onScroll={onScroll}>
            <section className="ap-card" aria-label={TITLE}>
              <header className="ap-card__head">
                <div>
                  <h2>{t(TITLE)}</h2>
                  <p>Tell us about your household’s environment and surroundings.</p>
                </div>
              </header>

              <div className={`cn-progress cn-progress--sticky${stuck ? ' is-stuck' : ''}`} ref={progressRef} role="group" aria-label="Survey progress">
                <div className="cn-progress__row">
                  <span><b>{answered}</b> {t('of {total} answered', { total: TOTAL })}</span>
                  <SyncNote status={sync} />
                </div>
                <i><b style={{ width: `${pct}%` }} /></i>
              </div>

              <div className="ap-fields ea-fields" key={step}>
                {questions.map((question) => (
                  <Question key={question.key} question={question} answers={answers}
                    setAnswer={setAnswer} toggleOption={toggleOption} onPick={setPicker} />
                ))}
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!ready}>
              {remaining ? t('{n} more to answer', { n: remaining }) : last ? t('Submit Survey') : t('Next')}
            </button>
            {step > 0 && <button type="button" className="ap-btn ap-btn--ghost" onClick={() => go(step - 1)}>{t('Previous')}</button>}
          </footer>
        </form>

        {pickedQuestion && (
          <PickSheet field={{ label: pickedQuestion.label, options: pickedQuestion.options, single: true, noOther: true }}
            selected={answers[pickedQuestion.key] ? [answers[pickedQuestion.key]] : []}
            onChange={(values) => setAnswer({ [pickedQuestion.key]: values[0] || '' })}
            onClose={() => setPicker(null)} />
        )}

        {dialog === 'confirm' && (
          <ConfirmSheet key="confirm" kind="confirm" out={dialogOut} title="Submit Survey?"
            text="Please make sure your answers are complete and correct."
            ok="Yes, Submit" cancel="Check Again" busy={busy} busyLabel="Submitting…" closeOnScrim={!busy}
            onOk={submit} onCancel={() => !busy && closeDialog()} />
        )}
        {dialog === 'leave' && (
          <ConfirmSheet key="leave" kind="confirm" out={dialogOut} title="Save and Exit?"
            text="Your answers are saved. You can continue this survey anytime."
            ok="Save and Exit" cancel="Continue Survey"
            onOk={() => closeDialog(leave)} onCancel={() => closeDialog()} />
        )}
        {dialog === 'success' && (
          <ConfirmSheet key="success" kind="success" out={dialogOut} title="Survey Submitted!"
            text={navigator.onLine
              ? `The answers for ${household.name} are saved.`
              : `Saved on this device. It will be sent when you're back online.`}
            ok="Got it!" onOk={() => closeDialog(leave)} onCancel={() => closeDialog(leave)} />
        )}
      </section>
    </div>
  )
}

EnvironmentalAssessmentForm.withEnvironmentalRecord = withEnvironmentalRecord

export default EnvironmentalAssessmentForm
