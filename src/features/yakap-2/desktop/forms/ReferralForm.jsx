import { useState } from 'react'
import Dropdown from '../components/Dropdown'
import { Condition, Text } from '../components/NoteFields'
import './OptometryForm.css'
import './ReferralForm.css'

// Ilagay dito ang totoong listahan
const SPECIALISTS = []

const PRIMARY = ['Cancer Screening', 'Optometry Services', 'Dental Services']
const CENTERS = ['Emergency Care/Services', 'TB DOTS Center', 'Animal Bite Center', 'Severe Acute Malnutrition Treatment Facility', 'Mental Health Facility', 'Physical Therapy and Rehabilitation Centers']
const PROGRAMS = [
  ['Drug Abuse Treatment and Rehabilitation Center (DATRC)', 'For further screening and management for any history of or current substance use'],
  ['Mental Health Gap Action Programme (mhGAP)-trained personnel', 'For Mental Health concerns or Traumatic Life Events'],
  ['Developmental Pediatrician (for Pediatric patients)', 'For proper assessment and management in case with Neurodevelopmental red flags'],
  ['SPED or Special Needs Education (for Pediatric School-Age patients)', 'For presence of any neurodevelopmental delay'],
  ['VAWC desk', 'For any signs of Physical abuse with trauma or injuries'],
]
const SUMMARY = ['Medical History *', 'Physical Assessment including Vital Signs *', 'Diagnosis/Impression *']

const Checks = ({ group, items }) => (
  <div className="nm-two">
    {items.map((item) => <Condition key={item} group={group} label={item} />)}
  </div>
)

export default function ReferralForm() {
  const [specialist, setSpecialist] = useState('')
  return (
    <div className="or">
      <div className="nm-group">
        <h3>Clinical Summary</h3>
        {SUMMARY.map((label) => <div key={label}><Text label={label} name={`referral ${label}`} area /></div>)}
      </div>

      <div className="nm-group">
        <h3>Refer to Specialist</h3>
        <p className="nm-hint">Select at least one referral in the sections below.</p>
        <div className="or-two">
          <div className="nm-field">
            <span>Specialist</span>
            <Dropdown searchable label="Specialist" name="referral specialist" placeholder="Select or Search..." options={SPECIALISTS} value={specialist} onChange={setSpecialist} />
          </div>
          <Text label="Other Specialist, please specify" name="referral other-specialist" />
        </div>
        <div><Text label="Reason for Referral" name="referral reason" area /></div>
      </div>

      <div className="nm-group">
        <h3>Other Primary Care Services</h3>
        <Checks group="referral-primary" items={PRIMARY} />
      </div>

      <div className="nm-group">
        <h3>Refer to Facility</h3>
        <Checks group="referral-center" items={CENTERS} />
      </div>

      <div className="nm-group">
        <h3>Programs and Specialized Care</h3>
        <div className="rf-list">
          {PROGRAMS.map(([label, note]) => (
            <div key={label}>
              <Condition group="referral-program" label={label} />
              <p className="nm-hint">{note}</p>
            </div>
          ))}
        </div>
        <div><Text label="Others, please specify" name="referral others" /></div>
      </div>
    </div>
  )
}