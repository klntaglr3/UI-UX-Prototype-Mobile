import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import Icon from '@/features/chw/_shared/components/Icon/Icon'
import { Row } from '@/features/chw/mobile/v2/pages/Households/HouseholdList'
import { OptionSheet } from '@/features/chw/mobile/v2/pages/Households/HouseholdActions'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import '@/features/chw/mobile/v2/pages/CHW/PatientDetails.css'
import './CommunityInsights.css'

const SECTIONS = ['Overview', 'Demographics', 'Health & Social Services', 'Community Needs and Vulnerability', 'Planning and Comparison']
const PRIMARY = SECTIONS.slice(0, 3) // ang iba ay nasa "More"
const TAB_LABELS = { 'Health & Social Services': 'Health' }
/* aling KPI ang lalabas sa bawat section (index sa KPIS) */
const SECTION_KPIS = [[0, 1, 2, 3, 4], [0, 1, 4], [2, 3, 4], [1, 2, 4], [0, 2, 3]]
const FILTERS = ['All', 'Active', 'Inactive']
const PERIODS = [['Week', 'Feb 2 – 8, 2026'], ['Month', 'February 2026'], ['Year', '2026']]
/* mock data: palitan ng galing backend */
const KPIS = [['Total Population', '128,560', '↑ 2.8%', 'ok'], ['Total Households', '28,420', '↑ 3.1%', 'ok'],
  ['High Risk Households', '4,215', '↑ 6.4%', 'bad'], ['PhilHealth Enrollment Gaps', '18.7%', '↓ 1.6 pp', 'ok'],
  ['Vulnerable Residents', '9,842', '↑ 5.2%', 'bad']]
const ALERTS = [['red', '412 households have no active PhilHealth enrollment'], ['red', '3 barangays have high flood vulnerability'],
  ['rose', 'Barangay 4 has the most high-risk households'], ['orange', 'Drainage improvement recommended for Barangay 2'],
  ['yellow', 'Livelihood assistance needed in Barangay 5']]
const SEVERITY = { red: 'Urgent', rose: 'High', orange: 'Medium', yellow: 'Low' }
const CONCERNS = [['Flooding', '2,450', 48], ['Employment', '1,980', 39], ['Healthcare', '1,620', 32], ['Drainage', '1,210', 24], ['Roads', '980', 19]]
const MAPS = {
  Population: [12340, 15890, 21845, 18760, 9450, 11230, 8920, 14380, 9375, 8000],
  'Health Risk': [320, 410, 665, 665, 480, 290, 350, 520, 260, 210],
  Vulnerability: [22, 41, 58, 64, 47, 19, 33, 38, 25, 17],
}
const PRIORITIES = [['Barangay 4', '23,650', 'red'], ['Barangay 3', '21,845', 'red'], ['Barangay 5', '18,845', 'orange'], ['Barangay 7', '18,845', 'yellow']]
/* [label, count, percent, color] */
const AGES = [['Adults (18–59)', '78,230', 60.9, 'var(--emerald-500)'], ['Children (0–17)', '28,450', 22.1, 'var(--red-500)'],
  ['Seniors (60+)', '15,210', 11.8, 'var(--cyan-500)'], ['Not specified', '6,678', 5.2, 'var(--gray-300)']]

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron' // palitan ng style ng BusinessAnalyticsMap kung gusto
/* mock na pwesto ng mga barangay, palayo sa gitna ng community (degrees) */
const OFFSETS = [[-.009, .008], [0, .01], [.01, .007], [.004, .002], [-.005, .001], [-.012, -.002], [-.008, -.009], [.001, -.006], [.011, -.004], [.004, -.011]]
const UNITS = { Population: 'residents', 'Health Risk': 'high-risk households', Vulnerability: 'vulnerability score' }
const short = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)

/* show more / show less na may slide */
function Collapse({ open, children }) {
  return <div className={`ci-collapse${open ? ' is-open' : ''}`} aria-hidden={!open}><div>{children}</div></div>
}

function Card({ title, note, children }) {
  return (
    <section className="pd-block">
      <div className="pd-block__head"><h2>{title}</h2></div>
      {note && <p className="ci-note">{note}</p>}
      <div className="pd-box ci-box">{children}</div>
    </section>
  )
}

/* parehong toggle switch ng Community Intelligence */
function Toggle({ label, items, value, onChange }) {
  const i = items.indexOf(value)
  return (
    <div className="ps-scope ci-toggle">
      <div className="pl-seg hs-seg" role="tablist" aria-label={label} data-active={i}>
        <span className="pl-seg__thumb" aria-hidden="true" style={{ transform: `translateX(${i * 100}%)` }} />
        {items.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={t === value}
            className={`pl-seg__btn${t === value ? ' is-on' : ''}`} onClick={() => onChange(t)}>{t}</button>
        ))}
      </div>
    </div>
  )
}

/* parehong underline tabs ng Patient Details, may "More" */
function SectionTabs({ value, onChange, onMore }) {
  const list = useRef(null)
  const [line, setLine] = useState({ x: 0, w: 0 })
  const secondary = !PRIMARY.includes(value)
  useLayoutEffect(() => {
    const measure = () => {
      const on = list.current?.querySelector('.is-on')
      if (on) setLine({ x: on.offsetLeft, w: on.offsetWidth })
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [value])
  return (
    <div className="pd-tabs">
      <div className="pd-tabs__list" role="tablist" aria-label="Insight sections" ref={list}>
        {PRIMARY.map((s) => (
          <button key={s} type="button" role="tab" aria-selected={s === value}
            className={`pd-tab${s === value ? ' is-on' : ''}`} onClick={() => onChange(s)}>{TAB_LABELS[s] || s}</button>
        ))}
        <button type="button" role="tab" aria-selected={secondary} aria-haspopup="dialog"
          className={`pd-tab${secondary ? ' is-on' : ''}`} onClick={onMore}>More<Icon name="down" size={12} /></button>
        <span className="pd-tabs__line" aria-hidden="true" style={{ width: line.w, transform: `translateX(${line.x}px)` }} />
      </div>
    </div>
  )
}

function Kpis({ items, vs }) {
  const track = useRef(null)
  const drag = useRef(null)
  const [active, setActive] = useState(0)
  const [dragging, setDragging] = useState(false)
  const step = () => track.current.children[0].offsetWidth + 12
  const go = (i) => track.current.scrollTo({ left: i * step(), behavior: 'smooth' })
  const onScroll = () => {
    const el = track.current
    setActive(el.scrollLeft >= el.scrollWidth - el.clientWidth - 2 ? items.length - 1 : Math.round(el.scrollLeft / step()))
  }
  const down = (e) => { if (e.pointerType !== 'touch') drag.current = { x: e.clientX, left: track.current.scrollLeft } }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    if (Math.abs(e.clientX - d.x) > 4) { d.moved = true; setDragging(true); track.current.setPointerCapture(e.pointerId) }
    if (d.moved) track.current.scrollLeft = d.left - (e.clientX - d.x)
  }
  const up = () => {
    const moved = drag.current?.moved
    drag.current = null
    if (!moved) return
    setDragging(false)
    go(Math.round(track.current.scrollLeft / step()))
  }
  return (
    <div className="ci-kpi">
      <ul ref={track} className={dragging ? 'is-dragging' : ''} tabIndex={0} aria-label="Key figures. Swipe to see more"
        onScroll={onScroll} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
        {items.map(([label, value, trend, tone]) => (
          <li key={label}>
            <span>{label}</span>
            <b>{value}</b>
            <p><em className={`is-${tone}`}>{trend}</em>{vs}</p>
          </li>
        ))}
      </ul>
      <div className="ci-dots">
        {items.map(([label], i) => (
          <button key={label} type="button" aria-label={`Show ${label}`} aria-current={i === active} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  )
}

function HeatMap({ layer, center }) {
  const [sel, setSel] = useState(null)
  const box = useRef(null)
  const pins = useRef([])
  const values = MAPS[layer]
  const max = Math.max(...values)
  const ranked = values.map((v, i) => [i, v]).sort((a, b) => b[1] - a[1])
  const active = sel ?? ranked[0][0]
  const tier = (v) => (v / max > 0.7 ? 'high' : v / max > 0.45 ? 'mid' : 'low')

  useEffect(() => {
    const spots = OFFSETS.map(([x, y]) => [center[0] + x, center[1] + y])
    const bounds = spots.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(spots[0], spots[0]))
    const map = new maplibregl.Map({ container: box.current, style: MAP_STYLE, bounds, fitBoundsOptions: { padding: 36 },
      cooperativeGestures: true, attributionControl: { compact: true } })
    pins.current = spots.map((p, i) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.addEventListener('click', () => setSel(i))
      new maplibregl.Marker({ element: el }).setLngLat(p).addTo(map)
      return el
    })
    return () => map.remove()
  }, [center[0], center[1]])

  useEffect(() => {
    pins.current.forEach((el, i) => {
      /* classList para hindi mabura ang classes ng MapLibre */
      el.classList.add('ci-pin')
      el.classList.remove('is-high', 'is-mid', 'is-low')
      el.classList.add(`is-${tier(values[i])}`)
      el.classList.toggle('is-on', i === active)
      el.innerHTML = `<b>B${i + 1}</b><small>${short(values[i])}</small>`
      el.setAttribute('aria-label', `Barangay ${i + 1}: ${values[i]} ${UNITS[layer]}`)
      el.setAttribute('aria-pressed', i === active)
    })
  }, [layer, active, center[0], center[1]])

  return (
    <>
      <p className="ci-answer" aria-live="polite">
        <b>Barangay {active + 1}</b> has {values[active].toLocaleString('en-US')} {UNITS[layer]}, ranked {ranked.findIndex(([i]) => i === active) + 1} of {values.length}.
      </p>
      <div className="ci-realmap" ref={box} />
      <div className="ci-legend"><span><i className="is-high" />High</span><span><i className="is-mid" />Medium</span><span><i className="is-low" />Low</span></div>
      <ol className="ci-rank" aria-label={`Top 3 by ${layer}`}>
        {ranked.slice(0, 3).map(([i, v]) => (
          <li key={i}>
            <button type="button" aria-pressed={active === i} onClick={() => setSel(i)}>
              <span>B{i + 1}</span><i><em className={`is-${tier(v)}`} style={{ width: `${(v / max) * 100}%` }} /></i><b>{short(v)}</b>
            </button>
          </li>
        ))}
      </ol>
    </>
  )
}

function Compare() {
  const [metric, setMetric] = useState('Population')
  const rows = MAPS[metric].map((v, i) => [i, v]).sort((a, b) => b[1] - a[1])
  return (
    <>
      <Toggle label="Compare by" items={Object.keys(MAPS)} value={metric} onChange={setMetric} />
      <ol>
        {rows.map(([i, v]) => (
          <li key={i} className="ci-meter">
            <span>Barangay {i + 1}</span><p><b>{v.toLocaleString('en-US')}</b></p>
            <i aria-hidden="true"><em style={{ width: `${(v / rows[0][1]) * 100}%`, background: 'var(--cyan-600)' }} /></i>
          </li>
        ))}
      </ol>
    </>
  )
}

function Donut() {
  const [sel, setSel] = useState(null)
  let start = 0
  return (
    <div className="ci-demo">
      <div className="ci-donut">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          {AGES.map(([name, , pct, color], i) => {
            const offset = -start
            start += pct
            return <circle key={name} cx="60" cy="60" r="48" pathLength="100" stroke={color} strokeDasharray={`${pct - 1.2} ${101.2 - pct}`}
              strokeDashoffset={offset} className={sel === null || sel === i ? '' : 'is-dim'} />
          })}
        </svg>
        <p aria-live="polite"><b>{sel === null ? '128,568' : AGES[sel][1]}</b>{sel === null ? 'residents' : `${AGES[sel][2]}%`}</p>
      </div>
      <ul>
        {AGES.map(([name, n, pct, color], i) => (
          <li key={name}>
            <button type="button" aria-pressed={sel === i} onClick={() => setSel(sel === i ? null : i)}>
              <i style={{ background: color }} /><span>{name}</span><b>{n}</b><small>{pct}%</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function CommunityInsights({ community: c, onBack, onMap, onOpen }) {
  const [section, setSection] = useState(SECTIONS[0])
  const [filter, setFilter] = useState('All')
  const [allHomes, setAllHomes] = useState(false)
  const [period, setPeriod] = useState('Week')
  const [layer, setLayer] = useState('Population')
  const [allAlerts, setAllAlerts] = useState(false)
  const [allBrgy, setAllBrgy] = useState(false)
  const [stuck, setStuck] = useState(false)
  const [more, setMore] = useState(false)
  const root = useRef(null)
  const hero = useRef(null)
  const body = useRef(null)
  const all = section === SECTIONS[0]
  useLayoutEffect(() => {
    root.current.style.setProperty('--top', `${root.current.querySelector('.pl-topbar').offsetHeight}px`)
  }, [])
  const demo = section === SECTIONS[1]
  const health = section === SECTIONS[2]
  const needs = section === SECTIONS[3]
  const plan = section === SECTIONS[4]
  const homes = [...c.items].sort((a, b) => (b.status === 'Inactive') - (a.status === 'Inactive'))
    .filter((h) => filter === 'All' || (h.status === 'Inactive') === (filter === 'Inactive'))
  const kpis = SECTION_KPIS[SECTIONS.indexOf(section)].map((i) => KPIS[i])
  /* --p (0 → 1) ang lakas ng shadow habang umaakyat ang tabs */
  const onScroll = (e) => {
    const top = e.currentTarget.scrollTop
    const height = hero.current.offsetHeight - root.current.querySelector('.pl-topbar').offsetHeight
    root.current.style.setProperty('--p', Math.min(1, top / height))
    setStuck(top >= height - 2)
  }
  const choose = (s) => {
    setSection(s)
    const height = hero.current.offsetHeight - root.current.querySelector('.pl-topbar').offsetHeight
    if (body.current.scrollTop > height) body.current.scrollTo({ top: height })
  }

  return (
    <section className="ci" ref={root} aria-labelledby="ci-title">
      <header className="pl-topbar">
        <button type="button" className="pl-round" aria-label="Back" onClick={onBack}><Icon name="back" size={18} className="pl-chev" /></button>
        <h1 id="ci-title" className={`ci-title${stuck ? ' is-compact' : ''}`}><span aria-hidden={stuck}>Community Insights</span><span aria-hidden={!stuck}>{c.name}</span></h1>
        <span className="pl-topbar__spacer" aria-hidden="true" />
      </header>
      <div className="ci__scroll" ref={body} onScroll={onScroll}>
        <div className="ci-hero" ref={hero}>
          <h2>{c.name}</h2>
          <p><Icon name="pin" size={16} />{c.city}</p>
        </div>
        <SectionTabs value={section} onChange={choose} onMore={() => setMore(true)} />

        <div className="ci__body" key={section}>
        <div className="ci-period">
          <p>{PERIODS.find(([p]) => p === period)[1]}</p>
          <Toggle label="Period" items={PERIODS.map(([p]) => p)} value={period} onChange={setPeriod} />
        </div>
        <Kpis items={kpis} vs={`vs. last ${period.toLowerCase()}`} />

        {(all || health) && (
          <Card title="Priority alerts" note="Most urgent first">
            <ul>
              {ALERTS.slice(0, 3).map(([tone, text]) => (
                <li key={text} className="ci-item"><i className={`is-${tone}`} /><p><strong>{text}</strong><small>{SEVERITY[tone]}</small></p></li>
              ))}
            </ul>
            <Collapse open={allAlerts}>
              <ul>
                {ALERTS.slice(3).map(([tone, text]) => (
                <li key={text} className="ci-item"><i className={`is-${tone}`} /><p><strong>{text}</strong><small>{SEVERITY[tone]}</small></p></li>
              ))}
              </ul>
            </Collapse>
            <button type="button" className="ci-link" onClick={() => setAllAlerts(!allAlerts)}>{allAlerts ? 'Show less' : 'View all alerts'}</button>
          </Card>
        )}

        {(all || health || needs) && <Card title="Distribution and risk map" note="Tap a barangay to see its number">
          <Toggle label="Map layer" items={Object.keys(MAPS)} value={layer} onChange={setLayer} />
          <HeatMap layer={layer} center={[c.lng, c.lat]} />
          <button type="button" className="ci-link" onClick={() => onMap(c)}>View full map<Icon name="right" size={14} /></button>
        </Card>}

        {(all || needs) && (
          <Card title="Top community concerns" note="Households reporting each concern">
            <ol>
              {CONCERNS.map(([name, n, pct], i) => (
                <li key={name} className="ci-meter">
                  <span>{name}</span><p><b>{n}</b>{pct}%</p>
                  <i aria-hidden="true"><em style={{ width: `${pct * 1.75}%`, background: `var(--cyan-${[600, 500, 400, 300, 200][i]})` }} /></i>
                </li>
              ))}
            </ol>
          </Card>
        )}

        {(all || needs || plan) && (
          <Card title="Barangay priorities">
            <ul>
              {PRIORITIES.slice(0, 3).map(([name, pop, tone]) => (
                <li key={name} className="ci-item"><i className={`is-${tone}`} />
                  <p><strong>{name}</strong><small>{pop} residents · 665 high-risk households · Flooding</small></p></li>
              ))}
            </ul>
            <Collapse open={allBrgy}>
              <ul>
                {PRIORITIES.slice(3).map(([name, pop, tone]) => (
                <li key={name} className="ci-item"><i className={`is-${tone}`} />
                  <p><strong>{name}</strong><small>{pop} residents · 665 high-risk households · Flooding</small></p></li>
              ))}
              </ul>
            </Collapse>
            <button type="button" className="ci-link" onClick={() => setAllBrgy(!allBrgy)}>{allBrgy ? 'Show less' : 'View all barangays'}</button>
          </Card>
        )}

        {(all || demo) && <Card title="Demographic snapshot" note="Tap a group to highlight it"><Donut /></Card>}
        {plan && <Card title="Compare barangays" note="Highest first"><Compare /></Card>}

        {all && (
          <section className="pd-block">
            <div className="pd-block__head"><h2>Households</h2><span className="pd-count">{c.items.length}</span></div>
            <p className="ci-note">{c.name}. Inactive households are listed first.</p>
            <Toggle label="Household status" items={FILTERS} value={filter} onChange={(f) => { setFilter(f); setAllHomes(false) }} />
            {homes.length ? (
              <ul className="pl-list ci-homes" key={filter}>
                {homes.slice(0, 4).map((h, i) => <Row key={h.id} h={h} index={i} compact={false} onOpen={onOpen} />)}
              </ul>
            ) : <p className="ci-empty">No {filter.toLowerCase()} households in this barangay.</p>}
            {homes.length > 4 && (
              <>
                <Collapse open={allHomes} key={`more-${filter}`}>
                  <ul className="pl-list ci-homes">
                    {homes.slice(4).map((h, i) => <Row key={h.id} h={h} index={i} compact={false} onOpen={onOpen} />)}
                  </ul>
                </Collapse>
                <button type="button" className="ci-more" aria-expanded={allHomes} onClick={() => setAllHomes(!allHomes)}>
                  {allHomes ? 'Show less' : `Show more (${homes.length - 4})`}<Icon name="down" size={16} />
                </button>
              </>
            )}
          </section>
        )}
        </div>
      </div>
      {more && <OptionSheet title="More insights" items={SECTIONS.slice(3)} value={section} onChoose={choose} onClose={() => setMore(false)} />}
    </section>
  )
}