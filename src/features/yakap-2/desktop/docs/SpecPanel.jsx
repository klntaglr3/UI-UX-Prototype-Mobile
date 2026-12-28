import { useEffect, useState } from 'react'
import './SpecPanel.css'

const canvas = document.createElement('canvas')
canvas.width = canvas.height = 1
const ctx = canvas.getContext('2d', { willReadFrequently: true })
function hex(color) {
  if (!CSS.supports('color', color)) return '' // e.g. stroke: none
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
  if (!a) return ''
  const code = '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()
  return a < 255 ? `${code} ${Math.round(a / 2.55)}%` : code
}

// color tokens from the :root rules of the loaded stylesheets (token.css)
let tokens
function tokenMap() {
  if (tokens) return tokens
  tokens = new Map()
  const walk = (rules) => [...rules].forEach((rule) => {
    if (rule.styleSheet) return walk(rule.styleSheet.cssRules)
    if (!rule.selectorText?.split(',').some((part) => part.trim() === ':root')) return rule.cssRules && !rule.media && walk(rule.cssRules)
    for (const name of rule.style) {
      const color = rule.style.getPropertyValue(name).trim()
      if (!name.startsWith('--') || color.startsWith('var(') || !CSS.supports('color', color)) continue
      const code = hex(color)
      // scale tokens (--cyan-50) win over aliases that share the same color
      if (code && (!tokens.has(code) || (/-\d+$/.test(name) && !/-\d+$/.test(tokens.get(code))))) tokens.set(code, name)
    }
  })
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules) } catch { /* cross-origin sheet */ }
  }
  return tokens
}

// swaps every computed rgb()/rgba() for its token; colors without a token stay as they are
const tokenize = (text) => text.replace(/rgba?\(([^)]*)\)/g, (match, args) => {
  const [r, g, b, a = 1] = args.split(/[\s,/]+/).filter(Boolean).map(Number)
  const name = tokenMap().get('#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase())
  if (!a || !name) return match
  return a < 1 ? `rgb(from var(${name}) r g b / ${Math.round(a * 100)}%)` : `var(${name})`
})

// "var(--token) · #HEX", or only the hex when there is no token
const describe = (color) => {
  const token = tokenize(color)
  return token === color ? hex(color) : `${token} · ${hex(color)}`
}

// each row: [group, label, css property, css value, shown value, swatch color]
function read(el) {
  const s = getComputedStyle(el)
  const box = el.getBoundingClientRect()
  const svg = el instanceof SVGElement
  const border = s.borderTopWidth !== '0px' && `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`
  return [
    ['Layout', 'Size', null, true, `${Math.round(box.width)} × ${Math.round(box.height)} px`],
    ['Layout', 'Display', 'display', /flex|grid/.test(s.display) && s.display],
    ['Layout', 'Direction', 'flex-direction', s.display.includes('flex') && s.flexDirection],
    ['Layout', 'Padding', 'padding', s.padding !== '0px' && s.padding],
    ['Layout', 'Gap', 'gap', s.gap !== 'normal' && s.gap],
    ['Style', 'Radius', 'border-radius', s.borderRadius !== '0px' && s.borderRadius],
    ['Style', 'Border', 'border', border, border && `${s.borderTopWidth} ${s.borderTopStyle} ${describe(s.borderTopColor)}`, s.borderTopColor],
    ['Style', 'Fill', svg ? 'fill' : 'background-color', hex(svg ? s.fill : s.backgroundColor) && (svg ? s.fill : s.backgroundColor), describe(svg ? s.fill : s.backgroundColor), svg ? s.fill : s.backgroundColor],
    ['Style', 'Gradient', 'background-image', s.backgroundImage.includes('gradient') && s.backgroundImage],
    ['Style', 'Stroke', 'stroke', svg && s.stroke, svg && describe(s.stroke), s.stroke],
    ['Style', 'Stroke width', 'stroke-width', svg && s.strokeWidth],
    ['Style', 'Shadow', 'box-shadow', s.boxShadow !== 'none' && s.boxShadow],
    ['Style', 'Filter', 'filter', s.filter !== 'none' && s.filter],
    ['Style', 'Blur', 'backdrop-filter', s.backdropFilter && s.backdropFilter !== 'none' && s.backdropFilter],
    ['Type', 'Color', 'color', !svg && s.color, describe(s.color), s.color],
    ['Type', 'Size', 'font-size', !svg && s.fontSize],
    ['Type', 'Line height', 'line-height', !svg && s.lineHeight],
    ['Type', 'Weight', 'font-weight', !svg && s.fontWeight],
  ].filter((r) => r[3]).map(([group, label, prop, raw, shown, swatch]) => [group, label, prop, typeof raw === 'string' ? tokenize(raw) : raw, shown || (typeof raw === 'string' && tokenize(raw)), swatch])
}

const className = (label) => label.toLowerCase().replace(/\W+(\w)/g, (_, c) => c.toUpperCase())
const toCss = (label, rows) => `.${className(label)} {\n${rows.filter((r) => r[2]).map((r) => `  ${r[2]}: ${r[3]};`).join('\n')}\n}`
const toTailwind = (rows) => rows.filter((r) => r[2]).map(([, , prop, value]) => {
  if (prop === 'display') return value
  if (prop === 'flex-direction') return value === 'column' ? 'flex-col' : 'flex-row'
  return `[${prop}:${value.replace(/, /g, ',').replace(/ /g, '_')}]`
}).join(' ')

// SVG markup of each tooth shape, taken from the rendered chart
function toothShapes(stage) {
  return [['Incisor', 11], ['Canine', 13], ['Premolar', 14], ['Molar', 16]].flatMap(([name, n]) => {
    const d = stage.querySelector(`button[aria-label^="Tooth ${n}:"] path`)?.getAttribute('d')
    return d ? [[name, d]] : []
  })
}

// VS Code Dark+ token colors
const T = ({ c, children }) => <span className={`tk-${c}`}>{children}</span>

// colors numbers and functions inside a value
const value = (text) => text.split(/(var\(--[\w-]+\)|rgba?\(|#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|%|s|deg)?)/).map((part, i) =>
  i % 2 ? <T key={i} c={part.startsWith('var(') ? 'prop' : part.endsWith('(') ? 'func' : 'num'}>{part}</T> : <T key={i} c="str">{part}</T>)

const CssCode = ({ code }) => code.split('\n').map((line, i) => {
  const rule = line.match(/^(\s+)([\w-]+): (.*);$/)
  if (rule) return <div key={i}>{rule[1]}<T c="prop">{rule[2]}</T>: {value(rule[3])};</div>
  return <div key={i}>{line.endsWith('{') ? <><T c="selector">{line.slice(0, -2)}</T> {'{'}</> : line}</div>
})

const TailwindCode = ({ code }) => (
  <>
    <div><T c="punct">&lt;</T><T c="tag">div</T></div>
    <div>{'  '}<T c="prop">className</T>=<T c="str">"</T></div>
    {code.split(' ').map((name, i) => <div key={i}>{'    '}<T c="str">{name}</T></div>)}
    <div>{'  '}<T c="str">"</T></div>
    <div><T c="punct">/&gt;</T></div>
  </>
)

const TABS = ['Specs', 'CSS Module', 'Tailwind']

export default function SpecPanel({ stage, specs, behavior = [], tick }) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState(TABS[0])
  const [pick, setPick] = useState(0)
  const [data, setData] = useState([])
  const [shapes, setShapes] = useState([])
  const [copied, setCopied] = useState('')

  useEffect(() => {
    if (!open) return
    // wait for transitions before measuring
    const t = setTimeout(() => {
      setData(specs.flatMap(([label, selector]) => {
        const el = stage.current.querySelector(selector)
        return el ? [[label, read(el)]] : []
      }))
      setShapes(toothShapes(stage.current))
    }, data.length ? 350 : 0) // first open: fill right away so the height animation is right
    return () => clearTimeout(t)
  }, [open, tick])

  const [label, rows] = data[pick] || data[0] || ['', []]
  const code = tab === 'Tailwind' ? toTailwind(rows) : toCss(label, rows)
  const copy = (text) => navigator.clipboard?.writeText(text).then(() => {
    setCopied(text)
    setTimeout(() => setCopied((current) => (current === text ? '' : current)), 2000)
  })
  const buttons = (list, current, onPick, cls) => (
    <div className={cls}>{list.map(([key, text]) => <button type="button" key={key} aria-pressed={key === current} onClick={() => onPick(key)}>{text}</button>)}</div>
  )

  return (
    <details className="sp" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Specs and code</summary>
      <div className="sp-body">
        {buttons(TABS.map((t) => [t, t]), tab, setTab, 'sp-tabs')}
        {data.length > 1 && buttons(data.map(([name], i) => [i, name]), pick, setPick, 'sp-parts')}
        {tab === 'Specs' ? (
          <div className="sp-groups">
            {['Layout', 'Style', 'Type'].map((group) => {
              const list = rows.filter((r) => r[0] === group)
              return list.length > 0 && (
                <section key={group}>
                  <h4>{group}</h4>
                  <dl>{list.map(([, name, , value, shown, swatch]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{swatch && shown.includes('#') && <i style={{ background: swatch }} />}{shown || value}</dd>
                    </div>
                  ))}</dl>
                </section>
              )
            })}
          </div>
        ) : (
          <div className="sp-code">
            <button type="button" className={copied === code ? 'is-copied' : undefined} onClick={() => copy(code)}>{copied === code ? '✓ Copied' : 'Copy'}</button>
            <span className="sp-file">{tab === 'Tailwind' ? 'Component.jsx' : 'Component.module.css'}</span>
            <pre>{tab === 'Tailwind' ? <TailwindCode code={code} /> : <CssCode code={code} />}</pre>
          </div>
        )}
        {shapes.length > 0 && (
          <section className="sp-shapes">
            <h4>Tooth SVG</h4>
            <p>Custom paths from the SHAPES constant in DentalForm.jsx, on a 40 × 56 viewBox. Upper teeth are flipped vertically.</p>
            <div>{shapes.map(([name, d]) => {
              const markup = `<svg viewBox="0 0 40 56"><path d="${d}" /></svg>`
              return (
                <button type="button" key={name} className={copied === markup ? 'is-copied' : undefined} onClick={() => copy(markup)}>
                  <svg viewBox="0 0 40 56" aria-hidden="true"><path d={d} /></svg>
                  {copied === markup ? '✓ Copied' : `Copy ${name}`}
                </button>
              )
            })}</div>
          </section>
        )}
        {behavior.length > 0 && <section><h4>Behavior</h4><ul>{behavior.map((b) => <li key={b}>{b}</li>)}</ul></section>}
      </div>
    </details>
  )
}