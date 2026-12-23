import { useState } from 'react'
import { ChevronDownIcon, ClipboardDocumentListIcon, MagnifyingGlassIcon, PlusIcon, TableCellsIcon } from '@heroicons/react/24/outline'
import { BanknotesIcon, DocumentTextIcon, PrinterIcon } from '@heroicons/react/20/solid'
import PreviewReport from './PreviewReport'
import yakapSlip from '../assets/YAKAPSLIP.pdf'
import './BillingLedger.css'

// Demo records. Ipasa ang totoong data sa `entries` prop.
export const DEMO_LEDGER = [
  { id: 1, category: 'Medication', name: 'Mefenamic Acid 250 mg capsule', billed: 6002.28, paid: 0, adjustment: 0, notes: 'Dispensed by Pharmacy ni Juan - INV-0000000004' },
  { id: 2, category: 'Laboratory and Diagnostic', name: 'Complete Blood Count (CBC Panel)', billed: 1500, paid: 0, adjustment: 0, notes: 'Processed by Amethyst Grace' },
]
const ENCOUNTERS = [
  '2026-11-04 - Gastrostomy tube Replacement', '2026-11-03 - New Patient', '2026-11-03 - YAKAP FPE',
  '2026-10-28 - Gastrostomy tube Replacement', '2026-10-23 - Consultation', '2026-10-19 - New Patient',
  '2026-10-19 - J30.3 - Other allergic rhinitis(DUST ALLERGY)(EPIDERMAL ALLERGY)', '2026-10-19 - Consultation',
]
const PRINTS = ['SOA (Official)', 'Yakap Availment Slip']

const peso = (n) => `₱${n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const balance = (e) => e.billed - e.paid - e.adjustment
const sum = (list) => list.reduce((t, e) => ({
  billed: t.billed + e.billed, paid: t.paid + e.paid, adjustment: t.adjustment + e.adjustment, due: t.due + balance(e),
}), { billed: 0, paid: 0, adjustment: 0, due: 0 })
const Amounts = ({ t }) => [t.billed, t.paid, t.adjustment, t.due].map((n, i) => <td className="bl-num" key={i}>{peso(n)}</td>)

function Menu({ label, items, onPick, children, className = '', buttonClass = 'bl-btn', selected, icon: Glyph }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`bl-menu ${className}`} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button type="button" className={buttonClass} aria-label={label} aria-expanded={open} onClick={(e) => { e.currentTarget.focus(); setOpen(!open) }}>{children}<ChevronDownIcon aria-hidden="true" /></button>
      {open && (
        <div className="bl-list" onMouseDown={(e) => e.preventDefault()}>
          {items.map((item) => <button type="button" key={item} aria-current={item === selected ? 'true' : undefined} onClick={() => { setOpen(false); onPick(item) }}>{Glyph && <Glyph aria-hidden="true" />}{item}</button>)}
        </div>
      )}
    </div>
  )
}

export default function BillingLedger({ entries = [], onAction }) {
  const [view, setView] = useState('General')
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [encounter, setEncounter] = useState(ENCOUNTERS[0])
  const [closed, setClosed] = useState({})
  const [preview, setPreview] = useState(false)

  // demo: hindi pa naka-filter ang entries ayon sa encounter
  const rows = entries.filter((e) => e.category.toLowerCase().includes(query.trim().toLowerCase()))
  const groups = [...new Set(rows.map((e) => e.category))].map((name) => [name, rows.filter((e) => e.category === name)])
  const all = sum(entries)
  const shown = sum(rows)
  const insurance = 0 // palitan kapag may insurance data na

  return (
    <div className="bl">
      <div className="bl-top">
        <div className="bl-group">
          <Menu label="Add entry" items={['Charge', 'Payment', 'Adjustment']} onPick={(i) => onAction?.(`Add ${i}`)}><PlusIcon aria-hidden="true" />Add Entry</Menu>
          <button type="button" className="bl-btn" onClick={() => onAction?.('Pay Now')}><BanknotesIcon aria-hidden="true" />Pay Now</button>
        </div>
        <Menu className="bl-print" label="Print options" items={PRINTS} icon={DocumentTextIcon} onPick={(i) => (i === PRINTS[1] ? setPreview(true) : onAction?.(`Print ${i}`))}><PrinterIcon aria-hidden="true" /></Menu>
        <div className="bl-views" role="group" aria-label="Ledger view">
          {[['General', ClipboardDocumentListIcon], ['Accounting', TableCellsIcon]].map(([name, Glyph]) => (
            <button type="button" key={name} aria-pressed={view === name} onClick={() => setView(name)}><Glyph aria-hidden="true" />{name}</button>
          ))}
        </div>
      </div>

      <form className="bl-search" onSubmit={(e) => { e.preventDefault(); setQuery(draft) }}>
        <input aria-label="Search by category" placeholder="Search by category..." value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit"><MagnifyingGlassIcon aria-hidden="true" />Search</button>
        <Menu className="bl-select" buttonClass="bl-field" label={`Encounter: ${encounter}`} items={ENCOUNTERS} selected={encounter} onPick={setEncounter}><span>{encounter}</span></Menu>
      </form>

      <dl className="bl-totals">
        {[['Total Charges', all.billed], ['Total Payments', all.paid], ['Insurance Balance', insurance], ['Total Balance', all.due]].map(([label, n]) => (
          <div key={label}><dt>{label}</dt><dd>{peso(n)}</dd></div>
        ))}
      </dl>

      {view !== 'General' ? <p className="bl-empty">Accounting view has no records yet.</p> : (
        <div className="bl-table">
          <table>
            <colgroup><col style={{ width: '4.5%' }} /><col style={{ width: '38%' }} /><col span="4" style={{ width: '10%' }} /><col /></colgroup>
            <thead><tr><th aria-label="Expand" /><th>Category</th>{['Billed', 'Paid', 'Adjustment', 'Balance Due'].map((h) => <th className="bl-num" key={h}>{h}</th>)}<th>Notes</th></tr></thead>
            {groups.map(([name, list]) => (
              <tbody key={name}>
                <tr className="bl-cat">
                  <td><button type="button" className="bl-toggle" aria-label={`Toggle ${name}`} aria-expanded={!closed[name]} onClick={() => setClosed({ ...closed, [name]: !closed[name] })}><ChevronDownIcon aria-hidden="true" /></button></td>
                  <td>{name}</td><Amounts t={sum(list)} /><td />
                </tr>
                {!closed[name] && list.map((e) => (
                  <tr key={e.id}>
                    <td />
                    <td><button type="button" className="yk-link" onClick={() => onAction?.('Open entry', e)}>{e.name}</button></td>
                    <td className="bl-num">{peso(e.billed)}</td>
                    <td className="bl-num">{e.paid ? peso(e.paid) : ''}</td>
                    <td className="bl-num">{e.adjustment ? peso(e.adjustment) : ''}</td>
                    <td className="bl-num">{peso(balance(e))}</td>
                    <td>{e.notes}</td>
                  </tr>
                ))}
              </tbody>
            ))}
            {!rows.length && <tbody><tr><td colSpan="7" className="bl-empty">No entries found.</td></tr></tbody>}
            <tbody aria-hidden="true"><tr className="bl-fill"><td colSpan="7" /></tr></tbody>
            <tfoot><tr><td /><th className="bl-num">Total</th><Amounts t={shown} /><td /></tr></tfoot>
          </table>
        </div>
      )}
      {preview && <PreviewReport file={yakapSlip} filename="YAKAPSLIP.pdf" onFax={() => onAction?.('Fax YAKAP Availment Slip')} onClose={() => setPreview(false)} />}
    </div>
  )
}