import { useState } from 'react'
import { ExclamationTriangleIcon, PrinterIcon } from '@heroicons/react/20/solid'
import ph from '../assets/ph.svg'
import useReveal from '../hooks/useReveal'
import { Radios } from './NoteFields'
import PcuModal from '../modals/PcuModal'
import { Transaction, MedicalHistory, SocialHistory, SexualHistory, ObGyne, ReviewOfSystems, Vitals } from './FpeSections'
import PhysicalExam from './PhysicalExam'
import Findings from './Findings'
import AdditionalForms from '../forms/AdditionalForms'

export const SECTIONS = ['PhilHealth Check Utility', 'YAKAP Empanelment & Agreement (MCA)', 'Transaction Details', 'Medical and Family History', 'Personal/Social History', 'Sexual and OB-Gyne History', 'Review of Systems', 'Vital Signs and Anthropometrics', 'Physical Examination', 'Additional Forms']

function Liveness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <p className="nm-warn"><ExclamationTriangleIcon /><span>The PhilHealth Liveness Check requires the Enov8tive PCU browser extension. <a href="#download" onClick={(e) => e.preventDefault()}>Download version 1.0.0 here</a> to continue.</span></p>
      <button type="button" className="nm-btn nm-btn--verify" onClick={() => setOpen(true)}><img className="nm-btn__logo" src={ph} alt="" />{open ? 'Verifying...' : 'Run Liveness Check'}</button>
      {open && <PcuModal onClose={() => setOpen(false)} />}
    </>
  )
}

// Shared by NoteModal and AssessModal
export default function NoteSections() {
  const reveal = useReveal()
  const section = (i, children) => <section data-section key={i}><h2>{SECTIONS[i]}</h2>{children}</section>
  return (
    <>
          <span ref={reveal} hidden />
          {section(0, <div className="nm-group"><Liveness /></div>)}
          {section(1, <div className="nm-group">
            <div className="nm-step">
              <h3>Print agreement slip</h3>
              <div className="nm-step__row">
                <Radios label="Language" name="language" options={['English', 'Filipino']} value="English" keep />
                <button type="button" className="nm-btn" onClick={() => window.print()}><PrinterIcon />Print Slip</button>
              </div>
            </div>
            <div className="nm-step">
              <h3>Verify patient identity</h3>
              <Liveness />
            </div>
          </div>)}
          {section(2, <Transaction />)}
          {section(3, <MedicalHistory />)}
          {section(4, <SocialHistory />)}
          {section(5, <><SexualHistory /><ObGyne /></>)}
          {section(6, <ReviewOfSystems />)}
          {section(7, <Vitals />)}
          {section(8, <><PhysicalExam /><Findings /></>)}
          {section(9, <AdditionalForms />)}
    </>
  )
}