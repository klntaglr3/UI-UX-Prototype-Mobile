import { useState } from 'react'
import { ChevronDownIcon, PlusIcon } from '@heroicons/react/20/solid'
import { TrashIcon } from '@heroicons/react/24/outline'
import { CheckIcon } from '@solar-icons/react/bold/check'
import { Radios, Text } from '../components/NoteFields'
import './OptometryForm.css'
import styles from './DentalForm.module.css'

const STATUS = ['Dental Caries', 'Gingivitis/Periodontal Disease', 'Debris', 'Calculus', 'Cleft Lip/Palate', 'Others']
const PERMANENT = ['No. of permanent teeth present', 'No. of permanent sound teeth', 'No. of decayed teeth (D)', 'No. of missing teeth (M)', 'No. of filled teeth (F)']
const TEMPORARY = ['No. of temporary teeth present', 'No. of temporary sound teeth', 'No. of temporary decayed teeth (d)', 'No. of temporary filled teeth (f)']
const CONDITIONS = [['✓', 'Sound'], ['D', 'Decayed'], ['F', 'Filled'], ['M', 'Missing'], ['Un', 'Unerupted'], ['JC', 'Jacket Crown'], ['P', 'Pontic']]
const SERVICES = [['S', 'Sealant'], ['PF', 'Permanent Filling (composite, Am/ART)'], ['TF', 'Temporary Filling'], ['X', 'Extraction'], ['O', 'Others']]
const YEARS = ['I', 'II', 'III', 'IV', 'V']

// crown on top, roots below (viewBox 0 0 40 56)
const SHAPES = {
  incisor: 'M9 5Q20 2 31 5Q33 18 28 28Q25 42 22 52Q20 55 18 52Q15 42 12 28Q7 18 9 5Z',
  canine: 'M20 2Q28 8 32 13Q33 22 28 29Q25 43 21 53Q20 55 19 53Q15 43 12 29Q7 22 8 13Q12 8 20 2Z',
  premolar: 'M8 8Q13 2 20 8Q27 2 32 8Q35 19 30 29Q29 42 25 51Q23 54 22 50L20 38L18 50Q17 54 15 51Q11 42 10 29Q5 19 8 8Z',
  molar: 'M4 9Q9 2 15 7Q20 3 25 7Q31 2 36 9Q38 21 33 29Q35 42 31 52Q28 55 26 49Q24 37 20 36Q16 37 14 49Q12 55 9 52Q5 42 7 29Q2 21 4 9Z',
}
const shape = (tooth, temp) => {
  const n = tooth % 10
  if (n < 3) return SHAPES.incisor
  if (n === 3) return SHAPES.canine
  return n < 6 && !temp ? SHAPES.premolar : SHAPES.molar
}

// [upper teeth, lower teeth]
const SETS = {
  permanent: [[18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28], [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]],
  temporary: [[55, 54, 53, 52, 51, 61, 62, 63, 64, 65], [85, 84, 83, 82, 81, 71, 72, 73, 74, 75]],
}

const show = (code) => code === '✓' ? <CheckIcon aria-label="Sound" /> : code

// pick a code, then tap teeth. lowerTemp = small letters for baby teeth
export function ToothChart({ name, codes, lowerTemp, dateLabel, dateName, children }) {
  const [brush, setBrush] = useState(codes[0][0])
  const [marks, setMarks] = useState({})
  const [temporary, setTemporary] = useState(false)
  const tap = (tooth, temp) => {
    const code = temp && lowerTemp ? brush.toLowerCase() : brush
    setMarks((m) => ({ ...m, [tooth]: m[tooth] === code ? '' : code }))
  }
  const marked = (set) => SETS[set].flat().filter((t) => marks[t]).length

  const arch = (set) => (
    <details className={styles.set} open>
      <summary>
        <span>{set === 'permanent' ? 'Permanent teeth' : 'Temporary teeth'}</span>
        {marked(set) > 0 && <em>{marked(set)} marked</em>}
        <ChevronDownIcon aria-hidden="true" />
      </summary>
      <div className={styles.scroll}>
        {SETS[set].map((teeth, lower) => (
          <div className={`${styles.row} ${lower ? styles.lower : ''}`} key={lower} role="group" aria-label={`${lower ? 'Lower' : 'Upper'} ${set} teeth`}>
            {teeth.map((t) => (
              <button type="button" className={styles.tooth} key={t} data-marked={marks[t] ? true : undefined} data-code={marks[t]?.toUpperCase() || undefined}
                aria-label={`Tooth ${t}: ${marks[t] || 'blank'}`} onClick={() => tap(t, set === 'temporary')}>
                <small>{t}</small>
                <svg viewBox="0 0 40 56" aria-hidden="true"><path d={shape(t, set === 'temporary')} /></svg>
                <b>{show(marks[t])}</b>
              </button>
            ))}
          </div>
        ))}
      </div>
    </details>
  )

  return (
    <div className={styles.chart}>
      <div className={styles.toolbar}>
        <div className={styles.date}><Text label={dateLabel} name={dateName} type="date" /></div>
      <div className={styles.legend} role="group" aria-label="Legend: pick a code, then tap a tooth">
        {codes.map(([code, label]) => (
          <button type="button" key={code} aria-pressed={brush === code} data-code={code.toUpperCase()} onClick={() => setBrush(code)}><b>{show(code)}</b>{label}</button>
        ))}
      </div>
            </div>
      <p className="nm-hint">Pick a code, then tap a tooth. Tap again to clear.</p>
      {arch('permanent')}
      {temporary && arch('temporary')}
      {children}
      {!temporary && <button type="button" className={`nm-btn ${styles.cyan}`} onClick={() => setTemporary(true)}><PlusIcon />Add Temporary Teeth</button>}
      {/* only removable while empty, so no answers are lost */}
      {temporary && !marked('temporary') && <button type="button" className={`nm-btn ${styles.rose}`} onClick={() => setTemporary(false)}><TrashIcon />Remove Temporary Teeth</button>}
      {Object.entries(marks).map(([t, code]) => code && <input type="hidden" key={t} name={`${name} tooth ${t}`} value={code} />)}
    </div>
  )
}

function Exam({ name }) {
  const [n, setN] = useState({})
  const sum = (labels) => labels.some((l) => n[l]) ? labels.reduce((s, l) => s + Number(n[l] || 0), 0) : ''
  const count = (label) => (
    <label className="nm-field" key={label}><span>{label}</span>
      <input type="number" min="0" name={`${name} ${label}`} value={n[label] || ''} onChange={(e) => setN({ ...n, [label]: e.target.value })} />
    </label>
  )
  const total = (label, value) => (
    <label className="nm-field"><span>{label}</span><input className="nm-readonly" name={`${name} ${label}`} value={value} readOnly /></label>
  )

  return (
    <>
      <div className={styles.date}><Text label="Examination Date" name={`${name} date`} type="date" /></div>
      <h4>A. Present or Absent</h4>
      <div className={styles.grid}>
        {STATUS.map((s) => <Radios key={s} label={s} name={`${name} ${s}`} options={['Present', 'Absent']} stacked />)}
      </div>
      <h4>B. Number of Teeth</h4>
      <div className={styles.grid}>
        {PERMANENT.map(count)}
        {total('Total DMF teeth', sum(PERMANENT.slice(2)))}
        {TEMPORARY.map(count)}
        {total('Total Number of teeth', sum([PERMANENT[0], TEMPORARY[0]]))}
      </div>
    </>
  )
}

// add / remove dated entries. hidden, not removed, so answers stay
function Entries({ title, addLabel, children }) {
  const [ids, setIds] = useState([1])
  return (
    <div className="nm-group">
      <h3>{title}</h3>
      {ids.map((id, i) => (
        <div className={styles.entry} key={id}>
          {ids.length > 1 && (
            <div className={styles.head}><b>Entry {i + 1}</b>
              <button type="button" className={`or-del ${styles.rose}`} aria-label={`Remove entry ${i + 1}`} onClick={() => setIds(ids.filter((x) => x !== id))}><TrashIcon /></button>
            </div>
          )}
          {children(id)}
        </div>
      ))}
      <button type="button" className={`nm-btn ${styles.add} ${styles.cyan}`} onClick={() => setIds([...ids, Date.now()])}><PlusIcon />{addLabel}</button>
    </div>
  )
}

export default function DentalForm() {
  const [year, setYear] = useState(YEARS[0])
  return (
    <div className={`or ${styles.dt}`}>
      <div className="nm-group">
        <Text label="General Medical History" name="dental history" area />
      </div>

      <Entries title="Oral Health Status" addLabel="Add Examination">
        {(id) => <Exam name={`dental-exam-${id}`} />}
      </Entries>

      <div className="nm-group">
        <h3>Oral Health Condition</h3>
        <div className={`or-toggle ${styles.years}`}>
          {YEARS.map((y) => <button type="button" key={y} aria-pressed={y === year} onClick={() => setYear(y)}>Year {y}</button>)}
        </div>
        {YEARS.map((y) => (
          <div key={y} hidden={y !== year}>
            <ToothChart dateLabel={`Year ${y} Date`} dateName={`dental year ${y} date`} name={`dental year ${y}`} codes={CONDITIONS} lowerTemp />
          </div>
        ))}
      </div>

      <Entries title="Service Monitoring" addLabel="Add Service Date">
        {(id) => (
          <>    
    
            <ToothChart dateLabel="Date" dateName={`dental-service-${id} date`} name={`dental-service-${id}`} codes={SERVICES}>
              <Text label="Remarks" name={`dental-service-${id} remarks`} area />
            </ToothChart>
          </>
        )}
      </Entries>
    </div>
  )
}