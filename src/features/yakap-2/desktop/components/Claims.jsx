import { Fragment, useEffect, useRef, useState } from 'react'
import { PlusCircleIcon } from '@heroicons/react/24/solid'
import { ArrowDownTrayIcon, CalendarDaysIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, DocumentCheckIcon, DocumentIcon, DocumentMagnifyingGlassIcon, DocumentMinusIcon, MagnifyingGlassIcon, QrCodeIcon, QuestionMarkCircleIcon, XMarkIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { IssuesModal } from '../modals/KonsultaModals'
import { fpeIssues, CONSULT_ISSUES } from './Konsulta'
import FormToast from './FormToast'
import './Claims.css'

// [label, icon]; walang icon = sub item
const MENU = [['Claim Responses', DocumentCheckIcon], ['All Acknowledgements'], ['Electronic Remittances (835)'], ['Claims To Reconcile', DocumentMagnifyingGlassIcon], ['Reconcile Claims'], ['Rejected Claims', DocumentMinusIcon], ['All Claims', DocumentIcon]]
const STATUSES = ['All', 'Drafted', 'Submitted', 'Submission Failed', 'Partially Processed', 'Processed', 'Rejected']
const TYPES = ['First Tranche', 'Second Tranche']
const PAYER = 'PhilHealth YAKAP'
const PAGE_SIZE = 10

// Demo records lang. Palitan ng totoong data.
const CLAIMS = Array.from({ length: 11 }, (_, i) => ({
  id: `RP12036272202611000${String(52 - i * 3).padStart(2, '0')}`,
  type: TYPES[i === 1 ? 1 : 0], status: i ? 'Submitted' : 'Drafted',
  created: i ? '2026-11-26' : '2026-12-17', submitted: i ? '2026-11-26' : '', total: i === 1 ? 0 : 680,
}))
// Demo errors. Ang may `errors` ay hindi puwedeng i-bill
const PATIENTS = [
  { name: 'SDSGH LN SIXTY THREE, SDSGH FN SIXTY THREE', info: 'Mar 5, 1974 (52 y) / Male', plan: '190270653409', mrn: 'MR-00046', services: [{ id: 'a', type: TYPES[0], date: '2026-10-26', errors: fpeIssues() }] },
  { name: 'SDSGH LN TWO, SDSGH FN TWO', info: 'Jan 3, 1974 (52 y) / Female', plan: '190270652720', mrn: 'MR-00047', services: [{ id: 'b', type: TYPES[0], date: '2026-12-17' }] },
  { name: 'Sample Patient, One', info: 'Oct 14, 2000 (26 y) / Female', plan: '1234567', mrn: 'MR-00048', services: [{ id: 'c', type: TYPES[0], date: '2026-10-16', errors: fpeIssues() }, { id: 'd', type: TYPES[1], date: '2026-10-21', errors: CONSULT_ISSUES }] },
]

const peso = (n) => `₱${n.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`
const day = (iso) => (iso ? new Date(`${iso}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '')
const amount = (s) => (s.type === TYPES[0] ? 680 : 0)

function Pick({ label, value, options, onChange, select }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const list = options.filter((o) => o.toLowerCase().includes(text.toLowerCase()))
  const pick = (o) => { onChange(o); setText(''); setOpen(false) }
  return (
    <div className="cl-field" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <span>{label}</span>
      <div className="cl-box">
        {!select && <MagnifyingGlassIcon />}
        <input aria-label={label} placeholder="Search..." value={open ? text : value} onFocus={() => setOpen(true)} onChange={(e) => { setText(e.target.value); setOpen(true) }} />
        {value && <button type="button" aria-label={`Clear ${label}`} onClick={() => pick('')}><XMarkIcon /></button>}
        {select && <span className="cl-caret"><ChevronDownIcon /></span>}
      </div>
      {open && <ul>{list.map((o) => <li key={o}><button type="button" onClick={() => pick(o)}>{o}</button></li>)}{!list.length && <li className="cl-none">No results.</li>}</ul>}
    </div>
  )
}

function Dialog({ title, action = 'Continue', danger, onClose, onConfirm, children }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className={`cl-dlg ${danger ? 'is-confirm' : ''}`} aria-label={title} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onConfirm(new FormData(e.currentTarget)) }}>
        {danger
          ? <span className="cl-dlg-icon" aria-hidden="true"><ExclamationTriangleIcon /></span>
          : <header><h2>{title}</h2><button type="button" aria-label="Close" onClick={onClose}><XMarkIcon /></button></header>}
        <div className="cl-dlg-body">{danger && <h2>{title}</h2>}{children}</div>
        <footer><button type="button" className="yk-btn" onClick={onClose}>Cancel</button><button type="submit" className={`yk-btn yk-btn--primary ${danger ? 'is-danger' : ''}`}>{action}</button></footer>
      </form>
    </dialog>
  )
}

const stamp = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

function Generate({ onDone, onSubmit, onAssess }) {
  const [step, setStep] = useState(0)
  const [payer, setPayer] = useState('')
  const [type, setType] = useState('')
  const [patient, setPatient] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [picked, setPicked] = useState('')
  const [inactive, setInactive] = useState(false)
  const [closed, setClosed] = useState({})
  const [chip, setChip] = useState('All')
  const [issues, setIssues] = useState(null)
  const [dialog, setDialog] = useState('')
  const [ecf, setEcf] = useState('')
  const [toast, setToast] = useState('')

  const groups = payer && type ? PATIENTS.filter((p) => (inactive || !p.inactive) && (!patient || p.name === patient))
    .map((p) => ({ ...p, services: p.services.filter((s) => s.type === type && (!from || s.date >= from) && (!to || s.date <= to)) }))
    .filter((p) => p.services.length) : []
  const all = groups.flatMap((p) => p.services)
  const match = { All: () => true, 'Ready to Bill': (x) => !x.errors, 'With Errors': (x) => !!x.errors }
  const shown = groups.map((p) => ({ ...p, services: p.services.filter(match[chip]) })).filter((p) => p.services.length)
  const chosen = all.filter((x) => x.id === picked && !x.errors)
  const total = chosen.reduce((t, x) => t + amount(x), 0)
  const event = (x) => (x.type === TYPES[0] ? 'YAKAP FPE' : 'YAKAP Follow-up Consultation')
  const status = (x) => (x.errors ? 'With Errors' : 'Ready to Bill')
  const filter = (set) => (v) => { set(v); setPicked(''); setChip('All') }
  const hint = chosen.length ? `1 selected · ${peso(total)} · One service per claim`
    : step ? 'Nothing selected. Go back to choose a service.'
    : !payer ? 'Select an insurance to start.'
    : !type ? 'Select a claim type.'
    : !all.length ? 'No services match these filters.'
    : all.every((x) => x.errors) ? 'No services are ready to bill.'
    : 'Select one service to bill.'

  const steps = [['Draft Claims', 'Select insurance and patients to draft claims.'], ['Review Claims', 'Verify and make adjustments to your claims.'], ['Submit Claims', 'Submit your claims and note the confirmation.']]

  return (
    <div className="cl-gen">
      <ol className="cl-steps">
        {steps.map(([title, text], i) => (
          <li key={title} className={i < step ? 'is-done' : i === step ? 'is-on' : ''} aria-current={i === step ? 'step' : undefined}>
            <b>{i < step ? <CheckIcon /> : i + 1}</b><div><h2>{title}</h2><p>{text}</p></div>
          </li>
        ))}
      </ol>

      <section className="cl-panel">
        {step === 0 && <>
          <div className={`cl-filters ${payer ? 'has-type' : ''}`}>
            <Pick label="Insurance" value={payer} options={[PAYER]} onChange={(v) => { filter(setPayer)(v); setType('') }} />
            {payer && <Pick select label="Type" value={type} options={TYPES} onChange={filter(setType)} />}
            <Pick label="Patient" value={patient} options={PATIENTS.filter((p) => inactive || !p.inactive).map((p) => p.name)} onChange={filter(setPatient)} />
            <label className="cl-field"><span>From Date</span><div className="cl-box"><input type={from ? 'date' : 'text'} placeholder="From date" value={from} onChange={(e) => filter(setFrom)(e.target.value)} onFocus={(e) => { e.target.type = 'date' }} onBlur={(e) => { if (!e.target.value) e.target.type = 'text' }} /></div></label>
            <label className="cl-field"><span>To Date</span><div className="cl-box"><input type={to ? 'date' : 'text'} placeholder="To date" value={to} onChange={(e) => filter(setTo)(e.target.value)} onFocus={(e) => { e.target.type = 'date' }} onBlur={(e) => { if (!e.target.value) e.target.type = 'text' }} /></div></label>
          </div>
          <div className="cl-bar">
            {!!all.length && (
              <div className="yk-tabs cl-filter" role="group" aria-label="Filter services">
                {Object.keys(match).map((c) => <button type="button" key={c} aria-pressed={chip === c} onClick={() => setChip(c)}>{c}</button>)}
              </div>
            )}
            <button type="button" role="switch" className="cl-switch" aria-checked={inactive} onClick={() => { filter(setInactive)(!inactive); setPatient('') }}><i />Include Inactive Patients</button>
          </div>
          <div className="cl-frame">
          <div className="cl-scroll">
            <table className="cl-table">
              <colgroup><col className="cl-col-sm" /><col className="cl-col-sm" /><col /><col style={{ width: '18%' }} /><col style={{ width: '14%' }} /><col className="cl-col-amount" /><col className="cl-col-errors" /><col className="cl-col-status" /></colgroup>
              <thead><tr><th aria-label="Expand" /><th aria-label="Select" /><th>Service Date</th><th>Service Event</th><th>No. of Line Items</th><th>Amount</th><th>Errors/Warnings</th><th>Status</th></tr></thead>
              <tbody>
                {shown.map((p) => (
                  <Fragment key={p.name}>
                    <tr className={p.services.some((x) => x.id === picked) ? 'is-picked' : ''}>
                      <td><button type="button" className="cl-toggle" aria-label={`Toggle ${p.name}`} aria-expanded={!closed[p.name]} onClick={() => setClosed({ ...closed, [p.name]: !closed[p.name] })}><ChevronDownIcon /></button></td>
                      <td><input type="checkbox" aria-label={p.name} disabled={p.services.every((x) => x.errors)} checked={p.services.some((x) => x.id === picked)} onChange={() => setPicked(p.services.some((x) => x.id === picked) ? '' : p.services.find((x) => !x.errors).id)} /></td>
                      <td><button type="button" className="yk-link">{p.name}</button>{p.info}</td>
                      <td><strong>{PAYER}</strong>Plan No: {p.plan}</td>
                      <td /><td /><td /><td />
                    </tr>
                    {!closed[p.name] && p.services.map((x) => (
                      <tr key={x.id} className={`cl-service ${x.errors ? 'is-blocked' : 'is-open'} ${picked === x.id ? 'is-picked' : picked && !x.errors ? 'is-dim' : ''}`} onClick={(e) => { if (!x.errors && !e.target.closest('label, button')) setPicked(picked === x.id ? '' : x.id) }}>
                        <td />
                        <td />
                        <td><label><input type="checkbox" aria-label={`${p.name}, ${day(x.date)}`} disabled={!!x.errors} checked={picked === x.id} onChange={() => setPicked(picked === x.id ? '' : x.id)} />{day(x.date)}</label></td>
                        <td>{event(x)}</td>
                        <td>0</td><td>{peso(amount(x))}</td>
                        <td>{x.errors
                          ? <button type="button" className="yk-kn-issues" title="Errors/Warnings" aria-label={`${x.errors.length} errors and warnings`} onClick={() => setIssues({ name: p.name, id: p.plan, born: p.info.split(' / ')[0], sex: p.info.split(' / ')[1], tags: [], errors: x.type === TYPES[0] ? x.errors : x.errors.map((e) => ({ ...e, field: undefined, group: 'Consultation' })) })}><ExclamationTriangleIcon /><b>{x.errors.length}</b></button>
                          : <span className="yk-kn-na">—</span>}</td>
                        <td><em data-status={status(x)}>{status(x)}</em></td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
                {!shown.length && <tr><td colSpan="2" /><td colSpan="6">{payer && type ? 'No services found.' : 'Start by selecting an insurance and setting additional filters.'}</td></tr>}
              </tbody>
            </table>
          </div>
          {!!all.length && <p className="cl-total"><span>Total Estimated</span><b>{peso(total)}</b></p>}
          </div>
        </>}
        {step === 1 && (
          <div className="cl-scroll is-fit">
            <table className="cl-review-table">
              <colgroup>{[19.2, 20, 10, 16.3, 8.9, 6.1, 13.6, 5.9].map((w, i) => <col key={i} style={{ width: `${w}%` }} />)}</colgroup>
              <thead><tr><th>Name</th><th>Insurance</th><th>Claim No</th><th>Service Period</th><th>No. of Line Items</th><th>Units</th><th>Amount</th><th aria-hidden="true" /></tr></thead>
              <tbody>
                {groups.filter((p) => p.services.some((x) => x.id === picked)).map((p) => (
                  <tr key={p.name}>
                    <td><small>{p.mrn}</small><button type="button" className="yk-link">{p.name}</button>{p.info.split(' / ').map((line) => <div key={line}>{line}</div>)}</td>
                    <td><strong>{PAYER}</strong>{p.plan}</td>
                    <td>57</td><td>{chosen[0]?.date.slice(0, 4)}</td><td>1</td><td>1</td><td>{peso(total)}</td><td />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {step === 2 && (
          <dl className="cl-final">
            {[['ECF Name', ecf], ['Insurance', payer], ['Date', stamp().slice(0, 10)], ['Number of Claims', chosen.length], ['Amount', peso(total)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        )}
      </section>

      <footer className="cl-foot">
        {step === 0 && <p className={chosen.length ? 'cl-hint is-set' : 'cl-hint'} aria-live="polite">{hint}</p>}
        <button type="button" className="yk-btn" onClick={() => (step === 0 ? onDone() : step === 1 ? setDialog('undraft') : setStep(1))}>
          {step > 0 && <ChevronLeftIcon />}{['Cancel', 'Undraft', 'Prev'][step]}
        </button>
        <button type="button" className="yk-btn yk-btn--primary" disabled={!chosen.length}
          onClick={() => { if (step === 1) { setStep(2); setToast('ECF updated successfully.') } else setDialog(step ? 'submit' : 'draft') }}>
          {step < 2 ? 'Next' : 'Submit'}<ChevronRightIcon />
        </button>
      </footer>

      {dialog === 'draft' && (
        <Dialog title="Draft Claims" onClose={() => setDialog('')} onConfirm={(data) => { setEcf(data.get('ecf').trim()); setDialog(''); setStep(1); setToast('ECF generated successfully.') }}>
          <p>This will generate an Electronic Claims File (ECF) for the selected service. Provide a name for the ECF, then click <b>Continue</b>.</p>
          <label>Electronic Claims File (ECF) Name<input name="ecf" required pattern=".*\S.*" defaultValue={ecf || `PhilHealthYAKAP_${stamp().replace(/\D/g, '')}`} /></label>
        </Dialog>
      )}
      {dialog === 'undraft' && (
        <Dialog title="Confirm Action" action="Confirm" danger onClose={() => setDialog('')}
          onConfirm={() => { [setPayer, setType, setPatient, setFrom, setTo, setPicked, setEcf, setDialog].forEach((set) => set('')); setChip('All'); setStep(0); setToast('ECF undrafted successfully.') }}>
          <p>This will undraft the claims for the selected ECF.</p>
          <p>To continue, click the <b>Confirm</b> button.</p>
        </Dialog>
      )}
      {dialog === 'submit' && (
        <Dialog title="Submit Claim" onClose={() => setDialog('')} onConfirm={(data) => { onSubmit?.(chosen, { ecf, method: data.get('method'), date: data.get('date') }); onDone() }}>
          <p>Select a submit option, then click <b>Continue</b>.</p>
          <label className="cl-radio"><input type="radio" name="method" value="electronic" defaultChecked />Submit electronically</label>
          <div className="cl-radio">
            <label className="cl-radio"><input type="radio" name="method" value="manual" />Mark as submitted on</label>
            <input type="datetime-local" name="date" aria-label="Submitted date" defaultValue={stamp()} />
          </div>
        </Dialog>
      )}
      {toast && <FormToast key={toast} message={toast} onClose={() => setToast('')} />}
      {issues && <IssuesModal member={issues} onFix={(field) => { setIssues(null); onAssess?.(issues, field) }} onClose={() => setIssues(null)} />}
    </div>
  )
}

export default function Claims({ pageList, onAssess, onAction }) {
  const [generating, setGenerating] = useState(false)
  const [menu, setMenu] = useState('All Claims')
  const [status, setStatus] = useState('All')
  const [payer, setPayer] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  if (generating) return <Generate onAssess={onAssess} onDone={() => setGenerating(false)} onSubmit={(s) => onAction?.('Submit Claims', s)} />

  const has = (text, q) => text.toLowerCase().includes(q.trim().toLowerCase())
  // demo: walang pasyente ang bawat claim kaya claim number muna ang hinahanap sa pangalawang search
  const rows = menu !== 'All Claims' && menu !== 'Rejected Claims' ? [] : CLAIMS.filter((c) =>
    (menu !== 'Rejected Claims' || c.status === 'Rejected') && (status === 'All' || c.status === status) && has(PAYER, payer) && has(c.id, query))
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PAGE_SIZE
  const search = (label, value, set) => (
    <label className="cl-search"><MagnifyingGlassIcon /><input aria-label={label} placeholder={label} value={value} onChange={(e) => { set(e.target.value); setPage(1) }} /></label>
  )

  return (
    <div className="cl">
      <nav className="cl-menu" aria-label="Claims">
        <button type="button" className="cl-new" onClick={() => setGenerating(true)}><PlusCircleIcon />Generate Claims</button>
        {MENU.map(([name, Glyph]) => (
          <button type="button" key={name} className={Glyph ? '' : 'is-sub'} aria-current={menu === name ? 'page' : undefined} onClick={() => { setMenu(name); setPage(1) }}>{Glyph && <Glyph />}{name}</button>
        ))}
      </nav>

      <div className="cl-main">
        <section className="yk-card">
          <div className="cl-top">
            {search('Search payer...', payer, setPayer)}
            {search('Search patients...', query, setQuery)}
            <button type="button" aria-label="Scan QR code" onClick={() => onAction?.('Scan QR')}><QrCodeIcon /></button>
            <button type="button" aria-label="Filter by date" onClick={() => onAction?.('Filter by date')}><CalendarDaysIcon /></button>
          </div>
          <div className="yk-tabs">
            {STATUSES.map((s) => <button type="button" key={s} aria-pressed={status === s} onClick={() => { setStatus(s); setPage(1) }}>{s}</button>)}
            <button type="button" className="cl-help" aria-label="Help" onClick={() => onAction?.('Help')}><QuestionMarkCircleIcon /></button>
          </div>
        </section>

        <button type="button" className="yk-btn cl-import" onClick={() => onAction?.('Import Claims')}><ArrowDownTrayIcon />Import Claims</button>

        <section className="yk-card yk-table" aria-label="Claims list">
          <div className="yk-row yk-head cl-row"><span>Generated Claim</span><span>Total No. of Claims</span><span>Status</span><span>Submitted Date</span><span>Total Billed Amount</span><span /></div>
          {rows.slice(start, start + PAGE_SIZE).map((c) => (
            <article className="yk-row cl-row" key={c.id}>
              <div><button type="button" className="yk-link cl-id" onClick={() => onAction?.('Open claim', c)}>{c.id}</button>Batch Type: {c.type}<br />Payer: {PAYER}<br />Created Date: {day(c.created)}</div>
              <div>1</div>
              <div><span className={`cl-tag ${c.status === 'Submitted' ? 'is-sent' : ''}`}>{c.status}</span></div>
              <div>{day(c.submitted)}</div>
              <div>{peso(c.total)}</div>
              <div>{(c.status === 'Drafted' ? ['Review', 'Download ECF'] : ['Download ECF']).map((a) => <button type="button" className="yk-link" key={a} onClick={() => onAction?.(a, c)}>{a}</button>)}</div>
            </article>
          ))}
          {!rows.length && <p className="yk-empty">No claims found.</p>}
        </section>

        <footer className="yk-foot">
          <p>Showing <b>{rows.length ? start + 1 : 0}</b> to <b>{Math.min(start + PAGE_SIZE, rows.length)}</b> of <b>{rows.length}</b> results</p>
          <div className="yk-pages">
            <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeftIcon /></button>
            {pageList(current, pages).map((n, i) => <button type="button" key={i} aria-current={n === current ? 'page' : undefined} onClick={() => setPage(n)}>{n}</button>)}
            <button type="button" aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)}><ChevronRightIcon /></button>
          </div>
        </footer>
      </div>
    </div>
  )
}