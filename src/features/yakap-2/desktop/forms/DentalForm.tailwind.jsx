import { useState } from 'react'
import { ChevronDownIcon, PlusIcon } from '@heroicons/react/20/solid'
import { TrashIcon } from '@heroicons/react/24/outline'
import { CheckIcon } from '@solar-icons/react/bold/check'
import { Radios, Text } from '../components/NoteFields'
import './OptometryForm.css'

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
function ToothChart({ name, codes, lowerTemp }) {
  const [brush, setBrush] = useState(codes[0][0])
  const [marks, setMarks] = useState({})
  const [temporary, setTemporary] = useState(false)
  const tap = (tooth, temp) => {
    const code = temp && lowerTemp ? brush.toLowerCase() : brush
    setMarks((m) => ({ ...m, [tooth]: m[tooth] === code ? '' : code }))
  }
  const marked = (set) => SETS[set].flat().filter((t) => marks[t]).length

  const arch = (set) => (
    <details className="group/set rounded-lg border border-solid border-slate-300 bg-white shadow-sm open:border-cyan-500" open>
      <summary className="flex min-h-[42px] cursor-pointer list-none items-center gap-3 px-3 text-base font-normal text-slate-800 [&::-webkit-details-marker]:hidden">
        <span className="flex-1">{set === 'permanent' ? 'Permanent teeth' : 'Temporary teeth'}</span>
        {marked(set) > 0 && <em className="rounded-md bg-cyan-50 px-2 py-0.5 text-xs not-italic text-cyan-800">{marked(set)} marked</em>}
        <ChevronDownIcon className="group-open/set:rotate-180" aria-hidden="true" />
      </summary>
      <div className="overflow-x-auto border-0 border-t border-solid border-slate-200 px-3 pb-4 pt-1">
        {SETS[set].map((teeth, lower) => (
          <div className={`flex min-w-max justify-center gap-0.5 ${lower ? 'mt-3 border-0 border-t border-dashed border-slate-200 pt-3' : ''}`} key={lower} role="group" aria-label={`${lower ? 'Lower' : 'Upper'} ${set} teeth`}>
            {teeth.map((t) => (
              <button type="button" key={t}
                className="group !flex !max-w-14 !flex-[1_0_36px] !flex-col !items-center !gap-1 !rounded-lg !border-0 !bg-transparent !px-0 !py-1.5 hover:!bg-slate-50" data-marked={marks[t] ? true : undefined}
                aria-label={`Tooth ${t}: ${marks[t] || 'blank'}`} onClick={() => tap(t, set === 'temporary')}>
                <small className={`text-[11px] leading-3.5 text-slate-500 ${lower ? 'order-1' : ''}`}>{t}</small>
                <svg viewBox="0 0 40 56" aria-hidden="true"
                  className={`!h-14 !w-full !max-w-10 overflow-visible fill-white stroke-slate-300 stroke-[1.5] group-hover:stroke-cyan-400 group-data-[marked]:fill-cyan-100 group-data-[marked]:stroke-cyan-600 ${lower ? 'drop-shadow-[0_3px_4px_rgb(15_23_42/0.14)]' : '-scale-y-100 drop-shadow-[0_-3px_4px_rgb(15_23_42/0.14)]'}`}><path d={shape(t, set === 'temporary')} /></svg>
                <b className="min-h-5 text-sm leading-5 text-cyan-800">{show(marks[t])}</b>
              </button>
            ))}
          </div>
        ))}
      </div>
    </details>
  )

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Legend: pick a code, then tap a tooth">
        {codes.map(([code, label]) => (
          <button type="button" key={code} className="!flex !min-h-11 !items-center !gap-2 !rounded-lg !border !border-solid !border-slate-300 !bg-white !px-3 !py-1 !text-sm !text-slate-700 aria-pressed:!border-cyan-500 aria-pressed:!bg-cyan-50 aria-pressed:!text-cyan-900" aria-pressed={brush === code} onClick={() => setBrush(code)}><b>{show(code)}</b>{label}</button>
        ))}
      </div>
      <p className="nm-hint">Pick a code, then tap a tooth. Tap again to clear.</p>
      {arch('permanent')}
      {temporary && arch('temporary')}
      {!temporary && <button type="button" className="nm-btn" onClick={() => setTemporary(true)}><PlusIcon />Add Temporary Teeth</button>}
      {/* only removable while empty, so no answers are lost */}
      {temporary && !marked('temporary') && <button type="button" className="nm-btn" onClick={() => setTemporary(false)}><TrashIcon />Remove Temporary Teeth</button>}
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
      <div className="max-w-80"><Text label="Examination Date" name={`${name} date`} type="date" /></div>
      <h4 className="!mb-0 !mt-2 text-[15px] !text-slate-700">A. Present or Absent</h4>
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
        {STATUS.map((s) => <Radios key={s} label={s} name={`${name} ${s}`} options={['Present', 'Absent']} stacked />)}
      </div>
      <h4 className="!mb-0 !mt-2 text-[15px] !text-slate-700">B. Number of Teeth</h4>
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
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
        <div className="flex flex-col gap-4 border-0 border-b border-solid border-slate-200 pb-4" key={id}>
          {ids.length > 1 && (
            <div className="flex items-center justify-between"><b>Entry {i + 1}</b>
              <button type="button" className="or-del" aria-label={`Remove entry ${i + 1}`} onClick={() => setIds(ids.filter((x) => x !== id))}><TrashIcon /></button>
            </div>
          )}
          {children(id)}
        </div>
      ))}
      <button type="button" className="nm-btn self-end" onClick={() => setIds([...ids, Date.now()])}><PlusIcon />{addLabel}</button>
    </div>
  )
}

export default function DentalForm() {
  const [year, setYear] = useState(YEARS[0])
  return (
    <div className="or [&_[hidden]]:!hidden [&_.nm-field]:!m-0 [&_.nm-field]:min-w-0 [&_.nm-field>input]:!h-11 [&_.nm-field>input]:!w-full">
      <div className="nm-group">
        <Text label="General Medical History" name="dental history" area />
      </div>

      <Entries title="Oral Health Status" addLabel="Add Examination">
        {(id) => <Exam name={`dental-exam-${id}`} />}
      </Entries>

      <div className="nm-group">
        <h3>Oral Health Condition</h3>
        <div className="or-toggle mb-4 !grid-cols-5">
          {YEARS.map((y) => <button type="button" key={y} aria-pressed={y === year} onClick={() => setYear(y)}>Year {y}</button>)}
        </div>
        {YEARS.map((y) => (
          <div key={y} hidden={y !== year}>
            <div className="max-w-80"><Text label={`Year ${y} Date`} name={`dental year ${y} date`} type="date" /></div>
            <ToothChart name={`dental year ${y}`} codes={CONDITIONS} lowerTemp />
          </div>
        ))}
      </div>

      <Entries title="Service Monitoring" addLabel="Add Service Date">
        {(id) => (
          <>
            <div className="max-w-80"><Text label="Date" name={`dental-service-${id} date`} type="date" /></div>
            <ToothChart name={`dental-service-${id}`} codes={SERVICES} />
            <Text label="Remarks" name={`dental-service-${id} remarks`} area />
          </>
        )}
      </Entries>
    </div>
  )
}