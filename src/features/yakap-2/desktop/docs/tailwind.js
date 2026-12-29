// Maps computed CSS to standard Tailwind v3 utilities. Brackets are used only when the scale has no match.
const PALETTE = 'slate:f8fafc f1f5f9 e2e8f0 cbd5e1 94a3b8 64748b 475569 334155 1e293b 0f172a|gray:f9fafb f3f4f6 e5e7eb d1d5db 9ca3af 6b7280 4b5563 374151 1f2937 111827|cyan:ecfeff cffafe a5f3fc 67e8f9 22d3ee 06b6d4 0891b2 0e7490 155e75 164e63|emerald:ecfdf5 d1fae5 a7f3d0 6ee7b7 34d399 10b981 059669 047857 065f46 064e3b|yellow:fefce8 fef9c3 fef08a fde047 facc15 eab308 ca8a04 a16207 854d0e 713f12|rose:fff1f2 ffe4e6 fecdd3 fda4af fb7185 f43f5e e11d48 be123c 9f1239 881337|sky:f0f9ff e0f2fe bae6fd 7dd3fc 38bdf8 0ea5e9 0284c7 0369a1 075985 0c4a6e|orange:fff7ed ffedd5 fed7aa fdba74 fb923c f97316 ea580c c2410c 9a3412 7c2d12|lime:f7fee7 ecfccb d9f99d bef264 a3e635 84cc16 65a30d 4d7c0f 3f6212 365314|purple:faf5ff f3e8ff e9d5ff d8b4fe c084fc a855f7 9333ea 7e22ce 6b21a8 581c87|pink:fdf2f8 fce7f3 fbcfe8 f9a8d4 f472b6 ec4899 db2777 be185d 9d174d 831843|blue:eff6ff dbeafe bfdbfe 93c5fd 60a5fa 3b82f6 2563eb 1d4ed8 1e40af 1e3a8a|amber:fffbeb fef3c7 fde68a fcd34d fbbf24 f59e0b d97706 b45309 92400e 78350f|red:fef2f2 fee2e2 fecaca fca5a5 f87171 ef4444 dc2626 b91c1c 991b1b 7f1d1d|green:f0fdf4 dcfce7 bbf7d0 86efac 4ade80 22c55e 16a34a 15803d 166534 14532d'
const COLORS = new Map([['#ffffff', 'white'], ['#000000', 'black']])
PALETTE.split('|').forEach((row) => {
  const [family, list] = row.split(':')
  list.split(' ').forEach((hex, i) => { if (!COLORS.has(`#${hex}`)) COLORS.set(`#${hex}`, `${family}-${i ? i * 100 : 50}`) })
})
const SPACE = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96]
const round = (n) => Math.round(n * 10) / 10
const raw = (v) => v.trim().replace(/_/g, '\\_').replace(/,\s+/g, ',').replace(/\s+/g, '_').replace(/"/g, "'")
export function size(prefix, value) {
  const n = parseFloat(value)
  if (Number.isNaN(n) || !/px$/.test(value)) return value === 'auto' ? `${prefix}-auto` : `${prefix}-[${raw(value)}]`
  const sign = n < 0 ? '-' : ''
  const a = Math.abs(n)
  if (Math.abs(a - 1) < 0.2) return `${sign}${prefix}-px`
  const step = SPACE.find((s) => Math.abs(s * 4 - a) < 0.3)
  return step === undefined ? `${prefix}-[${round(n)}px]` : `${sign}${prefix}-${step}`
}
function color(prefix, value) {
  const hex = value.match(/#[0-9a-fA-F]{6}/)?.[0]
  const rgb = value.match(/rgba?\(([^)]*)\)/)?.[1].split(/[\s,/]+/).filter(Boolean).map(Number)
  if (!hex && !rgb) return `${prefix}-[${raw(value)}]`
  const code = (rgb ? '#' + rgb.slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('') : hex).toLowerCase()
  const alpha = rgb?.[3] ?? 1
  return `${prefix}-${COLORS.get(code) || `[${code}]`}${alpha < 1 ? `/[${round(alpha * 100) / 100}]` : ''}`
}
// 1 to 4 values, like the CSS shorthand
function sides(p, value) {
  const [t, r = t, b = t, l = r] = value.split(' ')
  const one = (name, v) => (parseFloat(v) === 0 ? null : size(name, v))
  if (t === r && t === b && t === l) return [one(p, t)]
  if (t === b && r === l) return [one(`${p}y`, t), one(`${p}x`, r)]
  return [one(`${p}t`, t), one(`${p}r`, r), one(`${p}b`, b), one(`${p}l`, l)]
}
const RADIUS = { 2: '-sm', 4: '', 6: '-md', 8: '-lg', 12: '-xl', 16: '-2xl', 24: '-3xl' }
const radius = (p, v) => (parseFloat(v) === 0 ? null : parseFloat(v) >= 999 || v === '50%' ? `${p}-full` : RADIUS[parseFloat(v)] !== undefined ? p + RADIUS[parseFloat(v)] : `${p}-[${v}]`)
const TEXT = { 12: 'xs', 14: 'sm', 16: 'base', 18: 'lg', 20: 'xl', 24: '2xl', 30: '3xl', 36: '4xl' }
const WEIGHT = { 100: 'thin', 200: 'extralight', 300: 'light', 400: 'normal', 500: 'medium', 600: 'semibold', 700: 'bold', 800: 'extrabold', 900: 'black' }
const align = (v) => v.replace(/^flex-/, '').replace('space-', '')
const SIMPLE = {
  display: (v) => ({ none: 'hidden', block: 'block', 'list-item': 'list-item' }[v] || v),
  position: (v) => v,
  'flex-direction': (v) => ({ column: 'flex-col', 'column-reverse': 'flex-col-reverse', 'row-reverse': 'flex-row-reverse' }[v]),
  'flex-wrap': (v) => `flex-${v}`,
  'align-items': (v) => `items-${align(v)}`,
  'justify-content': (v) => `justify-${align(v)}`,
  'align-self': (v) => `self-${align(v)}`,
  'justify-items': (v) => `justify-items-${align(v)}`,
  'justify-self': (v) => `justify-self-${align(v)}`,
  'align-content': (v) => `content-${align(v)}`,
  'flex-grow': (v) => (v === '1' ? 'grow' : `grow-[${v}]`),
  'flex-shrink': (v) => (v === '1' ? null : v === '0' ? 'shrink-0' : `shrink-[${v}]`),
  'z-index': (v) => (['0', '10', '20', '30', '40', '50'].includes(v) ? `z-${v}` : `z-[${v}]`),
  'font-weight': (v) => `font-${WEIGHT[v] || `[${v}]`}`,
  'font-style': (v) => (v === 'italic' ? 'italic' : 'not-italic'),
  'text-align': (v) => `text-${{ start: 'left', end: 'right' }[v] || v}`,
  'text-transform': (v) => (v === 'none' ? 'normal-case' : v),
  'white-space': (v) => `whitespace-${v}`,
  'letter-spacing': (v) => (v === 'normal' ? 'tracking-normal' : `tracking-[${v}]`),
  'text-decoration-line': (v) => v,
  'text-overflow': (v) => (v === 'ellipsis' ? 'text-ellipsis' : null),
  overflow: (v) => { const [x, y = x] = v.split(' '); return x === y ? `overflow-${x}` : `overflow-x-${x} overflow-y-${y}` },
  opacity: (v) => (Number.isInteger(v * 20) ? `opacity-${Math.round(v * 100)}` : `opacity-[${v}]`),
  appearance: (v) => (v === 'none' ? 'appearance-none' : null),
  'vertical-align': (v) => `align-${v}`,
  'object-fit': (v) => `object-${v}`,
  'border-collapse': (v) => `border-${v}`,
  'list-style-type': (v) => (['none', 'disc', 'decimal'].includes(v) ? `list-${v}` : `list-[${v}]`),
  'grid-column': (v) => (v === '1 / -1' ? 'col-span-full' : /^span \d+( \/ (span \d+|auto))?$/.test(v) ? `col-span-${v.match(/\d+/)[0]}` : `[grid-column:${raw(v)}]`),
  'grid-template-columns': (v) => { const t = v.split(' '); return new Set(t).size === 1 ? `grid-cols-${t.length}` : `grid-cols-[${t.join('_')}]` },
  transform: (v) => (v === 'matrix(1, 0, 0, -1, 0, 0)' ? '-scale-y-100' : `[transform:${raw(v)}]`),
  'box-shadow': (v) => `shadow-[${raw(v)}]`,
  'background-image': (v) => `bg-[${raw(v)}]`,
  'font-family': (v) => (/monospace|Consolas/.test(v) ? 'font-mono' : /^"?Inter/.test(v) ? 'font-sans' : `font-['${v.split(',')[0].replace(/["']/g, '').replace(/ /g, '_')}']`),
}

export function tw(prop, value) {
  const v = value.trim()
  if (prop === 'color') return color('text', v)
  if (prop === 'background-color') return color('bg', v)
  if (prop === 'padding') return sides('p', v).filter(Boolean).join(' ')
  if (prop === 'margin') return sides('m', v).filter(Boolean).join(' ')
  if (prop === 'gap') { const [y, x = y] = v.split(' '); return y === x ? size('gap', y) : `${size('gap-y', y)} ${size('gap-x', x)}` }
  if (['top', 'right', 'bottom', 'left'].includes(prop)) return size(prop, v)
  if (prop === 'width' || prop === 'min-width' || prop === 'max-width') return size({ width: 'w', 'min-width': 'min-w', 'max-width': 'max-w' }[prop], v)
  if (prop === 'height') return size('h', v)
  if (prop === 'font-size') return `text-${TEXT[parseFloat(v)] || `[${v}]`}`
  if (prop === 'line-height') { const n = parseFloat(v); return v === 'normal' ? 'leading-[normal]' : n % 4 === 0 && n >= 12 && n <= 40 ? `leading-${n / 4}` : `leading-[${v}]` }
  if (prop === 'border-radius') {
    const [a, b = a, c = a, d = b] = v.split(' ')
    if (a === b && a === c && a === d) return radius('rounded', a) || ''
    return [radius('rounded-tl', a), radius('rounded-tr', b), radius('rounded-br', c), radius('rounded-bl', d)].filter(Boolean).join(' ')
  }
  if ((prop === 'border' || prop.startsWith('border-')) && /^[\d.]+px /.test(v)) {
    const [, width, style, paint] = v.match(/^([\d.]+)px (\S+) (.*)$/)
    const side = prop === 'border' ? '' : `-${prop[7]}`
    const n = Math.max(1, Math.round(width))
    return [`border${side}${n === 1 ? '' : [2, 4, 8].includes(n) ? `-${n}` : `-[${n}px]`}`, style !== 'solid' && `border-${style}`, color(`border${side}`, paint)].filter(Boolean).join(' ')
  }
  const out = SIMPLE[prop]?.(v)
  return out === undefined ? `[${prop}:${raw(v)}]` : out || ''
}