import { useEffect, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import { versionPath } from '@/registry'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { HugeiconsIcon } from '@hugeicons/react'
import { CameraAdd01Icon } from '@hugeicons/core-free-icons'
import confirmArt from '@/features/chw/_shared/assets/confirm.svg'
import errorArt from '@/features/chw/_shared/assets/error.svg'
import successArt from '@/features/chw/_shared/assets/success.svg'
import { MembersStep, MemberSheets, MemberSummary, HeadSheet, ROLE, TYPE_TAG } from './HouseholdMembers'
import '../CHW/PatientList.css'
import '../CHW/AddPatient.css'
import './HouseholdCreate.css'
import { CURRENT_STAFF } from './MemberDetails'
const Icon = (props) => <SolarIcon focusable={false} {...props} />
const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
)
const HomeGlyph = () => (
  <svg viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
    <path d="M298.2 72.6C310.5 61.2 329.5 61.2 341.7 72.6L432 156.3L432 144C432 126.3 446.3 112 464 112L496 112C513.7 112 528 126.3 528 144L528 245.5L565.8 280.6C575.4 289.6 578.6 303.5 573.8 315.7C569 327.9 557.2 336 544 336L528 336L528 512C528 547.3 499.3 576 464 576L176 576C140.7 576 112 547.3 112 512L112 336L96 336C82.8 336 71 327.9 66.2 315.7C61.4 303.5 64.6 289.5 74.2 280.6L298.2 72.6zM304 384C277.5 384 256 405.5 256 432L256 528L384 528L384 432C384 405.5 362.5 384 336 384L304 384z" />
  </svg>
)
const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
)
const ART = { confirm: confirmArt, discard: errorArt, success: successArt }

function CheckMark({ small }) {
  return (
    <svg className={`ap-checkmark${small ? ' ap-checkmark--sm' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

export function ConfirmSheet({ kind, title, text, ok, okTone = 'primary', cancel, busy, busyLabel = 'Saving…', out, okRef, onOk, onCancel, onDismiss = onCancel, closeOnScrim = true, art }) {
  const drag = useSheetDrag(onDismiss)
  const image = art || ART[kind]
  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={closeOnScrim ? onDismiss : undefined} />
      <div className={`ap-sheet ap-sheet--dialog${drag.cls}`} style={drag.sheetStyle} role="alertdialog" aria-modal="true" aria-labelledby="ap-dlg-t" aria-describedby="ap-dlg-d">
        <span className="ap-sheet__grab" aria-hidden="true" {...(!busy ? drag.handlers : {})} />
        {image && <img className="ap-dlg__art" src={image} alt="" />}
        <h2 id="ap-dlg-t">{title}</h2>
        <p id="ap-dlg-d">{text}</p>
        <button ref={okRef} type="button" className={`ap-btn ap-btn--${okTone}`} disabled={busy} aria-busy={busy} onClick={onOk}>
          {busy ? <><i className="ap-spin" />{busyLabel}</> : ok}
        </button>
        {cancel && <button type="button" className="ap-btn ap-btn--ghost" disabled={busy} onClick={onCancel}>{cancel}</button>}
      </div>
    </div>
  )
}

export function HouseholdToast({ message, lifted, onDismiss }) {
  return (
    <div className={`hc-toast${lifted ? ' hc-toast--lift' : ''}`} role="status">
      <span className="hc-toast__icon"><Icon name="check" size={26} /></span>
      <span className="hc-toast__text">{message}</span>
      <button type="button" className="hc-toast__close" aria-label="Dismiss" onClick={onDismiss}><XIcon /></button>
      <span className="hc-toast__bar" />
    </div>
  )
}

const emptyArt = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]

const STEPS = ['Household', 'Address', 'Living Conditions', 'Add Members', 'Review'] // name of step 5 is a placeholder
const NAME_MAX = 32
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ==================== LOCATION DATA (mock: replace with the real PSGC list) ==================== */
export const REGIONS = [
  'NCR (National Capital Region)', 'CAR', 'Region I (Ilocos Region)', 'Region II (Cagayan Valley)',
  'Region III (Central Luzon)', 'Region IV-A (CALABARZON)', 'Region IV-B (MIMAROPA)', 'Region V (Bicol Region)',
  'Region VI (Western Visayas)', 'Region VII (Central Visayas)', 'Region VIII (Eastern Visayas)',
  'Region IX (Zamboanga Peninsula)', 'Region X (Northern Mindanao)', 'Region XI (Davao Region)',
  'Region XII (SOCCSKSARGEN)', 'Region XIII (Caraga)', 'BARMM',
]
export const GEO = {
  'NCR (National Capital Region)': {
    'Metro Manila': {
      'Taguig City': ['Fort Bonifacio', 'Ususan', 'Western Bicutan'],
      'Makati City': ['Poblacion', 'Bel-Air', 'San Lorenzo'],
      'Mandaluyong City': ['Addition Hills', 'Plainview', 'Barangka Drive'],
      'Caloocan City': ['Bagong Silang', 'Barrio San Jose'],
    },
  },
  CAR: {
    Abra: { Bangued: ['Agtangao', 'Angad', 'Bangbangar', 'Cabuloan'], Boliney: ['Amti', 'Bao-yan'], Bucay: ['Abang', 'Bangbangcag'], Bocloc: ['Amtuagan', 'Bila'] },
    Apayao: { Kabugao: ['Poblacion', 'Dagara'] },
    Benguet: { 'La Trinidad': ['Alno', 'Betag'] },
    Ifugao: { Lagawe: ['Abinuan'] },
    Kalinga: { Tabuk: ['Bulanao'] },
  },
  'Region III (Central Luzon)': {
    Bulacan: { Malolos: ['Santisima', 'Mabolo', 'Sumapang Matanda'], 'San Jose del Monte': ['Tungkong Mangga'] },
    Pampanga: { 'San Fernando': ['Dolores', 'Santo Rosario'], Angeles: ['Balibago', 'Pulung Maragul'] },
  },
}

export const ORDER = ['region', 'province', 'city', 'barangay', 'street']
export const LABEL = { region: 'Region', province: 'Province / State', city: 'City / Municipality', barangay: 'Barangay', street: 'Street' }
export const TITLE = { region: 'Select Region', province: 'Select Province', city: 'Select City', barangay: 'Select Barangay', street: 'Input Street' }
const SEARCH = { region: 'Search region…', province: 'Search province / state…', city: 'Search city / municipality…', barangay: 'Search barangay…' }
export const SELECT = { region: 'Select Region…', province: 'Select Province…', city: 'Select City…', barangay: 'Select Barangay…', street: 'Enter street…' }
export const WAIT = { province: 'Select a region first…', city: 'Select a province first…', barangay: 'Select a city/municipality first…', street: 'Select a barangay first…' }
const EMPTY = {
  region: ['No regions available', 'Region data could not be loaded.'],
  province: ['No provinces available', 'Province data for this region is not in the prototype yet.'],
  city: ['No cities available', 'City data for this province is not in the prototype yet.'],
  barangay: ['No barangays available', 'Barangay data for this city is not in the prototype yet.'],
}

/* ==================== LIVING CONDITIONS (mock lists: replace with the real ones) ==================== */
const THIS_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: THIS_YEAR - 1950 + 1 }, (_, i) => String(THIS_YEAR - i))
export const LIVING = [
  { key: 'years', label: 'Years in community', title: 'Select a Year', ph: 'Select Year…', items: YEARS },
  { key: 'ownership', label: 'Housing ownership', title: 'Housing Ownership', ph: 'Select housing ownership…',
    items: ['Owned', 'Rented', 'Rent-free with owner’s consent', 'Rent-free without owner’s consent', 'Caretaker', 'Other'] },
  { key: 'housing', label: 'Housing type', title: 'Housing Type', ph: 'Select housing type…',
    items: ['Single detached', 'Duplex', 'Multi-unit residential', 'Commercial / industrial building', 'Institutional living quarters', 'Other'] },
  { key: 'material', label: 'Main construction material', title: 'Construction Material', ph: 'Select construction material…',
    items: ['Concrete / cement', 'Wood', 'Galvanized iron / aluminum', 'Bamboo / nipa / cogon', 'Makeshift / salvaged', 'Mixed materials'] },
  { key: 'water', label: 'Water source', title: 'Water Source', ph: 'Select water source…',
    items: ['Piped / municipal', 'Deep well', 'Shallow well', 'Protected spring', 'Bottled / refilling station', 'Rainwater', 'Other'] },
  { key: 'electricity', label: 'Electricity source', title: 'Electricity Source', ph: 'Select electricity source…',
    items: ['Grid-connected', 'Solar', 'Generator', 'Shared connection', 'None'] },
  { key: 'internet', label: 'Internet provider', title: 'Internet Provider', ph: 'Select internet provider…',
    items: ['PLDT', 'Globe', 'Converge', 'Sky', 'DITO', 'Smart', 'None'] },
  { key: 'signal', label: 'Cellular service quality', title: 'Service Quality', ph: 'Select service quality…',
    items: ['Excellent', 'Good', 'Fair', 'Poor', 'No signal'] },
]
const LIVING_BY = Object.fromEntries(LIVING.map((l) => [l.key, l]))

const shortRegion = (r) => r.split(' (')[0]
const azGroups = (list) => {
  const map = new Map()
  ;[...list].sort((a, b) => a.localeCompare(b)).forEach((o) => {
    const k = o[0].toUpperCase()
    map.set(k, [...(map.get(k) || []), o])
  })
  return [...map].map(([letter, items]) => ({ letter, items }))
}

/* ==================== SMALL PIECES ==================== */
const UploadIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M4 14v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" /></svg>
)
function Stepper({ step }) {
  return (
    <div className="hc-stepper" role="group" aria-label={`Step ${step} of ${STEPS.length}`}>
      <p className="hc-step__title"><b>Step {step} of {STEPS.length}:</b> {STEPS[step - 1]}</p>
      <div className="hc-step__bars" aria-hidden="true">
        {STEPS.map((s, i) => <i key={s} className={i < step - 1 ? 'is-done' : i === step - 1 ? 'is-now' : ''} />)}
      </div>
    </div>
  )
}
export function ImageSheet({ out, onPick, onClose }) {
  const file = useRef(null)
  const cam = useRef(null)
  const drag = useSheetDrag(onClose)
  const change = (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onPick(f) }
  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={onClose} />
      <div className={`ap-sheet hc-sheet${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="hc-img-t">
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-sheet__head">
            <h2 id="hc-img-t">Add Household Image</h2>
            <button type="button" className="pl-round" aria-label="Close" onClick={onClose}><XIcon /></button>
          </div>
        </div>
        <button type="button" className="hc-opt" onClick={() => file.current?.click()}>
          <span className="hc-opt__icon"><UploadIcon /></span>
          <span className="hc-opt__txt"><strong>Upload Photo</strong><small>Choose a picture from your phone.</small></span>
        </button>
        <button type="button" className="hc-opt" onClick={() => cam.current?.click()}>
          <span className="hc-opt__icon"><HugeiconsIcon icon={CameraAdd01Icon} size={26} aria-hidden="true" /></span>
          <span className="hc-opt__txt"><strong>Take Photo</strong><small>Use your camera to take a picture.</small></span>
        </button>
        <input ref={file} type="file" accept="image/*" hidden onChange={change} />
        <input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={change} />
      </div>
    </div>
  )
}   

/* Search + list (Region, Province, City, Barangay) */
export function PickList({ level, items, value, onChoose }) {
  const [q, setQ] = useState('')
  const text = q.trim().toLowerCase()
  const shown = items.filter((o) => o.toLowerCase().includes(text))
  const groups = level === 'region' ? [{ letter: null, items: shown }] : azGroups(shown)

  return (
    <>
      <label className="pl-search hc-pick__search">
        <MagnifierIcon size={20} aria-hidden="true" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={SEARCH[level]} aria-label={SEARCH[level].replace('…', '')} />
      </label>

      <div className="ap-pick hc-pick__list">
        {shown.length ? groups.map((g) => (
          <div className="hc-group" key={g.letter || 'all'} role="group" aria-label={g.letter || undefined}>
            {g.letter && <h3 className="hc-letter">{g.letter}</h3>}
            {g.items.map((o) => {
              const on = value === o
              return (
                <button key={o} type="button" className="ap-pick__row" aria-current={on ? 'true' : undefined} onClick={() => onChoose(o)}>
                  <span>{o}</span>
                  {on && <CheckMark />}
                </button>
              )
            })}
          </div>
        )) : (
          <div className="ps-empty hc-pick__empty" role="status" aria-live="polite">
            {emptyArt && <img src={emptyArt} alt="" />}
            {items.length ? (
              <><strong>No results for “{q.trim()}”</strong><p>Check the spelling or try a different name.</p></>
            ) : (
              <><strong>{EMPTY[level][0]}</strong><p>{EMPTY[level][1]}</p></>
            )}
          </div>
        )}
      </div>
    </>
  )
}

/* Plain option list (Step 3 sheets) */
function OptionList({ items, value, onChoose }) {
  return (
    <div className="ap-pick hc-pick__list">
      {items.map((o) => {
        const on = value === o
        return (
          <button key={o} type="button" className="ap-pick__row" aria-current={on ? 'true' : undefined} onClick={() => onChoose(o)}>
            <span>{o}</span>
            {on && <CheckMark />}
          </button>
        )
      })}
    </div>
  )
}

/* Street input sheet */
export function StreetForm({ value, onSave }) {
  const [v, setV] = useState({ street: value.street, house: value.house, building: value.building })
  const ok = Boolean(v.street.trim())
  const bind = (k) => ({ value: v[k], onChange: (e) => setV((s) => ({ ...s, [k]: e.target.value })) })
  const submit = (e) => {
    e.preventDefault()
    if (ok) onSave({ street: v.street.trim(), house: v.house.trim(), building: v.building.trim() })
  }
  return (
    <form className="hc-street" noValidate onSubmit={submit}>
      <div className="ap-fields">
        <div className="ap-field">
          <label className="ap-label" htmlFor="hc-street">Street name<span className="ap-req" aria-hidden="true">*</span></label>
          <input id="hc-street" className="ap-input" placeholder="e.g. Rizal Street" maxLength={60} autoComplete="off" required {...bind('street')} />
        </div>
        <div className="ap-field">
          <label className="ap-label" htmlFor="hc-house">House or lot no.<span className="ap-opt">Optional</span></label>
          <input id="hc-house" className="ap-input" placeholder="e.g. 24-B" maxLength={20} autoComplete="off" {...bind('house')} />
        </div>
        <div className="ap-field">
          <label className="ap-label" htmlFor="hc-building">Building name<span className="ap-opt">Optional</span></label>
          <input id="hc-building" className="ap-input" placeholder="e.g. Sunrise Apts" maxLength={40} autoComplete="off" {...bind('building')} />
        </div>
      </div>
      <button type="submit" className="ap-btn ap-btn--primary" disabled={!ok}>Use this Street</button>
    </form>
  )
}

/* ==================== REVIEW (step 5) ==================== */
const SUBMIT_DLG = {
  confirm: { title: 'Create Household?', text: 'Are you sure you want to add this household? It will appear in My Households.', ok: 'Yes, Create Household', cancel: 'Cancel' },
  success: { title: 'Household Created!', text: 'The household and its members are saved. You can view it now or add another one.', ok: 'View Household', cancel: 'Add Another Household' },
}

const DETAIL_ASSIST_TAG = {
  PWD: { label: 'PWD', color: 'sky' },
  'Senior Citizen': { label: 'Senior', color: 'slate' },
  Pregnant: { label: 'Pregnant', color: 'purple' },
}

/* Shape that Household Details' Members tab expects */
export const toDetailsMember = ({ patient: p, assist = [], type }) => {
  const assistTags = assist.filter((a) => a !== 'None').map((a) => DETAIL_ASSIST_TAG[a]).filter(Boolean)
  const used = new Set(assistTags.map((t) => t.label))
  const rest = [...assistTags, ...(p.tags || []).filter((t) => !used.has(t.label))]
  const [first] = rest

  return {
    id: p.mrn, name: p.name, sex: p.sex, age: p.age, mrn: p.mrn, photo: p.photo, status: 'Active',
    more: rest.length + (p.more || 0) - (first ? 1 : 0),
    tags: [{ label: TYPE_TAG[type]?.label || 'Other', color: TYPE_TAG[type]?.color || 'gray' }, ...(first ? [first] : [])],
  }
}

function ReviewSection({ title, step, count, i, onEdit, children }) {
  return (
    <section className="rv-block" style={{ '--i': i }} aria-label={title}>
      <div className="rv-head">
        <h2>{title}{count !== undefined && <span className="rv-count">{count}</span>}</h2>
        <button type="button" className="rv-edit" aria-label={`Edit ${title}`} onClick={() => onEdit(step)}>
          <Icon name="edit" size={14} />Edit
        </button>
      </div>
      {children}
    </section>
  )
}

const ReviewGrid = ({ items }) => (
  <dl className="rv-grid">
    {items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || '—'}</dd></div>)}
  </dl>
)

function ReviewStep({ name, photo, address, living, members, onEdit }) {
  return (
    <div className="rv">
      <ReviewSection title="Household" step={1} i={0} onEdit={onEdit}>
        <div className="rv-box rv-household">
          <span className="rv-avatar">{photo ? <img src={photo} alt="" /> : <HomeGlyph />}</span>
          <div><strong>{name} Household</strong><small>ID is assigned after saving</small></div>
        </div>
      </ReviewSection>
      <ReviewSection title="Address" step={2} i={1} onEdit={onEdit}>
        <div className="rv-box"><ReviewGrid items={address} /></div>
      </ReviewSection>
      <ReviewSection title="Living Conditions" step={3} i={2} onEdit={onEdit}>
        <div className="rv-box"><ReviewGrid items={living} /></div>
      </ReviewSection>
      <ReviewSection title="Members" step={4} count={members.length} i={3} onEdit={onEdit}>
        <MemberSummary members={members} />
      </ReviewSection>
    </div>
  )
}

/* ==================== SCREEN ==================== */
export default function HouseholdCreate() {
  const navigate = useNavigate()
  const timers = useRef([])
  const toastTimer = useRef(null)
  const scroller = useRef(null)
  const trigger = useRef(null)
  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [touched, setTouched] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [sheet, setSheet] = useState(false)
  const [sheetOut, setSheetOut] = useState(false)
  const [addr, setAddr] = useState({ region: '', province: '', city: '', barangay: '', street: '', house: '', building: '', zip: '' })
  const [zipTouched, setZipTouched] = useState(false)
  const [living, setLiving] = useState(() => Object.fromEntries(LIVING.map((l) => [l.key, ''])))
  const [loc, setLoc] = useState(null) // null | 'region' | 'province' | 'city' | 'barangay' | 'street'
  const [locOut, setLocOut] = useState(false)
  const [toast, setToast] = useState(null)
  const [leaving, setLeaving] = useState(false)
  const [dlg, setDlg] = useState(false)
  const [dlgOut, setDlgOut] = useState(false)
  const [members, setMembers] = useState([]) // [{ patient, role: 'head' | 'member', assist: [] }]
  const [flow, setFlow] = useState(null) // null | { role, patient, last, swap }
  const [flowOut, setFlowOut] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [rmOut, setRmOut] = useState(false)
  const [blocked, setBlocked] = useState(null) // head that cannot be removed yet
  const [blockedOut, setBlockedOut] = useState(false)
  const ctx = useOutletContext()
  const savedPhoto = useRef(null)
  const [fromReview, setFromReview] = useState(false)
  const [submitDlg, setSubmitDlg] = useState(null) // null | 'confirm' | 'success'
  const [submitOut, setSubmitOut] = useState(false)
  const [saving, setSaving] = useState(false)
  const [created, setCreated] = useState(null)
  const [headPick, setHeadPick] = useState(false)
  const [headOut, setHeadOut] = useState(false)
  const locDrag = useSheetDrag(() => closeLoc())
  const flowDrag = useSheetDrag(() => closeFlow())

  const trimmed = name.trim()
  const error = touched && !trimmed ? 'Household name is required.' : ''
  const zipError = zipTouched && addr.zip && !/^\d{4}$/.test(addr.zip) ? 'Zip code must be 4 digits.' : ''
  const addressOk = Boolean(addr.region && addr.province && addr.city && addr.barangay && (!addr.zip || /^\d{4}$/.test(addr.zip)))
  const livingOk = LIVING.every((l) => living[l.key])
  const hasHead = members.some((m) => m.role === 'head')
  const dirty = Boolean(trimmed || photo || members.length || Object.values(addr).some(Boolean) || Object.values(living).some(Boolean))
  const sinceYears = living.years ? THIS_YEAR - Number(living.years) : null
  const yearsText = sinceYears === null ? 'Select your start year.'
    : sinceYears === 0 ? 'Living in the community for less than a year.'
    : <>Living in the community for <b className="hc-years">{sinceYears} {sinceYears === 1 ? 'year' : 'years'}</b>.</>

  const options = {
    region: REGIONS,
    province: Object.keys(GEO[addr.region] || {}),
    city: Object.keys(GEO[addr.region]?.[addr.province] || {}),
    barangay: GEO[addr.region]?.[addr.province]?.[addr.city] || [],
  }
  const trail = (key) => [shortRegion(addr.region), addr.province, addr.city, addr.barangay]
    .slice(0, ORDER.indexOf(key)).filter(Boolean).join(' · ')
  const streetText = [addr.house, addr.street].filter(Boolean).join(' ') + (addr.building ? `, ${addr.building}` : '')
  const yearsLabel = sinceYears === null ? '' : sinceYears === 0 ? 'Less than a year' : `${sinceYears} ${sinceYears === 1 ? 'year' : 'years'}`
  const livingRows = LIVING.map((l) => [l.label, l.key === 'years' ? yearsLabel : living[l.key]])

  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(toastTimer.current) }, [])
  useEffect(() => () => { if (photo && photo !== savedPhoto.current) URL.revokeObjectURL(photo) }, [photo])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  const say = (message) => {
    clearTimeout(toastTimer.current)
    setToast({ message, id: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), 3500)
  }

  /* ----- leave / steps ----- */
  const leave = () => { setLeaving(true); later(() => navigate(versionPath('/households'), { replace: true }), reduce() ? 0 : 340) }
  const goStep = (n) => { setStep(n); scroller.current?.scrollTo({ top: 0 }) }
  const requestClose = () => {
    if (leaving || dlg || loc || flow || removing || blocked || headPick || submitDlg) return
    if (fromReview) { setFromReview(false); return goStep(5) }
    if (step > 1) return goStep(step - 1)
    dirty ? setDlg(true) : leave()
  }
  const closeDlg = (after) => { setDlgOut(true); later(() => { setDlg(false); setDlgOut(false); after?.() }, reduce() ? 0 : 220) }

  /* ----- image sheet ----- */
  const closeSheet = (after) => {
    if (sheetOut) return
    setSheetOut(true)
    later(() => { setSheet(false); setSheetOut(false); after?.() }, reduce() ? 0 : 220)
  }
  const pickImage = (f) => {
    if (!f.type.startsWith('image/')) return say('Please choose an image file.')
    if (f.size > 5 * 1024 * 1024) return say('Image must be 5 MB or smaller.')
    closeSheet(() => { setPhoto(URL.createObjectURL(f)); say('Photo added successfully') })
  }

  /* ----- location sheets ----- */
  const openLoc = (key, el) => { trigger.current = el; locDrag.reset(); setLoc(key) }
  const closeLoc = () => {
    if (locOut) return
    setLocOut(true)
    later(() => { setLoc(null); setLocOut(false) }, reduce() ? 0 : 220)
    trigger.current?.focus({ preventScroll: true })
  }
  const backLoc = () => {
    const i = ORDER.indexOf(loc)
    i > 0 ? setLoc(ORDER[i - 1]) : closeLoc()
  }
  const choose = (key, value) => {
    if (addr[key] !== value) {
      setAddr((a) => {
        const next = { ...a, [key]: value }
        ORDER.slice(ORDER.indexOf(key) + 1, 4).forEach((k) => { next[k] = '' }) // clear levels below
        return next
      })
    }
    closeLoc()
  }
  const saveStreet = (s) => { setAddr((a) => ({ ...a, ...s })); closeLoc() }
  const chooseLiving = (key, value) => { setLiving((s) => ({ ...s, [key]: value })); closeLoc() }

  /* ----- members (step 4) ----- */
  const openFlow = (role, el) => { trigger.current = el; flowDrag.reset(); setFlow({ role, patient: null, last: null, swap: false }) }
  const closeFlow = (after) => {
    if (flowOut) return
    setFlowOut(true)
    later(() => { setFlow(null); setFlowOut(false); after?.() }, reduce() ? 0 : 220)
    if (!after) trigger.current?.focus({ preventScroll: true })
  }
  const saveMember = (assist, type) => {
    const { role, patient } = flow
    closeFlow(() => {
      setMembers((list) => (role === 'head'
        ? [{ patient, role, assist, type: 'Household Head' },
            ...list.map((m) => (m.role === 'head' ? { ...m, role: 'member', type: 'Other' } : m))]
        : [...list, { patient, role, assist, type }]))
      say(ROLE[role].added)
    })
  }
  const closeRm = (after) => {
    setRmOut(true)
    later(() => { setRemoving(null); setRmOut(false); after?.() }, reduce() ? 0 : 220)
  }
  const requestRemove = (m) => (m.role === 'head' && members.length > 1 ? setBlocked(m) : setRemoving(m))
  const closeBlocked = (after) => {
    setBlockedOut(true)
    later(() => { setBlocked(null); setBlockedOut(false); after?.() }, reduce() ? 0 : 220)
  }
  const closeHeadPick = (after) => {
    if (headOut) return
    setHeadOut(true)
    later(() => { setHeadPick(false); setHeadOut(false); after?.() }, reduce() ? 0 : 220)
  }
  const changeHead = (next) => closeHeadPick(() => {
    setMembers((list) => [
      { ...next, role: 'head', type: 'Household Head' },
      ...list.filter((m) => m.patient.mrn !== next.patient.mrn)
        .map((m) => (m.role === 'head' ? { ...m, role: 'member', type: 'Other' } : m)),
    ])
    say('Household Head Changed')
  })
  /* ----- review (step 5) ----- */
  const editStep = (n) => { setFromReview(true); goStep(n) }
  const advance = (n) => {
    if (fromReview) { setFromReview(false); return goStep(5) }
    goStep(n)
  }
  const closeSubmit = (after) => {
    setSubmitOut(true)
    later(() => { setSubmitDlg(null); setSubmitOut(false); after?.() }, reduce() ? 0 : 220)
  }
  const save = () => {
    if (saving) return
    setSaving(true)
    later(() => {
      const data = {
        name: `${trimmed} Household`,
        place: [addr.barangay, addr.city, shortRegion(addr.region)].join(', '),
        status: 'Active', photo,
        region: shortRegion(addr.region), province: addr.province, city: addr.city, barangay: addr.barangay,
        purok: '', street: streetText, zip: addr.zip,
        living: livingRows,
        log: [{ type: 'created', date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), by: CURRENT_STAFF }],
        members: members.map((m) => m.patient),
        memberList: members.map((m) => {
          const member = toDetailsMember(m)
          const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          return { ...member, joined: date, log: [{ type: 'added', date, role: member.tags[0].label, by: CURRENT_STAFF }] }
        }),
      }
      savedPhoto.current = photo
      setCreated(ctx?.addHousehold?.(data) ?? data)
      setSaving(false)
      closeSubmit(() => setSubmitDlg('success'))
    }, 900)
  }
  const viewHousehold = () => closeSubmit(() => {
    setLeaving(true)
    later(() => navigate(versionPath('/households/details'), { replace: true, state: { household: created } }), reduce() ? 0 : 340)
  })
  const addAnother = () => closeSubmit(() => {
    setName(''); setTouched(false); setPhoto(null)
    setAddr({ region: '', province: '', city: '', barangay: '', street: '', house: '', building: '', zip: '' })
    setZipTouched(false)
    setLiving(Object.fromEntries(LIVING.map((l) => [l.key, ''])))
    setMembers([]); setCreated(null); setFromReview(false)
    goStep(1)
  })

  const removeMember = () => closeRm(() => {
    setMembers((list) => list.filter((m) => m.patient.mrn !== removing.patient.mrn))
    say('Member Removed')
  })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      submitDlg ? (submitDlg === 'confirm' && !saving && closeSubmit()) : sheet ? closeSheet() : headPick ? closeHeadPick() : blocked ? closeBlocked() : flow ? closeFlow() : loc ? closeLoc() : removing ? closeRm() : dlg ? closeDlg() : requestClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const next = (e) => {
    e.preventDefault()
    if (step === 1) {
      setTouched(true)
      if (!trimmed) return document.getElementById('hc-name')?.focus()
      return advance(2)
    }
    if (step === 2) {
      setZipTouched(true)
      if (!addressOk) return
      return advance(3)
    }
    if (step === 3) {
      if (!livingOk) return
      return advance(4)
    }
    if (step === 4) {
      if (!hasHead) return
      return advance(5)
    }
    setSubmitDlg('confirm')
  }

  /* ----- one cascading select ----- */
  const selectField = (key) => {
    const locked = key !== 'region' && key !== 'street' && !addr[ORDER[ORDER.indexOf(key) - 1]]
    const value = key === 'street' ? streetText : addr[key]
    return (
      <div className="ap-field" key={key}>
        <label className="ap-label" htmlFor={`hc-${key}`}>
          {LABEL[key]}
          {key === 'street' ? <span className="ap-opt">Optional</span> : <span className="ap-req" aria-hidden="true">*</span>}
        </label>
        <button type="button" id={`hc-${key}`} disabled={locked} aria-haspopup="dialog"
          className={`ap-input ap-select${value ? '' : ' is-placeholder'}`}
          onClick={(e) => openLoc(key, e.currentTarget)}>
          <span>{value || (locked ? WAIT[key] : SELECT[key])}</span>
          <Icon name="right" size={16} />
        </button>
      </div>
    )
  }

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="hc-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={requestClose}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="hc-title">Create Household</h1>
          <span className="pl-topbar__spacer" />
        </header>

        <Stepper step={step} />

        <form className="ap-form" noValidate onSubmit={next}>
          <div className={`ap-scroll${step === 4 ? ' hc-scroll--flush' : ''}`} ref={scroller}>
            {step === 1 && (
              <div key="s1">
                <div className="hc-photo">
                  <div className="hc-avatar">
                    {photo
                      ? <img src={photo} alt="Household photo" />
                      : <span className="hc-avatar__empty" aria-hidden="true"><HomeGlyph /></span>}
                    <button type="button" className="hc-cam" aria-label="Change household image" onClick={() => setSheet(true)}>
                      <HugeiconsIcon icon={CameraAdd01Icon} size={20} aria-hidden="true" />
                    </button>
                  </div>
                  <p>Household Image (optional)</p>
                </div>

                <section className="ap-card" style={{ '--i': 0 }} aria-label="Household details">
                  <div className="ap-fields">
                    <div className="ap-field">
                      <label className="ap-label" htmlFor="hc-name">Household name<span className="ap-req" aria-hidden="true">*</span></label>
                      <input id="hc-name" className={`ap-input${error ? ' is-invalid' : ''}`} value={name} maxLength={NAME_MAX}
                        autoComplete="off" placeholder="Max. 32 Characters" required aria-invalid={error ? 'true' : undefined} aria-describedby="hc-name-msg"
                        onChange={(e) => setName(e.target.value)} onBlur={() => setTouched(true)} />
                      <div className="ap-msg" id="hc-name-msg" aria-live="polite">
                        {error
                          ? <span className="ap-msg__err"><Icon name="alert" size={14} />{error}</span>
                          : <span className="ap-msg__hint hc-preview">
                              <span>“{trimmed && <b>{trimmed}</b>}” Household</span>
                              {trimmed && <em>{name.length}/{NAME_MAX}</em>}
                            </span>}
                      </div>
                    </div>

                    <div className="ap-field">
                      <label className="ap-label" htmlFor="hc-id">Household ID<span className="ap-opt">Auto</span></label>
                      <span className="hc-lock">
                        <input id="hc-id" className="ap-input" readOnly tabIndex={-1} value="Auto Generated" />
                        <LockIcon />
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {step === 3 && (
              <div key="s3">
                <section className="ap-card" style={{ '--i': 0 }} aria-label="Living conditions">
                  <div className="ap-fields">
                    {LIVING.map((l) => (
                      <div className="ap-field" key={l.key}>
                        <label className="ap-label" htmlFor={`hc-${l.key}`}>{l.label}<span className="ap-req" aria-hidden="true">*</span></label>
                        <button type="button" id={`hc-${l.key}`} aria-haspopup="dialog"
                          aria-describedby={l.key === 'years' ? 'hc-years-msg' : undefined}
                          className={`ap-input ap-select${living[l.key] ? '' : ' is-placeholder'}`}
                          onClick={(e) => openLoc(l.key, e.currentTarget)}>
                          <span>{living[l.key] || l.ph}</span>
                          <Icon name="down" size={16} />
                        </button>
                        {l.key === 'years' && (
                          <div className="ap-msg" id="hc-years-msg" aria-live="polite">
                            <span className="ap-msg__hint">{yearsText}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {step === 2 && (
              <div key="s2">
                <section className="ap-card" style={{ '--i': 0 }} aria-label="Address">
                  <div className="ap-fields">
                    {['region', 'province', 'city', 'barangay', 'street'].map(selectField)}

                    <div className="ap-field">
                      <label className="ap-label" htmlFor="hc-zip">Zip code<span className="ap-opt">Optional</span></label>
                      <input id="hc-zip" className={`ap-input${zipError ? ' is-invalid' : ''}`} inputMode="numeric" autoComplete="postal-code"
                        placeholder="e.g. 1550" value={addr.zip} aria-invalid={zipError ? 'true' : undefined} aria-describedby="hc-zip-msg"
                        onChange={(e) => setAddr((a) => ({ ...a, zip: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                        onBlur={() => setZipTouched(true)} />
                      <div className="ap-msg" id="hc-zip-msg" aria-live="polite">
                        {zipError
                          ? <span className="ap-msg__err"><Icon name="alert" size={14} />{zipError}</span>
                          : <span className="ap-msg__hint">4-digit postal code</span>}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {step === 4 && <MembersStep key="s4" members={members} onAdd={openFlow} onRemove={requestRemove} />}

            {step === 5 && (
              <ReviewStep key="s5" name={trimmed} photo={photo} onEdit={editStep}
                address={[
                  ['Region', shortRegion(addr.region)], ['Province / State', addr.province],
                  ['City / Municipality', addr.city], ['Barangay', addr.barangay],
                  ['Street', streetText], ['Zip Code', addr.zip],
                ]}
                living={livingRows} members={members} />
            )}
          </div>

          <footer className="ap-actions">
            {step > 1 && !fromReview && <button type="button" className="ap-btn ap-btn--ghost" onClick={() => goStep(step - 1)}>Previous</button>}
            <button type="submit" className="ap-btn ap-btn--primary" disabled={step === 1 ? !trimmed : step === 2 ? !addressOk : step === 3 ? !livingOk : step === 4 ? !hasHead : false}>
              {step === 5 ? 'Save Household' : fromReview ? 'Back to Review' : 'Next'}
            </button>
          </footer>
        </form>

        {sheet && <ImageSheet out={sheetOut} onPick={pickImage} onClose={() => closeSheet()} />}

        {loc && (
          <div className={`ap-sheet-wrap${locOut ? ' is-out' : ''}`}>
            <div className={`ap-sheet-scrim${locDrag.cls}`} style={locDrag.scrimStyle} onClick={closeLoc} />
            <div className={`ap-sheet hc-pick${loc === 'street' ? ' hc-pick--form' : LIVING_BY[loc] ? ' hc-pick--opts' : ''}${locDrag.cls}`} style={locDrag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby="hc-pick-t">
              <div className="hc-drag">
                <span className="ap-sheet__grab" aria-hidden="true" {...locDrag.handlers} />
                <div className="hc-pick__head">
                  {!LIVING_BY[loc] && (
                    <button type="button" className="pl-round" aria-label="Back" onClick={backLoc}><Icon name="back" size={18} className="pl-chev" /></button>
                  )}
                  <div className="hc-pick__title">
                    <h2 id="hc-pick-t">{LIVING_BY[loc] ? LIVING_BY[loc].title : TITLE[loc]}</h2>
                    {!LIVING_BY[loc] && trail(loc) && <p>{trail(loc)}</p>}
                  </div>
                  <button type="button" className="pl-round" aria-label="Close" onClick={closeLoc}><XIcon /></button>
                </div>
              </div>

              {loc === 'street' ? <StreetForm key="street" value={addr} onSave={saveStreet} />
                : LIVING_BY[loc] ? <OptionList key={loc} items={LIVING_BY[loc].items} value={living[loc]} onChoose={(v) => chooseLiving(loc, v)} />
                : <PickList key={loc} level={loc} items={options[loc]} value={addr[loc]} onChoose={(v) => choose(loc, v)} />}
            </div>
          </div>
        )}

        <MemberSheets flow={flow} out={flowOut} drag={flowDrag} members={members}
          onClose={() => closeFlow()}
          onPick={(patient) => setFlow((f) => ({ ...f, patient, swap: true }))}
          onBack={() => setFlow((f) => ({ ...f, last: f.patient, patient: null, swap: true }))}
          onSave={saveMember} />

        {blocked && (
          <ConfirmSheet kind="discard" out={blockedOut} title="Household Head Can’t Be Removed"
            text="A household needs a head. Choose a new Household Head first, then you can remove this person."
            ok="Choose New Head" cancel="Keep Head"
            onOk={() => closeBlocked(() => setHeadPick(true))} onCancel={() => closeBlocked()} />
        )}

        {headPick && (
          <HeadSheet members={members} out={headOut} onPick={changeHead}
            onNew={() => closeHeadPick(() => openFlow('head', null))}
            onClose={() => closeHeadPick()} />
        )}

        {removing && (
          <ConfirmSheet kind="discard" out={rmOut} title="Remove Member?"
            text={<><b>{removing.patient.name}</b> will be removed from this household.</>}
            ok="Yes, Remove" okTone="danger-solid" cancel="Keep Member"
            onOk={removeMember} onCancel={() => closeRm()} />
        )}

        {dlg && (
          <ConfirmSheet kind="discard" out={dlgOut} title="Leave Without Saving?" text="Your changes will be lost if you leave this page."
            ok="Yes, Leave" okTone="danger-solid" cancel="No, Stay"
            onOk={() => closeDlg(leave)} onCancel={() => closeDlg()} />
        )}

        {submitDlg && (
          <ConfirmSheet key={submitDlg} kind={submitDlg} out={submitOut}
            busy={submitDlg === 'confirm' && saving} busyLabel="Creating…"
            closeOnScrim={submitDlg === 'confirm' && !saving}
            {...SUBMIT_DLG[submitDlg]}
            onOk={submitDlg === 'confirm' ? save : viewHousehold}
            onCancel={submitDlg === 'confirm' ? () => !saving && closeSubmit() : addAnother} />
        )}

        {toast && (
          <HouseholdToast key={toast.id} message={toast.message} lifted={step > 1}
            onDismiss={() => { clearTimeout(toastTimer.current); setToast(null) }} />
        )}
      </section>
    </div>
  )
}