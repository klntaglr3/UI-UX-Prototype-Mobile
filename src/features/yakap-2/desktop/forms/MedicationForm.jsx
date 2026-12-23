import { useState } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'
import { PlusIcon } from '@heroicons/react/20/solid'
import Dropdown from '../components/Dropdown'
import './OptometryForm.css'
import './MedicationForm.css'

// Halimbawa lang. Palitan ng totoong listahan ng gamot.
const MEDICINES = ['Paracetamol 500 mg tablet', 'Amoxicillin 500 mg capsule', 'Amlodipine 5 mg tablet', 'Losartan 50 mg tablet', 'Metformin 500 mg tablet', 'Cetirizine 10 mg tablet']
const ROUTES = ['Oral', 'Sublingual', 'Topical', 'Inhalation', 'Intramuscular', 'Intravenous', 'Subcutaneous', 'Rectal', 'Ophthalmic', 'Otic', 'Nasal', 'Vaginal']
// label: doses per day. 0 = type the quantity manually
const FREQUENCIES = { 'Once a day (OD)': 1, 'Twice a day (BID)': 2, '3 times a day (TID)': 3, '4 times a day (QID)': 4, 'Every 4 hours': 6, 'Every 6 hours': 4, 'Every 8 hours': 3, 'Every 12 hours': 2, 'At bedtime (HS)': 1, 'As needed (PRN)': 0 }

function Pick({ label, name, options, value, onChange }) {
  return (
    <div className="nm-field">
      <span>{label}</span>
      <Dropdown searchable label={label} name={name} placeholder="Select or Search..." options={options} value={value} onChange={onChange} />
    </div>
  )
}

function Item({ id, number, onRemove }) {
  const [v, setV] = useState(() => ({ medicine: '', route: '', intake: '', frequency: '', days: '', quantity: '', date: new Date().toLocaleDateString('en-CA') }))
  const set = (key) => (value) => setV((p) => ({ ...p, [key]: value }))
  const total = v.intake * (FREQUENCIES[v.frequency] || 0) * v.days
  const auto = total > 0 ? Math.ceil(total) : ''
  const name = (key) => `rx-${id} ${key}`
  const input = (label, key, props) => (
    <label className="nm-field"><span>{label}</span><input name={name(key)} value={v[key]} onChange={(e) => set(key)(e.target.value)} {...props} /></label>
  )

  return (
    <div className="or rx-item" role="group" aria-label={`Medicine ${number}`}>
      <div className="rx-head">
        <h4>Medicine {number}</h4>
        {onRemove && <button type="button" className="or-del" aria-label={`Remove medicine ${number}`} onClick={onRemove}><TrashIcon /></button>}
      </div>
      <Pick label="Medicine Strength/Form/Volume *" name={name('medicine')} options={MEDICINES} value={v.medicine} onChange={set('medicine')} />
      <div className="or-three">
        <Pick label="Route *" name={name('route')} options={ROUTES} value={v.route} onChange={set('route')} />
        {input('Quantity per Intake *', 'intake', { type: 'number', min: 0, step: 'any' })}
        <Pick label="Frequency *" name={name('frequency')} options={Object.keys(FREQUENCIES)} value={v.frequency} onChange={set('frequency')} />
        {input('Duration (days) *', 'days', { type: 'number', min: 1 })}
        {/* computed; can be typed over. Clear it to get the computed value back */}
        {input('Quantity *', 'quantity', { type: 'number', min: 0, value: v.quantity || auto })}
        {input('Date *', 'date', { type: 'date' })}
      </div>
    </div>
  )
}

export default function MedicationForm() {
  const [items, setItems] = useState([1])
  const remove = (id) => {
    if (window.confirm('Remove this medicine? Its answers will be cleared.')) setItems(items.filter((x) => x !== id))
  }
  return (
    <div className="or">
      <div className="nm-group">
        <h3>Instructions</h3>
        <p className="nm-hint">Quantity is computed from quantity per intake, frequency, and duration. You can type over it.</p>
        {items.map((id, i) => <Item key={id} id={id} number={i + 1} onRemove={items.length > 1 ? () => remove(id) : undefined} />)}
        <button type="button" className="nm-btn or-add" onClick={() => setItems([...items, Date.now()])}><PlusIcon />Add Medicine</button>
      </div>
    </div>
  )
}