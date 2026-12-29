import { useLayoutEffect, useRef, useState } from 'react'
import { ExclamationTriangleIcon } from '@heroicons/react/20/solid'
import { Condition, Radios } from '../components/NoteFields'
import './OptometryForm.css'
import './PediatricForm.css'

const STATUS = ['Complete', 'Incomplete', 'Not Given', 'Unrecalled']
const OTHERS = 'Others'
const VACCINES = [
  ['Routine Childhood Immunization (based on EPI)', ['BCG', 'Hepatitis B Vaccine', 'Pentavalent vaccine (DPT-HiB-Hep B)', 'Inactivated Polio Vaccine', 'Oral Polio Vaccine', 'Measles Mumps Rubella Vaccine (MMR)', 'Pneumococcal Conjugate Vaccine (PCV)', 'Rotavirus', 'Inactivated Influenza Vaccine']],
  ['Immunization for Infants (>1 y/o) and School-Age Children', ['Hepatitis A Vaccine', 'Varicella', 'Typhoid', 'Japanese Encephalitis', 'Meningococcal', 'Measles-Rubella and Tetanus diphtheria (Mr-Td) or Measles only', 'Human Papillomavirus (HPV)', 'Inactivated Influenza Vaccine']],
  ['Special Risks Vaccination', ['COVID-19 vaccine', OTHERS]],
]
const TOTAL = VACCINES.reduce((n, [, list]) => n + list.length, 0)
const OVERALL = ['Complete for Age', 'Incomplete vaccination', 'Needs catch-up for vaccination', 'Unrecalled vaccination']
const DOMAINS = ['Gross Motor', 'Fine Motor', 'Language', 'Cognitive', 'Psychosocial']

// bawat edad: signs ayon sa pagkakasunod ng DOMAINS
const VISITS = [
  ['4-month', [[], ['Persistence of grasp reflex'], [], ['Not alert to mother with special interest'], ['Not smiling']]],
  ['6-month', [['Does not pull up to sit', 'Does not roll over'], ['Unable to hold a rattle'], ['Not babbling'], ['Not searching for dropped object'], ['Not laughing in playful situations']]],
  ['9-month', [['Does not sit without support'], ['Unable to hold an object in each hand'], ['Not saying “da” or “ba”'], ['No interest in peek-a-boo'], []]],
  ['12-month', [['Does not stand while holding on'], ['Absence of pincer grasp'], ['Not saying “dada” or “baba”'], ['Does not search for hidden objects'], ['Hard to console, stiffens when approached']]],
  ['15-month', [['Not walking'], ['Unable to put in or take out'], [], ['No interest in cause-and-effect games'], []]],
  ['18-month', [[], [], ['Has less than three words with meaning', 'Unable to achieve shared attention'], [], []]],
  ['2-year', [['Not climbing up or down the stairs'], ['Unable to remove socks or gloves alone', 'Unable to stack five blocks, not scribbling'], ['No two-word phrases or repetition of phrases'], ['Does not categorize similarities'], ['Kicks, bites, and screams easily and without provocation', 'Rocks back and forth in crib', 'No eye contact or engagement with other children']]],
  ['2½-year', [['Not jumping with both feet'], ['Not turning a single page of a book'], ['Not using at least one personal pronoun'], [], []]],
  ['Yearly (up to 5 yrs.)', [['Unable to stand on one foot momentarily (3)', 'Not hopping (4)'], ['Unable to stack eight blocks or draw a straight line (3)', 'Unable to stack ten blocks or copy a circle (4)', 'Unable to copy a square (4½)'], ['Speech only half understandable (3)', 'Does not understand prepositions (4)'], ['Does not know own full name (3)', 'Cannot pick shorter or longer of two lines (4)', 'Cannot count sequentially (4½)'], ['In constant motion', 'Resists discipline', 'Does not play with other children']]],
]

function Vaccine({ name, label, onAnswer }) {
  return (
    <div className="pe-row" onClick={(e) => e.target.type === 'radio' && onAnswer(name, e.target.checked)}>
      <Radios label={label} name={name} options={STATUS} stacked />
      {label === OTHERS && <input className="pe-other" name={`${name} specify`} aria-label="Other vaccine" placeholder="Not mentioned above, please specify" />}
    </div>
  )
}

// gamit din ng AdolescentForm
export function Immunization({ prefix = 'pediatric' }) {
  const [answered, setAnswered] = useState({})
  const answer = (name, on) => setAnswered((a) => ({ ...a, [name]: on }))
  const count = Object.values(answered).filter(Boolean).length

  return (
    <div className="nm-group">
      <h3>Immunization History *</h3>
      <p className="nm-hint">Select at least one that apply. If unrecalled, may administer age-appropriate vaccine as long as no contraindications are present/identified.</p>

      <p className="pe-count" role="status">{count} of {TOTAL} vaccines answered</p>
      {VACCINES.map(([group, list], i) => (
        <div key={group}>
          <h4 className="pe-title">{group}{i < 2 && ' *'}</h4>
          {i === 0 && (
            <div className="nm-two pe-overall">
              {OVERALL.map((o) => <Condition key={o} group="pedia-overall" label={o} />)}
            </div>
          )}
          {list.map((v) => <Vaccine key={v} label={v} name={`${prefix} ${group} ${v}`} onAnswer={answer} />)}
        </div>
      ))}
    </div>
  )
}

export default function PediatricForm() {
  const [age, setAge] = useState(VISITS[0][0])
  const [signs, setSigns] = useState({})
  const ages = useRef(null)

  // sinusukat ang napiling edad para doon dumulas ang highlight
  useLayoutEffect(() => {
    const box = ages.current
    const place = () => {
      const b = box.querySelector('[aria-pressed=true]')
      const at = { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight }
      Object.entries(at).forEach(([k, v]) => box.style.setProperty(`--${k}`, `${v}px`))
    }
    place()
    const watch = new ResizeObserver(place)
    watch.observe(box)
    return () => watch.disconnect()
  })

  const flagged = (visit) => Object.entries(signs).filter(([key, on]) => on && key.startsWith(`${visit}|`)).length
  const total = VISITS.reduce((n, [visit]) => n + flagged(visit), 0)
  const track = (visit) => (e) => {
    const { type, value, checked } = e.target
    if (type === 'checkbox' && value !== 'Milestone is at par with age') setSigns((s) => ({ ...s, [`${visit}|${value}`]: checked }))
  }

  return (
    <div className="or">
      <Immunization />

      <div className="nm-group">
        <h3>Developmental Milestones (Danger Signs) for Ages 0 to 5 years old</h3>
        <p className="nm-hint">Fill previous milestones from the previous age too (e.g. a 15-month old: 4 to 15 months).</p>
        <div className="or-toggle pe-ages" ref={ages}>
          {VISITS.map(([visit]) => (
            <button type="button" key={visit} aria-pressed={visit === age} onClick={() => setAge(visit)}>
              {visit}{flagged(visit) > 0 && <b>{flagged(visit)}</b>}
            </button>
          ))}
        </div>

        {/* hidden, not removed, so answers stay */}
        {VISITS.map(([visit, domains]) => (
          <div className="pe-visit" key={visit} hidden={visit !== age} onChange={track(visit)}>
            <Condition group={`${visit} par`} label="Milestone is at par with age" />
            <div className="pe-domains">
              {domains.map((list, i) => (
                <div className="pe-domain" key={DOMAINS[i]}>
                  <h4>{DOMAINS[i]}</h4>
                  <div className="pe-signs">
                    {list.map((s) => <Condition key={s} group={`${visit} ${DOMAINS[i]}`} label={s} />)}
                    {!list.length && <p className="pe-none">No danger signs listed for this age</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {total > 0 && (
          <p className="nm-warn" role="alert"><ExclamationTriangleIcon /><span>{total} danger sign(s) selected. Consider referral to a pediatric specialist for further clinical assessment.</span></p>
        )}
        <p className="pe-source">Source: Preventive Pediatric Health Care Handbook, Philippine Pediatric Society 2018</p>
      </div>
    </div>
  )
}