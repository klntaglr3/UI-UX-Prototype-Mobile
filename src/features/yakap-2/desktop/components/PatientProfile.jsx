import { useState } from 'react'
import { CheckBadgeIcon, BellIcon } from '@heroicons/react/24/solid'
import { ClipboardDocumentIcon, EllipsisVerticalIcon, ChevronDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { PencilIcon, XMarkIcon, PlusIcon, PencilSquareIcon } from '@heroicons/react/20/solid'
import MDNotes, { DEMO_NOTES } from './MDNotes'
import BillingLedger, { DEMO_LEDGER } from './BillingLedger'
import { MiscDocuments } from './PatientUploads'
import './PatientProfile.css'

const TABS = ['Personal Information', 'Admissions', 'Insurance & Eligibility', 'Billing Ledger', 'Medical History']
const MORE = ['Pharmacies', 'Medications', 'Care Plan', 'MD Notes', 'Nurses Notes', 'Other Discipline Notes', 'MD Orders', 'Labs & Diagnostics', 'DME & Supplies', 'Referrals', 'Misc. Documents']

// One input. `locked` is the lighter read-only style until Edit is pressed.
function Box({ label, value = '', editing, locked, select, search, prefix, split, suffix, area }) {
  const Tag = area ? 'textarea' : 'input'
  const input = (text, name) => <Tag aria-label={name} defaultValue={text} readOnly={!editing} placeholder={search && !text ? 'Search...' : undefined} />
  return (
    <div className={`pf-box ${locked && !editing ? 'is-locked' : ''} ${area ? 'is-area' : ''} ${select || search ? 'is-soft' : ''}`}>
      {search && value && <MagnifyingGlassIcon />}
      {prefix && <span className="pf-prefix">{prefix}</span>}
      {input(value, label)}
      {split !== undefined && <span className="pf-split">{input(split, `${label} time`)}</span>}
      {suffix && <span className="pf-suffix">{suffix}</span>}
      {select && <span className="pf-caret"><ChevronDownIcon /></span>}
    </div>
  )
}

const Field = ({ title, span = 1, className = '', ...box }) => (
  <div className={`pf-span${span} ${className}`}>
    {title && <span className="pf-label">{title}</span>}
    <Box label={title || box.label} {...box} />
  </div>
)

const Radios = ({ title, options, value, editing, className = '' }) => (
  <fieldset className={`pf-radios ${className}`} disabled={!editing}>
    <legend>{title}</legend>
    {options.map((o) => <label key={o}><input type="radio" name={title} defaultChecked={o === value} />{o}</label>)}
  </fieldset>
)

function Form({ p, d, editing, Avatar }) {
  const [last, first] = p.name.split(', ')
  const e = { editing }
  const locked = { editing, locked: true }
  return (
    <>
      <div className="pf-grid">
        <Field title="Date / Time" value={d.date} split={d.date ? '12:00 AM' : ''} {...e} />
        <Field title="Referral Source" select locked={false} {...e} />
      </div>
      <div className="pf-grid pf-line">
        <Field title="MRN" value={p.id} {...e} />
        <div className="pf-pair"><Field title="SSS No." {...locked} /><label className="pf-check"><input type="checkbox" defaultChecked disabled={!editing} />N/A</label></div>
        <div className="pf-photo"><Avatar src={p.photo} /></div>
        <Field title="First Name" className="pf-col1" value={first} {...locked} />
        <Field title="Last Name" value={last} {...locked} />
        <div className="pf-pair"><Field title="Middle Name" {...locked} /><Field title="Suffix" select {...locked} /></div>
        <div className="pf-pair pf-col1"><Field title="Date of Birth" value={d.dob} {...locked} /><Field title="Age" value={p.born.match(/\((\d+)/)?.[1]} {...e} /></div>
        <Radios title="Sex" options={['Male', 'Female', 'Unknown']} value={p.sex} {...e} />
        <Field title="Gender" select {...e} />
        <Field title="Pronoun" select {...e} />
        <Field title="Mobile No." className="pf-tight" prefix="+63" value={d.mobile} {...e} />
        <Field title="Home No." className="pf-tight" prefix="+63" {...e} />
        <Field title="Email" className="pf-tight" value={d.email} {...locked} />
        <Radios className="pf-tight" title="Marital Status" options={['Single', 'Married', 'Divorced', 'Widowed']} value={d.marital} {...e} />
      </div>

      <h2>Address</h2>
      <div className="pf-address">
        <div className="pf-grid">
          <Field title="Type" value="Home" select {...e} />
          <Field title="Address (Street, Subdivision, Barangay)" span={2} className="pf-col1" value={p.address[0]} {...locked} />
          <Field title="City/Municipality" span={2} search value={d.city} {...e} />
          <Field title="Province" select value={d.province} {...e} />
          <Field title="Barangay" search value={d.barangay} {...e} />
          <Field title="Zip Code" search value={d.zip} {...e} />
          <Field title="Country" value="Philippines" {...locked} />
        </div>
        <em>Primary</em>
      </div>

      <h2>Body Measurement</h2>
      <div className="pf-grid"><Field title="Height" span={2} suffix="cm" {...e} /><Field title="Weight" span={2} suffix="kg" {...e} /></div>
      <h2>Ethnicity</h2>
      <div className="pf-grid"><Field label="Ethnicity" span={2} search {...e} /></div>
      <div className="pf-grid pf-languages">
        <div className="pf-span2"><h2>Spoken Languages</h2><Box label="Spoken Languages" search {...e} /></div>
        <div className="pf-span2"><h2>Written Languages</h2><Box label="Written Languages" search {...e} /></div>
      </div>
      <h2 className="pf-gap">Additional Info</h2>
      <p className="pf-note">Extend the patient profile by adding custom information and notes.</p>
      <div className="pf-grid"><Field title="Notes" span={4} area {...locked} /></div>
      <h2>Document Tracking Numbers</h2>
      <div className="pf-grid"><Field title="Session Number" span={2} value={d.session} {...locked} /></div>
    </>
  )
}

export default function PatientProfile({ patient: p, Avatar }) {
  const [tab, setTab] = useState(TABS[0])
  const [more, setMore] = useState(false)
  const [editing, setEditing] = useState(false)
  const d = p.details || {}
  const program = ['Discharged', 'Admitted'].find((t) => p.tags.includes(t))
  const choose = (t) => { setTab(t); setMore(false) }

  return (
    <div className="pf">
      <header className="pf-head">
        <div className="pf-id">
          <div className="pf-who">
            <Avatar src={p.photo} />
            <div>
              <h1>{p.name} <CheckBadgeIcon aria-label="Verified" /></h1>
              <p>{p.born.match(/\((\d+)/)?.[1]} yrs • {p.sex} • {p.born.split(' (')[0]}</p>
              <p>MRN: {p.id} <button type="button" aria-label="Copy MRN" onClick={() => navigator.clipboard?.writeText(p.id)}><ClipboardDocumentIcon /></button></p>
            </div>
          </div>
          <div className="pf-tags">
            {p.tags.includes('PWD') && <span><i />PWD <button type="button" aria-label="Edit tag"><PencilIcon /></button><button type="button" aria-label="Remove tag"><XMarkIcon /></button></span>}
            <button type="button" aria-label="Add tag"><PlusIcon /></button>
          </div>
        </div>
        <dl><dt>Program</dt><dd className={program ? 'is-program' : ''}>{program || '-'}</dd></dl>
        <dl><dt>Allergies</dt><dd className={d.allergies ? 'is-allergy' : ''}>{d.allergies || '-'}</dd></dl>
        <dl><dt>Location</dt><dd>-</dd></dl>
        <dl><dt>Encounter</dt><dd>-</dd></dl>
        <button type="button" className="pf-action" aria-label="More options"><EllipsisVerticalIcon /></button>
        <button type="button" className="pf-action pf-bell" aria-label="5 notifications"><BellIcon /><b>5</b></button>
      </header>

      <div className="pf-tabs" onKeyDown={(ev) => ev.key === 'Escape' && setMore(false)}>
        {TABS.map((t) => <button type="button" key={t} aria-pressed={t === tab} onClick={() => choose(t)}>{t}</button>)}
        <div className="pf-more" onBlur={(ev) => !ev.currentTarget.contains(ev.relatedTarget) && setMore(false)}>
          <button type="button" aria-pressed={MORE.includes(tab)} aria-expanded={more} onClick={() => setMore(!more)}>{MORE.includes(tab) ? tab : 'More...'}<ChevronDownIcon /></button>
          {more && <ul>{MORE.map((t) => <li key={t}><button type="button" aria-current={t === tab ? 'true' : undefined} onClick={() => choose(t)}>{t}</button></li>)}</ul>}
        </div>
      </div>

      <section className="pf-panel">
        {tab === 'Billing Ledger' ? <BillingLedger entries={p.details ? DEMO_LEDGER : []} /> : tab === 'MD Notes' ? <MDNotes notes={p.details ? DEMO_NOTES : []} patient={p} /> : tab === 'Misc. Documents' ? <MiscDocuments patient={p} /> : tab !== TABS[0] ? <p className="pf-empty">{tab} has no records yet.</p> : (
          <>
            <div className="pf-bar"><button type="button" onClick={() => setEditing(!editing)}><PencilSquareIcon />{editing ? 'Done' : 'Edit'}</button></div>
            <div className="pf-scroll"><Form p={p} d={d} editing={editing} Avatar={Avatar} /></div>
          </>
        )}
      </section>
    </div>
  )
}