import { useEffect, useMemo, useRef, useState } from 'react'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import { PATIENTS } from '../CHW/PatientList'
import {
  Avatar, Demo, PatientTags, Tick, ListRowSkeleton, LockIcon,
  ROLE, TYPE_TAG, TYPE_OPTIONS, ASSIST, ASSIST_FEMALE, ASSIST_FROM_TAG,
} from './HouseholdMembers'
import { ConfirmSheet, HouseholdToast, toDetailsMember } from './HouseholdCreate'
import { OptionSheet } from './HouseholdActions'
import '../CHW/PatientList.css'
import '../CHW/AddPatient.css'
import './HouseholdCreate.css'
import './HouseholdMembers.css'
import './HouseholdAddMember.css'

const PAGE = 20
const searchArt = Object.values(import.meta.glob('@/features/chw/mobile/v2/assets/search.svg', { eager: true, query: '?url', import: 'default' }))[0]
const wait = (ms) => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
const Icon = (props) => <SolarIcon focusable={false} {...props} />
const PlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
)
const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
)

export default function HouseholdAddMember({ members, onAdd, onClose }) {
  const [step, setStep] = useState(1)
  const [q, setQ] = useState('')
  const [picked, setPicked] = useState(null) // patient object
  const [detailsFor, setDetailsFor] = useState(null) // mrn na may-ari ng type/assist
  const [type, setType] = useState('')
  const [assist, setAssist] = useState([])
  const [typeOpen, setTypeOpen] = useState(false)
  const [dlg, setDlg] = useState(null) // null | 'confirm' | 'success' | 'discard'
  const [dlgOut, setDlgOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(PAGE)
  const [atEnd, setAtEnd] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [toast, setToast] = useState(null)
  const scroller = useRef(null)
  const sentinel = useRef(null)
  const timers = useRef([])

  const isHead = !members.some((m) => m.status === 'Active' && m.tags.some((t) => t.label === 'Household Head'))
  const role = isHead ? 'head' : 'member'
  // Naka-freeze habang bukas ang dialog para hindi magbago ang labels pagkatapos mag-add
  const [flowRole, setFlowRole] = useState(role)
  const head = flowRole === 'head'

  const later = (fn, ms) => timers.current.push(setTimeout(fn, wait(ms)))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    if (!loading) return undefined
    const t = setTimeout(() => setLoading(false), 900)
    return () => clearTimeout(t)
  }, [loading])
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }) }, [step])

  const taken = useMemo(() => new Set(members.map((m) => m.mrn)), [members])
  const text = q.trim().toLowerCase()
  const matches = useMemo(() => PATIENTS.filter((p) => !taken.has(p.mrn) && (!text
    || p.name.toLowerCase().includes(text) || p.mrn.toLowerCase().includes(text)
    || p.tags.some((t) => t.label.toLowerCase().includes(text)))), [taken, text])
  const shown = matches.slice(0, visible)
  const left = matches.length - shown.length

  useEffect(() => {
    if (step !== 1 || loading || !left || !sentinel.current) return undefined
    let timeout
    const observer = new IntersectionObserver(([entry]) => {
      setAtEnd(entry.isIntersecting)
      if (entry.isIntersecting && !timeout) timeout = setTimeout(() => setVisible((n) => n + PAGE), 700)
    }, { root: scroller.current })
    observer.observe(sentinel.current)
    return () => { observer.disconnect(); clearTimeout(timeout); setAtEnd(false) }
  }, [step, loading, left, visible, text])

  const leave = (message) => {
    if (leaving) return
    setLeaving(true)
    later(() => onClose(message), 340)
  }
  const closeDlg = (after) => {
    if (dlgOut) return
    setDlgOut(true)
    later(() => { setDlg(null); setDlgOut(false); after?.() }, 220)
  }
  const back = () => {
    if (step === 2) return setStep(1)
    if (picked) return setDlg('discard')
    leave()
  }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !dlg && !typeOpen && back()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const next = () => {
    if (detailsFor !== picked.mrn) {
      setDetailsFor(picked.mrn)
      setType('')
      setAssist(picked.tags.map((t) => ASSIST_FROM_TAG[t.label]).filter(Boolean))
    }
    setStep(2)
  }
  const toggle = (a) => setAssist((cur) => {
    if (a === 'None') return cur.includes('None') ? [] : ['None']
    return cur.includes(a) ? cur.filter((x) => x !== a) : [...cur.filter((x) => x !== 'None'), a]
  })

  const confirmAdd = () => {
    if (busy) return
    setBusy(true)
    later(() => {
      const memberType = head ? 'Household Head' : type
      const base = toDetailsMember({ patient: picked, assist, type: memberType })
      const shownTags = new Set(base.tags.map((t) => t.label))
      const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      onAdd({
        ...base,
        extraTags: picked.tags.filter((t) => !shownTags.has(t.label)),
        joined: date,
        log: [{ type: 'added', date, role: TYPE_TAG[memberType]?.label }],
      })
      setBusy(false)
      closeDlg(() => setDlg('success'))
    }, 800)
  }
  const addedText = head ? ROLE.head.added : 'Member Added Successfully'
  const done = () => closeDlg(() => leave(addedText))
  const addAnother = () => closeDlg(() => {
    setPicked(null); setDetailsFor(null); setType(''); setAssist([])
    setQ(''); setVisible(PAGE); setLoading(true); setStep(1)
    setFlowRole(role)
    setToast({ message: addedText, id: Date.now() })
  })

  const options = picked?.sex === 'Female' ? [...ASSIST, ...ASSIST_FEMALE] : ASSIST

  return (
    <div className={`ap-layer${leaving ? ' is-leaving' : ''}`}>
      <div className="ap-scrim" aria-hidden="true" />
      <section className="ap-screen" role="dialog" aria-modal="true" aria-labelledby="am-title">
        <header className="pl-topbar">
          <button type="button" className="pl-round" aria-label="Back" onClick={back}><Icon name="back" size={18} className="pl-chev" /></button>
          <h1 id="am-title">Add Household Member</h1>
          <span className="pl-topbar__spacer" />
        </header>

        <div className="hc-stepper am-stepper" role="group" aria-label={`Step ${step} of 2`}>
          <p className="hc-step__title"><b>Step {step} of 2:</b> {step === 1 ? (head ? 'Select Household Head' : 'Select a member') : 'Member Details'}</p>
          <div className="hc-step__bars" aria-hidden="true">
            <i className={step === 1 ? 'is-now' : 'is-done'} />
            <i className={step === 2 ? 'is-now' : ''} />
          </div>
        </div>

        {step === 1 && (
          <div className="am-tools">
            <label className="pl-search hc-pick__search">
              <MagnifierIcon size={20} aria-hidden="true" />
              <input type="search" value={q} placeholder="Search patient, MRN, or tag..." aria-label="Search patients"
                onChange={(e) => { setQ(e.target.value); setVisible(PAGE); scroller.current?.scrollTo({ top: 0 }) }} />
            </label>
            {loading
              ? <p className="am-loading" role="status"><i className="am-spin" aria-hidden="true" />Loading members...</p>
              : <p className="am-count" aria-live="polite">{matches.length.toLocaleString('en-US')} {matches.length === 1 ? 'member' : 'members'}</p>}
          </div>
        )}

        <div className={step === 1 ? 'am-body' : 'ap-scroll'} ref={scroller} key={step}>
          {step === 1 ? (
            loading ? (
              <ul className="pl-list mem-list" aria-busy="true">{[0, 1, 2, 3, 4].map((i) => <ListRowSkeleton key={i} />)}</ul>
            ) : matches.length ? (
              <>
                <ul className="pl-list mem-list" role="radiogroup" aria-label="Patients">
                  {shown.map((p, i) => {
                    const on = picked?.mrn === p.mrn
                    return (
                      <li key={p.mrn} style={{ '--i': i % 8 }}>
                        <button type="button" role="radio" aria-checked={on} className={`pl-row mem-pick${on ? ' is-on' : ''}`} onClick={() => setPicked(p)}>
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
              <div className="ps-empty hc-pick__empty" role="status">
                {searchArt && <img src={searchArt} alt="" />}
                {text
                  ? <><strong>No results for “{q.trim()}”</strong><p>Check the spelling or try a different name, MRN, or tag.</p></>
                  : <><strong>No patients to add</strong><p>Everyone is already in this household.</p></>}
              </div>
            )
          ) : (
            <>
              <section className="ap-card am-summary" style={{ '--i': 0 }} aria-label="Selected member">
                <div className="pl-row mem-summary">
                  <span className="pl-row__top">
                    <Avatar patient={picked} />
                    <span className="pl-row__id"><strong>{picked.name}</strong><Demo p={picked} /></span>
                  </span>
                  <PatientTags p={picked} />
                </div>
              </section>

              <section className="ap-card" style={{ '--i': 1 }} aria-label="Member details">
              <div className="ap-fields">
                <div className="ap-field">
                  <label className="ap-label" htmlFor="am-type">Member Type<span className="ap-req" aria-hidden="true">*</span></label>
                  {head ? (
                    <span className="hc-lock">
                      <input id="am-type" className="ap-input" readOnly tabIndex={-1} value="Household Head" />
                      <LockIcon />
                    </span>
                  ) : (
                    <button type="button" id="am-type" aria-haspopup="dialog"
                      className={`ap-input ap-select${type ? '' : ' is-placeholder'}`} onClick={() => setTypeOpen(true)}>
                      <span>{type || 'Select Type...'}</span>
                      <Icon name="down" size={16} />
                    </button>
                  )}
                </div>

                <div className="ap-field" role="group" aria-labelledby="am-assist">
                  <span className="ap-label" id="am-assist">Special Assistance<span className="ap-opt">Optional</span></span>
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
              </section>
            </>
          )}
        </div>

        <footer className="ap-actions">
          {step === 1 ? (
            <>
              {!loading && left > 0 && !atEnd && (
                <button type="button" className="mem-more" onClick={() => scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })}>
                  Scroll for {left.toLocaleString('en-US')} more<ChevronDown />
                </button>
              )}
              <button type="button" className="ap-btn ap-btn--primary" disabled={!picked || loading} onClick={next}>Continue</button>
            </>
          ) : (
            <>
              <button type="button" className="ap-btn ap-btn--ghost" onClick={() => setStep(1)}>Change Household {head ? 'Head' : 'Member'}</button>
              <button type="button" className="ap-btn ap-btn--primary" disabled={!head && !type} onClick={() => setDlg('confirm')}>
                Add this Household {head ? 'Head' : 'Member'}
              </button>
            </>
          )}
        </footer>

        {typeOpen && (
          <OptionSheet title="Select a Member Type" items={TYPE_OPTIONS} value={type} onChoose={setType} onClose={() => setTypeOpen(false)} />
        )}

        {dlg === 'confirm' && (
          <ConfirmSheet key="confirm" kind="confirm" out={dlgOut} title="Add This Member?"
            text="Are you sure you want to add this member to the household?"
            ok="Yes, Add this member" cancel="Cancel" busy={busy} busyLabel="Adding…" closeOnScrim={!busy}
            onOk={confirmAdd} onCancel={() => !busy && closeDlg()} />
        )}
        {dlg === 'success' && (
          <ConfirmSheet key="success" kind="success" out={dlgOut} title="New Member Added!"
            text="This member is now part of the household. Household information has been updated."
            ok="Got it!" cancel={<><PlusIcon />Add another member</>}
            onOk={done} onCancel={addAnother} onDismiss={done} />
        )}
        {dlg === 'discard' && (
          <ConfirmSheet key="discard" kind="discard" out={dlgOut} title="Leave Without Saving?"
            text="Your changes will be lost if you leave this page."
            ok="Yes, Leave" okTone="danger-solid" cancel="No, Stay"
            onOk={() => closeDlg(() => leave())} onCancel={() => closeDlg()} />
        )}

        {toast && <HouseholdToast key={toast.id} message={toast.message} lifted onDismiss={() => setToast(null)} />}
      </section>
    </div>
  )
}