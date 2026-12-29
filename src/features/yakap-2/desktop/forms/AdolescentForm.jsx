import { useContext, useState } from 'react'
import { ExclamationTriangleIcon } from '@heroicons/react/20/solid'
import { Condition, PatientSex, Radios, Text, useForSex } from '../components/NoteFields'
import { Immunization } from './PediatricForm'
import './OptometryForm.css'
import './PediatricForm.css'
import './AdolescentForm.css'
import TannerGuide from './TannerGuide'
const PUBIC = ['No hair', 'Downy hair', 'Scant terminal hair', 'Terminal hair that fills the entire triangle overlying the pubic region', 'Terminal hair that extends beyond the inguinal crease onto the thigh']
const BREAST = ['No glandular breast tissue palpable', 'Breast bud palpable under the areola (1st pubertal sign in females)', 'Breast tissue palpable outside areola; no areolar development', 'Areola elevated above the contour of the breast, forming a “double scoop” appearance', 'The areolar mound recedes into a single breast contour with areolar hyperpigmentation, papillae development, and nipple protrusion']
const GENITAL = ['Testicular volume < 4 ml or long axis < 2.5 cm', '4–8 ml (or 2.5 to 3.3 cm long), 1st pubertal sign in males', '9–12 ml (or 3.4 to 4.0 cm long)', '15–20 ml (or 4.1 to 4.5 cm long)', '> 20 ml (or > 4.5 cm long)']

const STATUS = [
  ['Pag-aaral o trabaho', 'work', ['Estudyante / nag-aaral', 'Nagtratrabaho', 'Hindi nag-aaral o hindi nagtratrabaho']],
  ['Karelasyon', 'relationship', ['Walang asawa, walang karelasyon', 'May kinakasama / live-in', 'May asawa o kasal']],
  ['Kasama sa bahay', 'living', ['Naninirahan kasama ang mga magulang', 'Iba pang kasamahan sa bahay bukod sa magulang', 'Naninirahan mag-isa']],
]

const QUESTIONS = [
  'Ikaw ba ay nakakaranas ng pananakit o pananakot sa inyong tahanan/bahay?',
  'May mga pagkakataon ba na pinag-iisipan mong maglayas o umalis na ng inyong bahay?',
  'Nakaranas ka ba ng bullying na pisikal o cyber bullying sa paaralan o sa trabaho?',
  'May pagkakataon ba na seryoso mong naisip na wakasan ang iyong buhay?',
  'Naninigarilyo ka ba?',
  'Umiinom ka ba ng alak?',
  'Nakakita ka na ba ng mga ipinagbabawal na “gamot” o drugs?',
  'Ikaw ba ay nakaranas ng magkarelasyon (boyfriend/girlfriend)?',
  'Ikaw ba ay nakaranas ng makipag sex o makipagtalik?',
  'Nakaranas ka ba na ikaw ay pinilit makipag sex?',
  'Ikaw ba ay nakaranas nang mabuntis o makabuntis?',
  'Gusto mo bang magpa-counsel o komunsulta para matulungan ka?',
]
const SELF_HARM = 3

function Stage({ label, name, stages }) {
  const [stage, setStage] = useState(0)
  return (
    <fieldset className="nm-field ad-stage">
      <legend>{label}</legend>
      <div className="or-toggle ad-steps">
        {stages.map((text, i) => (
          // click ulit para matanggal
          <button type="button" key={text} aria-label={`Stage ${i + 1}: ${text}`} aria-pressed={stage === i + 1} onClick={() => setStage(stage === i + 1 ? 0 : i + 1)}>{i + 1}</button>
        ))}
      </div>
      <p className="nm-hint" aria-live="polite">{stage ? `Stage ${stage}: ${stages[stage - 1]}` : 'Select a stage to see its description'}</p>
      <input type="hidden" name={name} value={stage || ''} />
    </fieldset>
  )
}

export default function AdolescentForm({ onOpen }) {
  const { male } = useForSex()
  const female = useContext(PatientSex) === 'Female'
  const [rating, setRating] = useState('')
  const [living, setLiving] = useState('')
  const [answers, setAnswers] = useState({})
  const assessed = rating === 'Assessed (with consent/assent)'
  const yes = Object.values(answers).filter((a) => a === 'Oo').length

const track = ({ target: { type, name, value: picked, checked } }) => {
  if (type !== 'radio') return
  const value = checked ? picked : ''
    if (name === 'rapid-living') return setLiving(value)
    const n = Number(name.replace('rapid-', ''))
    if (n) setAnswers((a) => ({ ...a, [n - 1]: value }))
  }

  return (
    <div className="or">
      <Immunization prefix="adolescent" />
      <div className="nm-group nm-list ad-part" onChange={(e) => e.target.name === 'smr' && setRating(e.target.value)} onClick={(e) => e.target.name === 'smr' && setRating(e.target.checked ? e.target.value : '')}>
        <h3>Tanner Staging / Sexual Maturity Rating (SMR)</h3>
        <p className="nm-hint">If clinically indicated, ask for assent/consent and assure confidentiality. If the parent/guardian needs to step out, make sure all parties understand the procedure and the patient agrees to be examined without them.</p>
        <TannerGuide />
        <Radios label="Sexual Maturity Rating" name="smr" options={['Assessed (with consent/assent)', 'Not Assessed']} />
        {/* disabled kapag hindi assessed, para hindi masama sa submit */}
        <fieldset className="ad-smr" hidden={!assessed} disabled={!assessed}>
          <div className="or-three ad-scales">
            <Stage label="Pubic Hair" name="smr-pubic" stages={PUBIC} />
            {!male && <Stage label="Breasts (female)" name="smr-breast" stages={BREAST} />}
            {!female && <Stage label="Genital (male)" name="smr-genital" stages={GENITAL} />}
          </div>
          <Radios label="Assessment" name="smr-assessment" options={['At par with age', 'Delayed puberty (>12 years old)', 'Early puberty']} />
        </fieldset>
      </div>

      <div className="nm-group nm-list ad-part" lang="fil" onChange={track} onClick={track}>
                <h3>Rapid HEEADSSS Assessment Tool</h3>
        <p className="nm-hint" lang="en">For patients aged 10–19 only. Ask for assent and consent, and interview the patient without the parent or guardian. You may change the order of questions for the patient’s comfort.</p>
        {STATUS.map(([label, key, options]) => <Radios key={key} label={label} name={`rapid-${key}`} options={options} stacked />)}
        {living === STATUS[2][2][1] && <Text label="Sino ang kasama?" name="rapid-living-other" />}

        <p className="nm-hint">Sagutin ng tapat ang mga sumusunod na katanungan. Ang sagot ay CONFIDENTIAL.</p>
        {QUESTIONS.map((q, i) => <Radios key={q} label={`${i + 1}. ${q}`} name={`rapid-${i + 1}`} options={['Hindi', 'Oo']} stacked />)}
        <p className="pe-count" role="status" lang="en">{Object.values(answers).filter(Boolean).length} of {QUESTIONS.length} answered</p>

        {answers[SELF_HARM] === 'Oo' && (
          <p className="nm-warn" role="alert" lang="en"><ExclamationTriangleIcon /><span>Patient reports serious thoughts of ending their life. Assess immediate safety now and do not leave the patient alone until assessed.</span></p>
        )}
        {yes > 0 && (
          <div className="ad-prompt" lang="en">
            <span>{yes} “Oo” answer(s). Proceed to the full HEEADSSS questionnaire.</span>
            <button type="button" className="nm-btn" onClick={() => onOpen('HEEADSSS Assessment Form')}>Open HEEADSSS Form</button>
          </div>
        )}
      </div>    


    </div>
  )
}