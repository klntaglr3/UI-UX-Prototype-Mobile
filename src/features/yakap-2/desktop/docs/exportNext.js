import { size, tw } from './tailwind'
// Turns a rendered component into static Next.js JSX with Tailwind classes, and safely reads that JSX back.

// css property, Tailwind arbitrary property is used as is; second value = default after Tailwind preflight
const BOX = [['position', 'static'], ['flex-direction', 'row'], ['flex-wrap', 'nowrap'], ['align-items', 'normal'], ['transform', 'none'], ['appearance', 'auto'], ['vertical-align', 'baseline'], ['object-fit', 'fill'], ['border-collapse', 'separate'], ['list-style-type', 'disc'], ['align-self', 'auto'], ['justify-items', 'normal'], ['justify-self', 'auto'], ['align-content', 'normal'], ['text-overflow', 'clip'], ['top', 'auto'], ['right', 'auto'], ['bottom', 'auto'], ['left', 'auto'], ['z-index', 'auto'], ['min-width', 'auto'], ['max-width', 'none'], ['justify-content', 'normal'], ['gap', 'normal'], ['flex-grow', '0'], ['grid-column', 'auto'], ['padding', '0px'], ['margin', '0px'], ['border-radius', '0px'], ['box-shadow', 'none'], ['background-image', 'none'], ['opacity', '1'], ['overflow', 'visible'], ['text-decoration-line', 'none']]
const INHERITED = ['font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-transform', 'white-space', 'color']
const SIZED = ['input', 'select', 'textarea', 'button', 'img', 'svg']
const escape = (text) => text.replace(/[&<>"{}]/g, (c) => `&#${c.charCodeAt(0)};`)
const camel = (name) => name.replace(/[-:](\w)/g, (_, c) => c.toUpperCase())

function classes(el, s, parent, color, root) {
  const tag = el.tagName.toLowerCase()
  const list = []
  const add = (prop, value) => list.push(tw(prop, color(value)))
  const display = { block: 'block', flex: 'flex', grid: 'grid', 'inline-flex': 'inline-flex', 'inline-block': 'inline-block', inline: 'inline' }[s.display]
  list.push(display || tw('display', s.display))
  BOX.forEach(([prop, initial]) => { const v = s.getPropertyValue(prop); if (prop === 'appearance' && !SIZED.includes(tag) && tag !== 'input') return; if (v && v !== initial && v !== 'normal normal' && !(prop === 'min-width' && v === '0px') && !(/^(top|right|bottom|left)$/.test(prop) && s.position === 'static')) add(prop, v) })
  INHERITED.forEach((prop) => { const v = s.getPropertyValue(prop); if (!parent || v !== parent.getPropertyValue(prop)) add(prop, v) })
  if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') add('background-color', s.backgroundColor)
  const edges = ['top', 'right', 'bottom', 'left'].map((side) => [side, ['width', 'style', 'color'].map((k) => s.getPropertyValue(`border-${side}-${k}`)).join(' ')])
  if (edges.every(([, v]) => v === edges[0][1])) { if (!edges[0][1].startsWith('0px')) add('border', edges[0][1]) }
  else edges.forEach(([side, v]) => { if (!v.startsWith('0px')) add(`border-${side}`, v) })
  if (s.display.includes('grid')) {
    const tracks = s.gridTemplateColumns.split(' ').map(parseFloat).filter((n) => !Number.isNaN(n))
    if (tracks.length) add('grid-template-columns', tracks.map((n) => `minmax(0,${Math.round(n * 10) / 10}fr)`).join(' '))
  }
  // exact layout sizes (not affected by zoom or transforms), so nothing gets squeezed
  const width = el.offsetWidth === undefined ? el.getBoundingClientRect().width : parseFloat(s.width) + (s.boxSizing === 'border-box' ? 0 : ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((n, k) => n + parseFloat(s[k]), 0))
  const px = (n) => `${Math.round(n * 100) / 100}px`
  if (s.display !== 'inline' && width > 0) list.push(size('w', px(width)), tw('flex-shrink', root ? '0' : s.flexShrink))
  const fixed = SIZED.includes(tag) || s.overflowY !== 'visible' || s.position === 'absolute' || (el.offsetHeight <= 64 && !el.textContent.trim())
  if (fixed && s.display !== 'inline') list.push(size('h', px(el.offsetHeight ?? el.getBoundingClientRect().height)))
  // one-line text must stay on one line even if the preview font differs slightly
  if (!el.children.length && el.textContent.trim() && el.offsetHeight < parseFloat(s.lineHeight) * 1.9 + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom)) list.push('whitespace-nowrap')
  return [...new Set(list.filter(Boolean).join(' ').split(' '))].filter((c) => !(root && /^(tracking-normal|normal-case|not-italic|whitespace-normal)$/.test(c))).join(' ')
}

// ::before and ::after decorations become real spans
function pseudo(el, view, color, pad, which) {
  const s = view.getComputedStyle(el, which)
  if (!s.content || s.content === 'none' || s.content === 'normal' || s.display === 'none') return ''
  const list = [tw('display', s.display)]
  for (const prop of ['position', 'top', 'right', 'bottom', 'left', 'width', 'height', 'margin', 'padding', 'border-radius', 'background-color', 'background-image', 'border-top', 'border-bottom', 'border-left', 'border-right', 'color', 'font-size', 'font-weight', 'transform', 'box-shadow']) {
    const v = s.getPropertyValue(prop)
    if (v && !/^(auto|none|static|0px|rgba\(0, 0, 0, 0\))$/.test(v) && !(prop.startsWith('border-') && v.startsWith('0px'))) list.push(tw(prop, color(v)))
  }
  // CSS counters (the numbered nav) are written out as real numbers
  const number = () => [...el.parentElement.children].filter((c) => c.tagName === el.tagName).indexOf(el) + 1
  const text = s.content.startsWith('"') ? s.content.slice(1, -1) : s.content.startsWith('counter') ? String(number()) : ''
  return `${pad}<span className="${list.join(' ')}">${escape(text)}</span>`
}

function print(el, parent, color, pad, root) {
  if (el.nodeType === 3) {
    const text = el.textContent.replace(/\s+/g, ' ')
    if (!text.trim()) return ''
    // JSX drops spaces at line breaks, so keep the ones between words and inline tags explicitly
    return `${pad}${text.startsWith(' ') ? '{" "}' : ''}${escape(text.trim())}${text.endsWith(' ') ? '{" "}' : ''}`
  }
  if (el.nodeType !== 1 || /^(script|style|iframe)$/i.test(el.tagName)) return ''
  // demo controls of this page are not part of the component
  if (!root && el.matches('.cd-toggle, .cd-picker, .cd-expand, .cd-changes')) return ''
  const view = el.ownerDocument.defaultView
  const s = view.getComputedStyle(el)
  if (s.display === 'none' || s.visibility === 'hidden') return ''
  const kids = (base, indent) => {
    // a closed <details> shows only its summary
    const nodes = [...el.childNodes].filter((child) => el.tagName !== 'DETAILS' || el.open || child.nodeName === 'SUMMARY')
    const parts = nodes.map((child) => print(child, base, color, indent))
    if (!el.ownerSVGElement && !/^(svg|input|textarea|select|img)$/i.test(el.tagName)) parts.unshift(pseudo(el, view, color, indent, '::before')), parts.push(pseudo(el, view, color, indent, '::after'))
    return parts.filter(Boolean).join('\n')
  }
  if (s.display === 'contents') return kids(parent, pad)

  const svgChild = el.ownerSVGElement
  const tag = svgChild ? el.tagName : /^(dialog|body|html|form)$/i.test(el.tagName) ? 'div' : el.tagName.toLowerCase()
  const attrs = []
  const set = (name, value) => attrs.push(` ${name}="${escape(String(value))}"`)
  if (svgChild || tag === 'svg') {
    for (const { name, value } of el.attributes) if (!/^(class|style|id|data-|aria-|on)/.test(name)) set(camel(name), value)
    if (svgChild && !['g', 'defs'].includes(tag)) {
      // colors set from CSS must travel as attributes
      const fixed = attrs.filter((a) => !/^ (fill|stroke|strokeWidth)=/.test(a))
      attrs.splice(0, attrs.length, ...fixed)
      set('fill', color(s.fill)); set('stroke', color(s.stroke)); set('strokeWidth', s.strokeWidth)
    }
  } else {
    for (const name of ['type', 'placeholder', 'rows', 'alt', 'role', 'aria-label', 'name']) if (el.hasAttribute(name)) set(name, el.getAttribute(name))
    if (el.hasAttribute('colspan')) set('colSpan', el.getAttribute('colspan'))
    if (tag === 'img') set('src', el.src)
    if (tag === 'input' && el.checked) attrs.push(' defaultChecked')
    else if ((tag === 'input' || tag === 'textarea') && el.value && !/^(checkbox|radio|file)$/.test(el.type)) set('defaultValue', el.value)
    if (el.disabled) attrs.push(' disabled')
    if (tag === 'details' && el.open) attrs.push(' open')
    if (tag === 'option' && el.selected) attrs.push(' defaultSelected')
  }
  if (!svgChild) attrs.unshift(` className="${classes(el, s, parent, color, root)}"`)

  const open = `${pad}<${tag}${attrs.join('')}`
  if (tag === 'textarea' || tag === 'input' || tag === 'img') return `${open} />`
  const inner = kids(s, `${pad}  `)
  return inner ? `${open}>\n${inner}\n${pad}</${tag}>` : `${open} />`
}

// color(text) swaps computed rgb() values for token variables with a hex fallback
export function toNext(el, color) {
  return `export default function Component() {\n  return (\n${print(el, null, color, '    ', true)}\n  )\n}\n`
}

const TAGS = new Set('div span p h1 h2 h3 h4 h5 h6 section article aside header footer nav main ul ol li dl dt dd table thead tbody tr th td label input textarea select option button fieldset legend details summary form img a b i em strong small br hr svg g path circle rect line polyline polygon ellipse defs'.split(' '))
const RENAME = { className: 'class', colSpan: 'colspan', defaultValue: 'value', defaultChecked: 'checked', defaultSelected: 'selected' }

// parses the JSX as XML and rebuilds it from an allow list; pasted code is never executed
export function toPreview(code, doc) {
  const match = code.match(/return\s*\(\s*([\s\S]*)\)\s*;?\s*\}\s*$/)
  if (!match) return null
  const xml = match[1].replace(/<[^<>]*>/g, (tag) => tag.replace(/\s(defaultChecked|defaultSelected|disabled|open)(?=[\s/>])/g, ' $1="true"'))
  const parsed = new DOMParser().parseFromString(xml.replace(/\{" "\}/g, '\uE000'), 'application/xml')
  if (parsed.querySelector('parsererror')) return null
  const build = (node, svg) => {
    if (node.nodeType === 3) return doc.createTextNode(node.textContent.replace(/^\s*\n\s*|\s*\n\s*$/g, '').replace(/\uE000/g, ' '))
    if (node.nodeType !== 1 || /^(script|style|iframe|object|embed|link|meta)$/i.test(node.tagName)) return doc.createTextNode('')
    const name = TAGS.has(node.tagName) || svg ? node.tagName : 'div'
    const inSvg = svg || node.tagName === 'svg'
    const el = inSvg ? doc.createElementNS('http://www.w3.org/2000/svg', name) : doc.createElement(name)
    for (const { name, value } of node.attributes) {
      if (/^on|^href$|^formaction$|^action$/i.test(name) || (name === 'src' && !/^(https?:|data:image|blob:)/.test(value))) continue
      const html = RENAME[name] || (inSvg && name !== 'viewBox' ? name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`) : name)
      if (node.tagName === 'textarea' && name === 'defaultValue') el.textContent = value
      else el.setAttribute(html, value)
    }
    node.childNodes.forEach((child) => el.appendChild(build(child, inSvg)))
    return el
  }
  const root = build(parsed.documentElement, false)
  return root.nodeType === 1 ? root : null
}