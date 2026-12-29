import { useEffect, useRef, useState, useLayoutEffect } from 'react'
import { ExclamationTriangleIcon, InformationCircleIcon, PrinterIcon } from '@heroicons/react/20/solid'
import { Blank, Condition, Radios, RadioChip, Text } from '../components/NoteFields'
import Dropdown from '../components/Dropdown'
import FormToast from '../components/FormToast'
import { VARIANTS } from '../components/VariantPicker'
import { LabCard } from '../components/PhysicalExam'
import AdditionalForms from '../forms/AdditionalForms'
import TannerGuide from '../forms/TannerGuide'
import { ToothChart } from '../forms/DentalForm'
import { Test } from '../forms/DiagnosticResultsForm'
import sam from '../forms/SamForm.module.css'
import dental from '../forms/DentalForm.module.css'
import ph from '../assets/ph.svg'
import '../YakapDesktop.css'
import '../modals/NoteModal.css'
import '../modals/AssessModal.css'
import '../forms/OptometryForm.css'
import '../forms/AdolescentForm.css'
import '../forms/PediatricForm.css'
import '../forms/ReferralForm.css'
import '../forms/BloodPressureForm.css'
import '../forms/DiagnosticResultsForm.css'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import SpecPanel from './SpecPanel'
import smoothWheel from './smoothWheel'
import ModalContainers, { MODAL_SPECS } from './ModalContainers'
import { FormGallery, FormPatterns } from './Extras'
import './YakapComponents.css'
import { Link } from 'react-router-dom'
import VelocityBolt from '@/pages/Home/VelocityBolt'
/* ---------- Data ---------- */
const NAV = [
  ['Containers', [['variants', 'Container variants'], ['modals', 'Modal containers']]],
  ['Inputs', [['fields', 'Fields and dropdowns'], ['chips', 'Choice chips'], ['checks', 'Checkboxes'], ['toggles', 'Toggles']]],
  ['Actions', [['buttons', 'Buttons'], ['collapsible', 'Collapsible']]],
  ['Data', [['table', 'Table'], ['teeth', 'Tooth chart']]],
  ['Patterns', [['forms', 'Additional forms'], ['sample', 'Sample form'], ['patterns', 'Form patterns'], ['all-forms', 'All forms']]],
]
const CODES = [['✓', 'Sound'], ['D', 'Decayed'], ['F', 'Filled'], ['M', 'Missing'], ['Un', 'Unerupted'], ['JC', 'Jacket Crown'], ['P', 'Pontic']]
const RANGES = { Normal: '-2SD to +2SD', Overweight: '> +2SD', Underweight: '-3SD to < -2SD', 'Severely underweight': '< -3SD' }

// specs = [[label, css selector]], behavior = list of interactions
function Demo({ id, title, about, behavior, specs = [], pending, target, specsOnly, children }) {
  const stage = useRef(null)
  const [tick, setTick] = useState(0)
  const again = () => setTick((n) => n + 1)

  return (
    <section id={id}>
      <div className="cd-head"><h2>{title}</h2>{pending && <span className="cd-pending">Proposal · Pending CEO approval</span>}<p>{about}</p></div>
      <div ref={stage} className="cd-stage" onClick={again} onChange={again}>{children}</div>
      {specs.length > 0 && <SpecPanel id={id} specsOnly={specsOnly} stage={target || stage} specs={specs} behavior={behavior} tick={tick} />}
    </section>
  )
}

export default function YakapComponents() {
  const [variant, setVariant] = useState('original')
  const [active, setActive] = useState('variants')
  const [pick, setPick] = useState('')
  const [search, setSearch] = useState('')
  const [mode, setMode] = useState('Free Text')
  const [stage, setStage] = useState(0)
  const [allergy, setAllergy] = useState('')
  const [lab, setLab] = useState(true)
  const [toast, setToast] = useState(false)
  const main = useRef(null)
  const modal = useRef(null)
  const demo = (id, title, about, behavior, specs, wide) => ({ id, title, about, behavior, specs, wide })
  const answer = (e) => { if (e.target.type === 'radio') setAllergy(e.target.checked ? e.target.value : '') }
  // one section per page, like the redesign modal; hidden sections stay mounted so typed values stay
  const pages = NAV.flatMap(([, items]) => items)
  const index = pages.findIndex(([id]) => id === active)
  const go = (id) => { setActive(id); main.current.scrollTop = 0 }
  useLayoutEffect(() => {
    main.current.querySelectorAll('.am-body > section').forEach((section) => section.toggleAttribute('data-current', section.id === active))
  }, [active])

  useEffect(() => { document.title = 'Form Components' }, [])

  useEffect(() => smoothWheel(main.current), [])

  // sliding highlight: measures the selected button of the sidebar and of every toggle
  useEffect(() => {
    const root = main.current.parentElement
    const place = () => root.querySelectorAll('.cd-side, .cd-toggle').forEach((box) => {
      const on = box.querySelector('[aria-pressed=true], [aria-current]')
      if (!on) return
      const a = on.getBoundingClientRect()
      const b = box.getBoundingClientRect()
      box.style.setProperty('--x', `${a.left - b.left + box.scrollLeft - box.clientLeft}px`)
      box.style.setProperty('--y', `${a.top - b.top + box.scrollTop - box.clientTop}px`)
      box.style.setProperty('--w', `${a.width}px`)
      box.style.setProperty('--h', `${a.height}px`)
      box.dataset.pill = ''
    })
    const changes = new MutationObserver(place)
    changes.observe(root, { subtree: true, childList: true, attributeFilter: ['aria-pressed', 'aria-current'] })
    const size = new ResizeObserver(place)
    size.observe(root)
    document.fonts.ready.then(place)
    return () => { changes.disconnect(); size.disconnect() }
  }, [])

  return (
    <div className="yk cd">
      <aside className="cd-side">
        <Link className="cd-back" to="/"><ChevronLeftIcon width="18" aria-hidden="true" />All previews</Link>
        <b className="cd-brand"><VelocityBolt calm />Velocity</b>
        <h1>Form Components</h1>
        {NAV.map(([group, items]) => (
          <nav key={group} aria-label={group}>
            <h3>{group}</h3>
            {items.map(([id, label]) => <button type="button" key={id} aria-current={active === id ? 'true' : undefined} onClick={() => go(id)}>{label}</button>)}
          </nav>
        ))}
      </aside>

      <main ref={main} className="nm am cd-scope" data-variant="original">
        <Blank.Provider value={true}>
          <div className="nm-body am-body">
            <Demo {...demo('variants', 'Container variants', 'Choose a variant. Only this container changes.', [], [['Container', '.nm-group']])} variant={variant} pending>
              <div className="cd-toggle" role="group" aria-label="Container variant">
                {VARIANTS.map(([key, label]) => <button type="button" key={key} aria-pressed={key === variant} onClick={() => setVariant(key)}>{label}</button>)}
              </div>
              <div className="nm am cd-inner" data-variant={variant}>
                <div className="nm-group">
                  <h3>Card title</h3>
                  <p className="nm-hint">Subtitle that explains the card.</p>
                  <div className="nm-card">Content</div>
                </div>
              </div>
            </Demo>

            <Demo {...demo('modals', 'Modal containers', 'The full modal as a container: Original and Redesign, with or without forms.',
              ['Redesign layout applies on screens 1101px and wider.', 'The preview is a 1440 × 900 screen scaled to fit.'], MODAL_SPECS)} target={modal} pending>
              <ModalContainers target={modal} />
            </Demo>

            <Demo specsOnly {...demo('fields', 'Fields and dropdowns', 'Text, date, number, dropdown, search, and textarea.',
              ['Cyan outline on focus.', 'The number field has arrows.', 'Dropdown: arrow keys to move, Esc to close.', 'Search: filters as you type, Enter picks the first result.'],
              [['Label', '.nm-field > span'], ['Input', 'input[type=text]'], ['Dropdown', '.dd__field'], ['Textarea', 'textarea']])} wide>
              <div className="nm-group">
                <Text label="Text" name="cd-text" />
                <Text label="Date" name="cd-date" type="date" />
                <Text label="Number only" name="cd-number" type="number" />
                <div className="nm-field cd-half"><span>Dropdown</span><Dropdown label="Status" options={['Done', 'Pending']} value={pick} onChange={setPick} /></div>
                <div className="nm-field cd-half"><span>Searchable dropdown</span><Dropdown searchable label="Search tests" placeholder="Search laboratory tests..." options={['CBC with platelet', 'Urinalysis', 'Chest X-ray', 'OGTT', 'ECG']} value={search} onChange={setSearch} /></div>
                <Text label="Text area" name="cd-area" area />
              </div>
            </Demo>

            <Demo {...demo('chips', 'Choice chips', 'Single select, with remarks, title, and subtitle.',
              ['Only one can be selected; click again to clear.', 'Altered Sensorium: shows a remarks box.', 'Chips with subtitles have equal width.'],
              [['Chip', 'label.nm-opt:has(> input[type=radio])'], ['Selected', 'label.nm-opt:has(> input:checked)'], ['Subtitle', 'small']])} wide>
              <div className={`or ${sam.sam}`}>
                <div className="nm-group">
                  <Radios label="Status" name="cd-status" options={['Done', 'Not yet done', 'Deferred', 'Waived']} />
                  <fieldset className="nm-field">
                    <legend>General survey</legend>
                    <div className="nm-inline"><RadioChip name="cd-survey" value="Altered Sensorium" hint="Remarks" /></div>
                  </fieldset>
                  <div className={sam.choices}>
                    <Radios label="Interpretation" name="cd-interpretation" options={Object.keys(RANGES)} format={(o) => <><span>{o}</span><small>{RANGES[o]}</small></>} stacked />
                  </div>
                </div>
              </div>
            </Demo>

            <Demo {...demo('checks', 'Checkboxes', 'Multiple select, with specify box, subtext, and conditional field.',
              ['The whole card is clickable.', 'Others: shows a specify box.', 'Yes to food allergy: shows a follow-up field.'],
              [['Card', 'div.nm-opt'], ['Box', 'input[type=checkbox]'], ['Subtext', '.rf-list .nm-hint']])} wide>
              <div className="nm-group">
                <div className="nm-two">
                  <Condition group="cd-check" label="Hypertension" />
                  <Condition group="cd-check" label="Others" hint="Specify" />
                </div>
                <div className="rf-list">
                  <div><Condition group="cd-program" label="VAWC desk" /><p className="nm-hint">For any signs of physical abuse with trauma or injuries</p></div>
                  <div><Condition group="cd-program" label="Developmental Pediatrician" /><p className="nm-hint">For cases with neurodevelopmental red flags</p></div>
                </div>
                <div onChange={answer} onClick={answer}><Radios label="Food allergy?" name="cd-allergy" options={['No', 'Yes']} stacked /></div>
                {allergy === 'Yes' && <Text label="Specify food allergy" name="cd-allergy-specify" />}
              </div>
            </Demo>

            <Demo specsOnly {...demo('toggles', 'Toggles', 'Segmented and stage toggles.', ['Stage: click again to clear.'],
              [['Track', '.or-toggle'], ['Active', '.or-toggle button[aria-pressed=true]']])}>
              <div className="nm-group">
                <div className="or-toggle cd-half">{['Free Text', 'Upload'].map((m) => <button type="button" key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>{m}</button>)}</div>
                <div className="or-toggle ad-steps cd-half">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} aria-pressed={stage === n} onClick={() => setStage(stage === n ? 0 : n)}>{n}</button>)}</div>
              </div>
            </Demo>

            <Demo specsOnly {...demo('buttons', 'Buttons', 'Secondary, primary, with logo, and image thumbnail.',
              ['Thumbnail: click to enlarge, click again or press Esc to close.', 'Toast: disappears after 5 seconds.'],
              [['Secondary', '.nm-btn'], ['Primary', '.nm-save'], ['With logo', '.nm-btn--verify']])}>
              <div className="nm-group">
                <div className="cd-row">
                  <button type="button" className="nm-btn" onClick={() => setToast(true)}><PrinterIcon />Request eKAS</button>
                  <button type="button" className="nm-btn nm-save">Save</button>
                  <button type="button" className="nm-btn nm-btn--verify"><img className="nm-btn__logo" src={ph} alt="" />Run Liveness Check</button>
                </div>
                <TannerGuide />
              </div>
            </Demo>

            <Demo {...demo('collapsible', 'Collapsible', 'Lab card (eKAS) and result card.',
              ['Lab card: arrow or title to open, X to remove.', 'Result card: fields appear when "Done".'],
              [['Lab card', '.nm-card'], ['Lab title', '.nm-card h4'], ['Result header', '.dr-test summary']])}>
              <div className="or">
                {lab ? <LabCard name="CBC with platelet" onRemove={() => setLab(false)} /> : <button type="button" className="nm-btn" onClick={() => setLab(true)}>Restore lab card</button>}
                <Test title="Urine HCG Pregnancy Test" fields={['Result']} />
              </div>
            </Demo>

            <Demo {...demo('table', 'Table', 'Z-score reference table.', ['Below -2 is yellow, Below -3 is red.', 'Scrolls sideways on small screens.'],
              [['Header', 'th'], ['Cell', 'td']])} wide>
              <div className={`${sam.scroll} ${sam.z}`}>
                <table>
                  <thead><tr><th>Z-score</th><th>Length/Height-for-age</th><th>Weight-for-age</th></tr></thead>
                  <tbody>
                    <tr><td>Above 1</td><td></td><td>See note 2</td></tr>
                    <tr><td>Below -2</td><td>Stunted</td><td>Underweight</td></tr>
                    <tr><td>Below -3</td><td>Severely stunted</td><td>Severely underweight</td></tr>
                  </tbody>
                </table>
              </div>
            </Demo>

            <Demo pending {...demo('teeth', 'Tooth chart', 'Color-coded chips.', ['Pick a code, then tap a tooth.', 'Tap again to erase.'],
              [['Code chip', 'button[data-code]'], ['Chart set', 'details'], ['Tooth button', 'button[aria-label^="Tooth"]'], ['Tooth SVG', 'button[aria-label^="Tooth"] svg']])} wide>
              <div className={`or ${dental.dt}`}>
                <div className="nm-group"><ToothChart name="cd-teeth" codes={CODES} lowerTemp dateLabel="Date" dateName="cd-teeth-date" /></div>
              </div>
            </Demo>

            <Demo pending {...demo('forms', 'Additional forms', 'Search, tabs, and "+N more" dropdown.',
              ['Up to 4 tabs; the rest are under "+N more".', 'Undo in the toast and a confirm before removing.', 'Answers are kept when switching tabs.'],
              [['Search', '.dd__field'], ['Tab', '.af-tab'], ['Active tab', '.af-tab.is-active'], ['More', '.af-more__btn']])} wide>
              <div><AdditionalForms /></div>
            </Demo>

            <Demo {...demo('sample', 'Sample form', 'Components combined in a real layout.')} wide>
              <div className="nm-group">
                <h3>Vital signs</h3>
                <p className="nm-hint">Fill in all required fields.</p>
                <Text label="Systolic (mmHg) *" name="cd-sys" type="number" />
                <Text label="Diastolic (mmHg) *" name="cd-dia" type="number" />
                <Text label="Temperature (°C) *" name="cd-temp" type="number" />
                <Radios label="Patient group" name="cd-group" options={['Adult', 'Pediatric']} />
                <Text label="Remarks" name="cd-remarks" area />
              </div>
            </Demo>

            <Demo {...demo('patterns', 'Form patterns', 'Upload, pill selector, repeatable rows, input table, and reference panel.', [],
              [['Upload zone', '.or-drop'], ['Pill', '.pe-ages button'], ['Row', '.or-row'], ['Table', '.eh-scroll'], ['Reference panel', 'details']])}>
              <FormPatterns />
            </Demo>

            <Demo {...demo('all-forms', 'All forms', 'Pick a form to preview it.', [],
              [['Card', '.nm-group'], ['Title', '.nm-group > h3'], ['Input', 'input:not([type=radio], [type=checkbox], [type=hidden])']])}>
              <FormGallery />
            </Demo>

            <nav className="cd-pager" aria-label="Pages">
              {index > 0 && <button type="button" className="nm-btn" onClick={() => go(pages[index - 1][0])}><ChevronLeftIcon aria-hidden="true" /><span><small>Previous</small><b>{pages[index - 1][1]}</b></span></button>}
              {index < pages.length - 1 && <button type="button" className="nm-btn cd-next" onClick={() => go(pages[index + 1][0])}><span><small>Next</small><b>{pages[index + 1][1]}</b></span><ChevronRightIcon aria-hidden="true" /></button>}
            </nav>
          </div>
        </Blank.Provider>
      </main>
      {toast && <FormToast message="eKAS requested" onClose={() => setToast(false)} />}
    </div>
  )
}