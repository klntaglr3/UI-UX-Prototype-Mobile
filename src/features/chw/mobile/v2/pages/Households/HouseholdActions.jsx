import { useEffect, useRef, useState } from 'react'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { PenNewSquareIcon } from '@solar-icons/react/linear/pen-new-square'
import { HugeiconsIcon } from '@hugeicons/react'
import { CameraAdd01Icon, Refresh04Icon } from '@hugeicons/core-free-icons'
import errorArt from '@/features/chw/_shared/assets/error.svg'
import deactIcon from '@/features/chw/mobile/v2/assets/fabdeact.svg'
import sleepArt from '@/features/chw/mobile/v2/assets/sleep.svg'
import { ConfirmSheet, HouseholdToast, ImageSheet, PickList, StreetForm, REGIONS, GEO, LIVING, ORDER, LABEL, TITLE, SELECT, WAIT } from './HouseholdCreate'
import './HouseholdCreate.css'
import './HouseholdActions.css'

const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const Icon = (props) => <SolarIcon focusable={false} {...props} />
const XIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
)
const CheckMark = () => (
  <svg className="ap-checkmark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
)

const DEACTIVATION_REASONS = [
  'Household Local Relocation',
  'Household Overseas Relocation',
  'Demolition (Man-made or Natural)',
  'Eviction',
  'Other (specify)',
]

function DeactivationForm({ onClose, onDeactivate }) {
  const [reason, setReason] = useState('')
  const [specify, setSpecify] = useState('')
  const [inactiveSince, setInactiveSince] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState({})
  const [picker, setPicker] = useState(false)
  const [sheet, setSheet] = useState(null)
  const [sheetOut, setSheetOut] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timers = useRef([])
  const pending = useRef(null)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const later = (fn, ms) => {
    const timer = setTimeout(fn, wait(ms))
    timers.current.push(timer)
  }
  const closeForm = () => {
    if (leaving) return
    setLeaving(true)
    later(onClose, 340)
  }
  const cancelConfirmation = () => {
    if (sheetOut || submitting) return
    setSheetOut(true)
    later(() => {
      pending.current = null
      setSheet(null)
      setSheetOut(false)
    }, 220)
  }
  const confirmDeactivation = () => {
    if (!pending.current || sheetOut || submitting) return
    setSubmitting(true)
    later(() => {
      onDeactivate(pending.current)
      pending.current = null
      setSubmitting(false)
      setSheetOut(true)
      later(() => {
        setSheet('success')
        setSheetOut(false)
      }, 220)
    }, 750)
  }
  const finish = () => {
    if (sheetOut) return
    setSheetOut(true)
    later(() => {
      setSheet(null)
      setSheetOut(false)
      closeForm()
    }, 220)
  }

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && !picker && !sheet) closeForm()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [picker, sheet, leaving])

  const submit = (event) => {
    event.preventDefault()
    const next = {
      reason: reason ? '' : 'Select a reason for deactivation.',
      inactiveSince: inactiveSince ? '' : 'Select the date the household became inactive.',
      specify: reason === 'Other (specify)' && !specify.trim() ? 'Please specify a reason.' : '',
    }
    setErrors(next)
    if (next.reason) {
      document.getElementById('hd-deactivation-reason')?.focus()
      return
    }
    if (next.inactiveSince) {
      document.getElementById('hd-deactivation-date')?.focus()
      return
    }
    if (next.specify) {
      document.getElementById('hd-deactivation-specify')?.focus()
      return
    }

    pending.current = {
      reason,
      specify: reason === 'Other (specify)' ? specify.trim() : '',
      inactiveSince,
      notes: notes.trim(),
    }
    setSheet('confirm')
  }

  const reasonError = errors.reason
  const dateError = errors.inactiveSince
  const specifyError = errors.specify

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="hd-deactivation-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={closeForm}>
            <Icon name="back" size={18} className="pl-chev" />
          </button>
          <h1 id="hd-deactivation-title">Deactivate Household</h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={submit}>
          <div className="ap-scroll">
            <section className="ap-card hd-deactivation__card" aria-label="Deactivation details">
              <header className="ap-card__head">
                <div>
                  <h2>Deactivation details</h2>
                  <p>Provide the reason and date this household became inactive.</p>
                </div>
              </header>
              <div className="ap-fields">
                <div className="ap-field">
                  <label className="ap-label" htmlFor="hd-deactivation-reason">
                    Reason for deactivation <span className="ap-req" aria-hidden="true">*</span>
                  </label>
                  <button
                    type="button"
                    id="hd-deactivation-reason"
                    className={`ap-input ap-select${reason ? '' : ' is-placeholder'}${reasonError ? ' is-invalid' : ''}`}
                    aria-haspopup="dialog"
                    aria-invalid={reasonError ? 'true' : undefined}
                    aria-describedby={reasonError ? 'hd-deactivation-reason-error' : undefined}
                    onClick={() => setPicker(true)}
                  >
                    <span>{reason || 'Select a reason…'}</span>
                    <Icon name="down" size={16} />
                  </button>
                  {reasonError && <div id="hd-deactivation-reason-error" className="ap-msg" role="alert"><span className="ap-msg__err">{reasonError}</span></div>}
                </div>

                {reason === 'Other (specify)' && (
                  <div className="ap-field">
                    <label className="ap-label" htmlFor="hd-deactivation-specify">
                      Specify reason <span className="ap-req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="hd-deactivation-specify"
                      className={`ap-input${specifyError ? ' is-invalid' : ''}`}
                      value={specify}
                      maxLength={100}
                      aria-invalid={specifyError ? 'true' : undefined}
                      aria-describedby={specifyError ? 'hd-deactivation-specify-error' : undefined}
                      onChange={(event) => { setSpecify(event.target.value); setErrors((current) => ({ ...current, specify: '' })) }}
                    />
                    {specifyError && <div id="hd-deactivation-specify-error" className="ap-msg" role="alert"><span className="ap-msg__err">{specifyError}</span></div>}
                  </div>
                )}

                <div className="ap-field">
                  <label className="ap-label" htmlFor="hd-deactivation-date">
                    Inactive since <span className="ap-req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="hd-deactivation-date"
                    className={`ap-input${dateError ? ' is-invalid' : ''}`}
                    type="date"
                    value={inactiveSince}
                    aria-invalid={dateError ? 'true' : undefined}
                    aria-describedby={dateError ? 'hd-deactivation-date-error' : undefined}
                    onChange={(event) => { setInactiveSince(event.target.value); setErrors((current) => ({ ...current, inactiveSince: '' })) }}
                  />
                  {dateError && <div id="hd-deactivation-date-error" className="ap-msg" role="alert"><span className="ap-msg__err">{dateError}</span></div>}
                </div>

                <div className="ap-field">
                  <label className="ap-label" htmlFor="hd-deactivation-notes">
                    Notes / remarks <span className="ap-opt">Optional</span>
                  </label>
                  <textarea
                    id="hd-deactivation-notes"
                    className="ap-input hd-deactivation__notes"
                    value={notes}
                    maxLength={240}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                  <div className="hd-deactivation__count" aria-live="polite">{notes.length}/240</div>
                </div>
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="button" className="ap-btn ap-btn--ghost" onClick={closeForm}>Cancel</button>
            <button type="submit" className="ap-btn ap-btn--danger-solid">Deactivate Household</button>
          </footer>
        </form>

        {picker && <OptionSheet title="Reason for Deactivation" items={DEACTIVATION_REASONS} value={reason}
          onChoose={(value) => { setReason(value); setErrors((current) => ({ ...current, reason: '', specify: '' })); if (value !== 'Other (specify)') setSpecify('') }}
          onClose={() => setPicker(false)} />}
        {sheet && (
          <ConfirmSheet
            kind={sheet}
            art={sheet === 'confirm' ? errorArt : sleepArt}
            out={sheetOut}
            title={sheet === 'confirm' ? 'Deactivate Household' : 'Household Deactivated'}
            text={sheet === 'confirm'
              ? 'This household will be removed from community records and excluded from statistics. Continue?'
              : 'This household has been deactivated and is no longer included in statistical data.'}
            ok={sheet === 'confirm' ? 'Yes, Deactivate' : 'Understood'}
            okTone={sheet === 'confirm' ? 'danger-solid' : 'primary'}
            cancel={sheet === 'confirm' ? 'Cancel' : undefined}
            busy={sheet === 'confirm' && submitting}
            busyLabel="Deactivating…"
            closeOnScrim={sheet !== 'confirm' || !submitting}
            onOk={sheet === 'confirm' ? confirmDeactivation : finish}
            onCancel={sheet === 'confirm' ? cancelConfirmation : finish}
          />
        )}
      </section>
    </div>
  )
}

/* ==================== FAB SPEED DIAL ==================== */
export function HouseholdFab({ active, tab, onEdit, onToggleStatus }) {
  const [open, setOpen] = useState(false)
  const [deactivating, setDeactivating] = useState(false)
  const [restoreSheet, setRestoreSheet] = useState(null)
  const [restoreOut, setRestoreOut] = useState(false)
  const [restoreBusy, setRestoreBusy] = useState(false)
  const main = useRef(null)
  const restoreTimers = useRef([])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      main.current?.focus({ preventScroll: true })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => () => restoreTimers.current.forEach(clearTimeout), [])
  const laterRestore = (fn, ms) => {
    const timer = setTimeout(fn, wait(ms))
    restoreTimers.current.push(timer)
  }
  const closeRestore = () => {
    if (restoreBusy || restoreOut) return
    setRestoreOut(true)
    laterRestore(() => {
      setRestoreSheet(null)
      setRestoreOut(false)
    }, 220)
  }
  const confirmRestore = () => {
    if (restoreBusy || restoreOut) return
    setRestoreBusy(true)
    laterRestore(() => {
      onToggleStatus()
      setRestoreBusy(false)
      setRestoreOut(true)
      laterRestore(() => {
        setRestoreSheet('success')
        setRestoreOut(false)
      }, 220)
    }, 750)
  }
  const finishRestore = () => {
    if (restoreBusy || restoreOut) return
    setRestoreOut(true)
    laterRestore(() => {
      setRestoreSheet(null)
      setRestoreOut(false)
    }, 220)
  }

  const run = (action) => () => { setOpen(false); action() }
  const actions = active
    ? [
        { key: 'status', i: 1, tone: 'danger', label: 'Deactivate Household', icon: <img src={deactIcon} alt="" />, onClick: run(() => setDeactivating(true)) },
        { key: 'edit', i: 0, tone: 'primary', label: 'Edit Household', icon: <PenNewSquareIcon size={22} aria-hidden="true" />, onClick: run(onEdit) },
      ]
    : []

  return (
    <>
      {active && tab === 'Details' ? (
        <div className={`hd-dial${open ? ' is-open' : ''}`}>
          <div className="hd-dial__scrim" aria-hidden="true" onClick={() => setOpen(false)} />
          <ul className="hd-dial__list" id="hd-dial-list">
            {actions.map((a) => (
              <li key={a.key} style={{ '--i': a.i }}>
                <button type="button" className={`hd-dial__item hd-dial__item--${a.tone}`} tabIndex={open ? 0 : -1} onClick={a.onClick}>
                  <span className="hd-dial__label">{a.label}</span>
                  <span className="hd-dial__icon" aria-hidden="true">{a.icon}</span>
                </button>
              </li>
            ))}
          </ul>
          <button ref={main} type="button" className={`pl-fab hd-fab${open ? ' is-open' : ''}`}
            aria-label={open ? 'Close actions' : 'Household actions'} aria-expanded={open} aria-controls="hd-dial-list"
            onClick={() => setOpen((v) => !v)}>
            <span className="hd-fab__icon hd-fab__icon--pen"><PenNewSquareIcon size={26} aria-hidden="true" /></span>
            <span className="hd-fab__icon hd-fab__icon--x"><XIcon size={24} /></span>
          </button>
        </div>
      ) : !active ? (
        <button type="button" className="pl-fab hd-fab hd-fab--restore" aria-label="Restore household" onClick={() => setRestoreSheet('confirm')}>
          <HugeiconsIcon icon={Refresh04Icon} size={26} aria-hidden="true" />
        </button>
      ) : null}
      {deactivating && <DeactivationForm onClose={() => setDeactivating(false)} onDeactivate={onToggleStatus} />}
      {restoreSheet && (
        <ConfirmSheet
          key={restoreSheet}
          kind={restoreSheet}
          out={restoreOut}
          title={restoreSheet === 'confirm' ? 'Restore Household?' : 'Household Restored!'}
          text={restoreSheet === 'confirm'
            ? 'Are you sure you want to restore this household? This will make the household active again.'
            : 'The household is now active again. What would you like to do next?'}
          ok={restoreSheet === 'confirm' ? 'Yes, Restore' : 'Got It!'}
          cancel={restoreSheet === 'confirm' ? 'Cancel' : undefined}
          busy={restoreSheet === 'confirm' && restoreBusy}
          busyLabel="Restoring…"
          closeOnScrim={restoreSheet !== 'confirm' || !restoreBusy}
          onOk={restoreSheet === 'confirm' ? confirmRestore : finishRestore}
          onCancel={restoreSheet === 'confirm' ? closeRestore : finishRestore}
        />
      )}
    </>
  )
}

/* ==================== EDIT PAGE ==================== */
const YEAR_OPTIONS = ['Less than a year', '1 year', ...Array.from({ length: 74 }, (_, i) => `${i + 2} years`)]
const EDIT_NAME_MAX = 32
const short = (r) => r.split(' (')[0]
const householdBaseName = (name) => String(name || '').trim().replace(/\s+households?$/i, '').trim()
const LEVELS = ORDER.slice(0, 4) // region, province, city, barangay

export function OptionSheet({ title, items, value, onChoose, onClose }) {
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
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet hc-pick hc-pick--opts${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="he-pick-t">
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-pick__head">
            <div className="hc-pick__title"><h2 id="he-pick-t">{title}</h2></div>
            <button type="button" className="pl-round" aria-label="Close" onClick={() => close()}><XIcon /></button>
          </div>
        </div>
        <div className="ap-pick hc-pick__list">
          {items.map((o) => (
            <button key={o} type="button" className="ap-pick__row" aria-current={o === value ? 'true' : undefined}
              onClick={() => close(() => onChoose(o))}>
              <span>{o}</span>
              {o === value && <CheckMark />}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* Parehong location sheet ng Create Household */
function LocationSheet({ level, draft, options, onLevel, onChoose, onStreet, onClose }) {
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
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const index = ORDER.indexOf(level)
  const trail = [short(draft.region || ''), draft.province, draft.city, draft.barangay].slice(0, index).filter(Boolean).join(' · ')
  const current = level === 'region' ? REGIONS.find((r) => short(r) === short(draft.region || '')) : draft[level]

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet hc-pick${level === 'street' ? ' hc-pick--form' : ''}${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="he-loc-t">
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-pick__head">
            <button type="button" className="pl-round" aria-label="Back" onClick={() => (index > 0 ? onLevel(ORDER[index - 1]) : close())}>
              <Icon name="back" size={18} className="pl-chev" />
            </button>
            <div className="hc-pick__title">
              <h2 id="he-loc-t">{TITLE[level]}</h2>
              {trail && <p>{trail}</p>}
            </div>
            <button type="button" className="pl-round" aria-label="Close" onClick={() => close()}><XIcon /></button>
          </div>
        </div>
        {level === 'street'
          ? <StreetForm key="street" value={{ street: draft.street || '', house: '', building: '' }} onSave={(s) => close(() => onStreet(s))} />
          : <PickList key={level} level={level} items={options[level]} value={current} onChoose={(v) => close(() => onChoose(level, v))} />}
      </div>
    </div>
  )
}

function Select({ id, label, value, disabled, onClick }) {
  return (
    <div className="ap-field">
      <label className="ap-label" htmlFor={id}>{label}</label>
      <button type="button" id={id} disabled={disabled} aria-haspopup="dialog"
        className={`ap-input ap-select${value ? '' : ' is-placeholder'}`} onClick={onClick}>
        <span>{value || 'Select…'}</span>
        <Icon name="down" size={16} />
      </button>
    </div>
  )
}

export function HouseholdEdit({ household, fallbackPhoto, onSave, onClose }) {
  const [initial] = useState(() => ({
    ...household,
    name: householdBaseName(household.name),
    living: household.living.map((row) => [...row]),
  }))
  const [draft, setDraft] = useState(initial)
  const [pick, setPick] = useState(null) // { title, items, value, choose }
  const [loc, setLoc] = useState(null) // null | 'region' | 'province' | 'city' | 'barangay' | 'street'
  const [photoSheet, setPhotoSheet] = useState(false)
  const [photoOut, setPhotoOut] = useState(false)
  const [discard, setDiscard] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState({})
  const [saveSheet, setSaveSheet] = useState(null)
  const [saveSheetOut, setSaveSheetOut] = useState(false)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  const timers = useRef([])
  const pendingSave = useRef(null)
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)

  useEffect(() => () => {
    timers.current.forEach(clearTimeout)
    clearTimeout(toastTimer.current)
  }, [])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  const say = (message) => {
    clearTimeout(toastTimer.current)
    setToast({ message, id: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), 3500)
  }
  const leave = (after) => {
    if (leaving) return
    setLeaving(true)
    later(() => { onClose(); after?.() }, 340)
  }
  const back = () => (dirty ? setDiscard(true) : leave())

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !pick && !loc && !photoSheet && !discard && !saveSheet && back()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const set = (key, value) => { setDraft((d) => ({ ...d, [key]: value })); setError((e) => ({ ...e, [key]: '', photo: '' })) }
  const setLiving = (index, value) =>
    setDraft((d) => ({ ...d, living: d.living.map((row, i) => (i === index ? [row[0], value] : row)) }))

  const regionKey = REGIONS.find((r) => short(r) === short(draft.region || ''))
  const options = {
    region: REGIONS,
    province: Object.keys(GEO[regionKey] || {}),
    city: Object.keys(GEO[regionKey]?.[draft.province] || {}),
    barangay: GEO[regionKey]?.[draft.province]?.[draft.city] || [],
  }
  const chooseLocation = (key, picked) => {
    const value = key === 'region' ? short(picked) : picked
    if (draft[key] === value) return
    const below = LEVELS.slice(LEVELS.indexOf(key) + 1)
    setDraft((d) => ({ ...d, [key]: value, ...Object.fromEntries([...below, 'street', 'zip'].map((k) => [k, ''])) }))
    setError((e) => ({ ...e, address: '', zip: '' }))
  }
  const saveStreet = ({ street, house, building }) =>
    set('street', [house, street].filter(Boolean).join(' ') + (building ? `, ${building}` : ''))
  // Laging kasama ang kasalukuyang value para hindi ito mawala
  const withCurrent = (items, value) => (value && !items.includes(value) ? [value, ...items] : items)

  const closePhoto = (after) => {
    setPhotoOut(true)
    later(() => { setPhotoSheet(false); setPhotoOut(false); after?.() }, 220)
  }
  const closeSaveSheet = (after) => {
    if (saveSheetOut) return
    setSaveSheetOut(true)
    later(() => {
      if (saveSheet === 'confirm') pendingSave.current = null
      setSaveSheet(null)
      setSaveSheetOut(false)
      after?.()
    }, 220)
  }
  const confirmSave = () => {
    const updated = pendingSave.current
    if (!updated || saveSheetOut) return
    setSaveSheetOut(true)
    later(() => {
      pendingSave.current = null
      onSave(updated)
      setSaveSheet('success')
      setSaveSheetOut(false)
    }, 220)
  }
  const finishSave = () => closeSaveSheet(() => leave())
  const pickImage = (file) => closePhoto(() => {
    if (!file.type.startsWith('image/')) return setError((e) => ({ ...e, photo: 'Please choose an image file.' }))
    if (file.size > 5 * 1024 * 1024) return setError((e) => ({ ...e, photo: 'Image must be 5 MB or smaller.' }))
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setError((e) => ({ ...e, photo: 'Unable to read this image.' }))
        return
      }
      set('photo', reader.result)
      say('Photo added successfully')
    }
    reader.onerror = () => setError((e) => ({ ...e, photo: 'Unable to read this image.' }))
    reader.readAsDataURL(file)
  })

  const submit = (e) => {
    e.preventDefault()
    if (leaving) return
    const name = draft.name.trim()
    const zip = (draft.zip || '').trim()
    const next = {
      name: name ? '' : 'Household name is required.',
      zip: zip && !/^\d{4}$/.test(zip) ? 'Zip code must be 4 digits.' : '',
    }
    setError(next)
    if (next.name) return document.getElementById('he-name')?.focus()
    if (next.zip) return document.getElementById('he-zip')?.focus()
    if (LEVELS.some((key) => !draft[key])) return setError({ address: 'Complete the region, province, city, and barangay.' })
    pendingSave.current = { ...draft, name: `${householdBaseName(name)} Household`, zip }
    setSaveSheet('confirm')
  }

  const input = (key, label, props) => (
    <div className="ap-field">
      <label className="ap-label" htmlFor={`he-${key}`}>
        {label}
        {key === 'name' && <span className="ap-req" aria-hidden="true">*</span>}
        {key === 'zip' && <span className="ap-opt">Optional</span>}
      </label>
      <input id={`he-${key}`} className={`ap-input${error[key] ? ' is-invalid' : ''}`} autoComplete="off"
        aria-invalid={error[key] ? 'true' : undefined} value={draft[key] || ''}
        onChange={(e) => set(key, key === 'name' ? householdBaseName(e.target.value) : e.target.value)} {...props} />
      {key === 'name'
        ? <div className="ap-msg" aria-live="polite">
            {error.name
              ? <span className="ap-msg__err">{error.name}</span>
              : <span className="ap-msg__hint hc-preview">
                  <span>“{draft.name.trim() && <b>{draft.name.trim()}</b>}” Household</span>
                  {draft.name.trim() && <em>{draft.name.length}/{EDIT_NAME_MAX}</em>}
                </span>}
          </div>
        : error[key] && <div className="ap-msg" role="alert"><span className="ap-msg__err">{error[key]}</span></div>}
    </div>
  )

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="he-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={back}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="he-title">Edit Household</h1>
          <span className="pl-topbar__spacer" />
        </header>

        <form className="ap-form" noValidate onSubmit={submit}>
          <div className="ap-scroll">
            <div className="hc-photo">
              <div className="hc-avatar">
                <img src={draft.photo || fallbackPhoto} alt="Household photo" />
                <button type="button" className="hc-cam" aria-label="Change household image" onClick={() => setPhotoSheet(true)}>
                  <HugeiconsIcon icon={CameraAdd01Icon} size={20} aria-hidden="true" />
                </button>
              </div>
              {error.photo && <p role="alert">{error.photo}</p>}
            </div>

            <section className="ap-card" style={{ '--i': 0 }} aria-label="Household">
              <div className="ap-fields">{input('name', 'Household name', { maxLength: EDIT_NAME_MAX, placeholder: 'Max. 32 Characters' })}</div>
            </section>

            <section className="ap-card" style={{ '--i': 1 }} aria-label="Address">
              <header className="ap-card__head"><h2>Address</h2></header>
              <div className="ap-fields">
                {ORDER.map((key) => {
                  const locked = key !== 'region' && key !== 'street' && !draft[ORDER[ORDER.indexOf(key) - 1]]
                  return (
                    <div className="ap-field" key={key}>
                      <label className="ap-label" htmlFor={`he-${key}`}>
                        {LABEL[key]}
                        {key === 'street' ? <span className="ap-opt">Optional</span> : <span className="ap-req" aria-hidden="true">*</span>}
                      </label>
                      <button type="button" id={`he-${key}`} disabled={locked} aria-haspopup="dialog"
                        className={`ap-input ap-select${draft[key] ? '' : ' is-placeholder'}`} onClick={() => setLoc(key)}>
                        <span>{draft[key] || (locked ? WAIT[key] : SELECT[key])}</span>
                        <Icon name="right" size={16} />
                      </button>
                    </div>
                  )
                })}
                {error.address && <div className="ap-msg" role="alert"><span className="ap-msg__err">{error.address}</span></div>}
                {input('zip', 'Zip code', { maxLength: 4, inputMode: 'numeric', placeholder: 'e.g. 1550' })}
              </div>
            </section>

            <section className="ap-card" style={{ '--i': 2 }} aria-label="Living conditions">
              <header className="ap-card__head"><h2>Living Conditions</h2></header>
              <div className="ap-fields">
                {draft.living.map(([label, value], i) => {
                  const items = LIVING[i]?.key === 'years' ? YEAR_OPTIONS : LIVING[i]?.items || []
                  return (
                    <Select key={label} id={`he-living-${i}`} label={label} value={value}
                      onClick={() => setPick({ title: label, items: withCurrent(items, value), value, choose: (v) => setLiving(i, v) })} />
                  )
                })}
              </div>
            </section>
          </div>

          <footer className="ap-actions">
            <button type="button" className="ap-btn ap-btn--ghost" onClick={back}>Cancel</button>
            <button type="submit" className="ap-btn ap-btn--primary" disabled={!dirty}>Save changes</button>
          </footer>
        </form>

        {loc && <LocationSheet level={loc} draft={draft} options={options} onLevel={setLoc} onChoose={chooseLocation} onStreet={saveStreet} onClose={() => setLoc(null)} />}
        {pick && <OptionSheet {...pick} onChoose={pick.choose} onClose={() => setPick(null)} />}
        {photoSheet && <ImageSheet out={photoOut} onPick={pickImage} onClose={() => closePhoto()} />}
        {toast && (
          <HouseholdToast key={toast.id} message={toast.message}
            onDismiss={() => { clearTimeout(toastTimer.current); setToast(null) }} />
        )}
        {discard && (
          <Confirm title="Leave Without Saving?" text="Your changes will be lost if you leave this page."
            ok="Yes, Leave" okTone="danger-solid" cancel="No, Stay"
            onOk={() => leave()} onClose={() => setDiscard(false)} />
        )}
        {saveSheet && (
          <ConfirmSheet
            kind={saveSheet}
            out={saveSheetOut}
            title={saveSheet === 'confirm' ? 'Save household changes?' : 'Household updated'}
            text={saveSheet === 'confirm'
              ? 'Are you sure you want to save these changes?'
              : 'Your household details have been saved successfully.'}
            ok={saveSheet === 'confirm' ? 'Yes, Save' : 'Done'}
            cancel={saveSheet === 'confirm' ? 'Keep Editing' : undefined}
            onOk={saveSheet === 'confirm' ? confirmSave : finishSave}
            onCancel={saveSheet === 'confirm' ? () => closeSaveSheet() : finishSave}
          />
        )}
      </section>
    </div>
  )
}