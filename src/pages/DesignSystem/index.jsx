import { useEffect, useRef, useState } from 'react'
import '@/typography.css'
import './DesignSystem.css'

/* Desktop view only (1920 x 1080). Mobile and desktop sizes are written as rules in each row. */

const WEIGHT = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' }
const round = (n, d = 1) => Number(n.toFixed(d))
const range = (a, b) => (a === b ? `${a}px` : `${a}–${b}px`)
const hexOf = (h) => h // show hex with "#"

/* Colors exactly as in tokens.css: [name, hex] */
const C = {
  g900: ['Gray 900', '#111827'], c700: ['Cyan 700', '#0E7490'], g800: ['Gray 800', '#1F2937'], g700: ['Gray 700', '#374151'], g600: ['Gray 600', '#4B5563'], g500: ['Gray 500', '#6B7280'],
}

const COLOR_GROUPS = [
  {
    title: 'Gray', items: [
      ['Gray 900', '#111827', 'Titles and key values'], ['Gray 800', '#1F2937', 'Names and strong text'],
      ['Gray 700', '#374151', 'Labels and secondary text'], ['Gray 600', '#4B5563', 'Body, description and subtitle'],
      ['Gray 500', '#6B7280', 'Caption, helper text and placeholder'], ['Gray 400', '#9CA3AF', 'Disabled text and icons']]
  },
  { title: 'Slate', items: [['Slate 700', '#334155', 'Card labels'], ['Slate 500', '#64748B', 'Intro and meta text']] },
  { title: 'Cyan', items: [['Cyan 600', '#0891B2', 'Icons and focus ring'], ['Cyan 700', '#0E7490', 'Links, buttons and brand headings'], ['Cyan 800', '#155E75', 'Brand badge text']] },
  { title: 'Status', items: [['Emerald 800', '#065F46', 'Active'], ['Yellow 800', '#854D0E', 'Pending'], ['Red 600', '#E11D48', 'Error']] },
  { title: 'White', items: [['White', '#FFFFFF', 'Text on Cyan 700']] },
]

const BADGES = [
  ['Default', 'neutral', ['#F3F4F6', 'Gray 100'], ['#E5E7EB', 'Gray 200'], ['#374151', 'Gray 700']],
  ['Brand', 'brand', ['#CFFAFE', 'Cyan 100'], ['#A5F3FC', 'Cyan 200'], ['#155E75', 'Cyan 800']],
  ['Success', 'success', ['#D1FAE5', 'Emerald 100'], ['#A7F3D0', 'Emerald 200'], ['#065F46', 'Emerald 800']],
  ['Warning', 'warning', ['#FEF9C3', 'Yellow 100'], ['#FEF08A', 'Yellow 200'], ['#854D0E', 'Yellow 800']],
  ['Danger', 'danger', ['#FFE4E6', 'Red 100'], ['#FECDD3', 'Red 200'], ['#BE123C', 'Red 700']],
]

const Swatch = ({ hex }) => <i className="ds-sw" style={{ background: hex }} aria-hidden="true" />

/* ---------- One style: sample on the left, rules on the right ---------- */
function Row({ cls, token = cls.slice(2), name, use, color, alt, children }) {
  const ref = useRef(null)
  const [s, setS] = useState(null)

  useEffect(() => {
    const cs = getComputedStyle(ref.current)
    const v = (k) => parseFloat(cs.getPropertyValue(k))
    const fs = parseFloat(cs.fontSize)
    const lh = v(`--lh-${token}`)
    const m = [v(`--m1-${token}`), v(`--m2-${token}`)]
    const d = [v(`--d1-${token}`), v(`--d2-${token}`)]
    setS({
      font: cs.fontFamily.split(',')[0].replace(/["']/g, ''),
      weight: cs.fontWeight,
      ls: `${round(((cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing)) / fs) * 100)}%`,
      mSize: range(...m), dSize: range(...d),
      mPx: m[1], dPx: d[1],
      mLine: range(...m.map((n) => Math.round(n * lh))),
      dLine: range(...d.map((n) => Math.round(n * lh))),
    })
  }, [token])

  return (
    <div className="ds-row">
      <span className="ds-probe" aria-hidden="true"><span ref={ref} className={cls}>A</span></span>

      <div className="ds-row__meta">
        <span className="t-label c-gray-900">{name}</span>
        <span className="t-caption c-gray-500">{use}</span>
      </div>

<div className="ds-row__sample">
  {s && children.type === Text ? (
    <div className="ds-compare">
      {[['Mobile', s.mPx], ['Desktop', s.dPx]].map(([device, px]) => (
        <div key={device}>
          <span className="t-caption c-gray-500">{device} {px}px</span>
          <p className={cls} style={{ color: color?.[1], fontSize: px }}>{children.props.children}</p>
        </div>
      ))}
    </div>
  ) : children}
</div>

      {s && (
        <div className="ds-spec">
          <dl className="ds-kv">
            <div><dt>Font</dt><dd>{s.font}</dd></div>
            <div><dt>Weight</dt><dd>{WEIGHT[s.weight]} {s.weight}</dd></div>
            <div><dt>Color</dt><dd>{color ? <><Swatch hex={color[1]} />{color[0]} · {hexOf(color[1])}</> : '—'}</dd></div>
            {alt && <div><dt>Or</dt><dd><Swatch hex={alt[1]} />{alt[0]} · {alt[1]}</dd></div>}
            <div><dt>Letter spacing</dt><dd>{s.ls}</dd></div>
          </dl>
          <table className="ds-size">
            <thead><tr><th /><th>Size</th><th>Line height</th></tr></thead>
            <tbody>
              <tr><th>Mobile</th><td>{s.mSize}</td><td>{s.mLine}</td></tr>
              <tr><th>Desktop</th><td>{s.dSize}</td><td>{s.dLine}</td></tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const Text = ({ cls, color, children }) => <p className={cls} style={{ color: color?.[1] }}>{children}</p>

function Section({ title, note, children }) {
  return (
    <section className="ds-section">
      <header className="ds-section__head">
<h2 className="t-title c-gray-900">{title}</h2>
{note && <p className="t-body c-gray-500">{note}</p>}
      </header>
      {children}
    </section>
  )
}

function Typeface({ family, big, name, use }) {
  return (
    <div className="ds-font">
      <p className="ds-font__aa" style={{ fontFamily: family }}>{big}</p>
      <p className="t-subheader c-gray-900">{name}</p>
      <p className="t-body-sm c-gray-600">{use}</p>
      <p className="ds-weights" style={{ fontFamily: family }}>
        <span style={{ fontWeight: 500 }}>Medium 500</span>
        <span style={{ fontWeight: 600 }}>SemiBold 600</span>
        <span style={{ fontWeight: 700 }}>Bold 700</span>
      </p>
    </div>
  )
}

export default function DesignSystem() {
  return (
    <div className="ds-page">
      <div className="ds-frame ds-d">
        <div className="ds-inner">
          <header className="ds-intro">
            <span className="t-label c-cyan-700">Design System</span>
            <h1 className="t-display c-gray-900">Typography</h1>

          </header>

          <Section title="Typefaces" note="Medium, SemiBold and Bold. Regular is only for placeholder text.">
            <div className="ds-fonts">
              <Typeface family="var(--font-ui)" big="Aa" name="Inter" use="Headings, body text, labels, buttons and inputs" />
              <Typeface family="var(--font-num)" big="123" name="Plus Jakarta Sans" use="Numbers, codes and badges" />
            </div>
          </Section>

          <Section title="Headings" note="Titles and the line that supports them.">
            <Row cls="t-display" name="Display" use="Big hero text" color={C.g900}>
              <Text cls="t-display" color={C.g900}>Design systems</Text>
            </Row>
<Row cls="t-title" name="Title" use="Page title" color={C.g900} alt={C.c700}>
  <Text cls="t-title" color={C.g900}>The quick brown fox</Text>
</Row>
            <Row cls="t-heading" name="Heading" use="Section title" color={C.g900}>
              <Text cls="t-heading" color={C.g900}>The quick brown fox</Text>
            </Row>
            <Row cls="t-subheader" name="Subheader" use="Group or panel title" color={C.g900}>
              <Text cls="t-subheader" color={C.g900}>The quick brown fox</Text>
            </Row>
            <Row cls="t-card-title" name="Card Title" use="Title inside a card" color={C.g900}>
              <Text cls="t-card-title" color={C.g900}>Community Needs Assessment</Text>
            </Row>
            <Row cls="t-subtitle" name="Subtitle" use="Line under a title" color={C.g600}>
              <Text cls="t-subtitle" color={C.g600}>The quick brown fox jumps over the lazy dog</Text>
            </Row>
          </Section>

          <Section title="Body and UI text" note="Paragraphs, labels, buttons and small notes.">
            <Row cls="t-body-lg" name="Body Large" use="Intro paragraph" color={C.g600}>
              <Text cls="t-body-lg" color={C.g600}>Typography is how text is arranged so it is clear and easy to read.</Text>
            </Row>
            <Row cls="t-body" name="Body" use="Normal paragraph" color={C.g600}>
              <Text cls="t-body" color={C.g600}>Typography is how text is arranged so it is clear and easy to read.</Text>
            </Row>
            <Row cls="t-body-sm" name="Body Small" use="Lists and tables" color={C.g600}>
              <Text cls="t-body-sm" color={C.g600}>Typography is how text is arranged so it is clear and easy to read.</Text>
            </Row>
            <Row cls="t-label" name="Label" use="Name above a form field" color={C.g700}>
              <Text cls="t-label" color={C.g700}>Email address</Text>
            </Row>
            <Row cls="t-button" name="Button" use="Text inside a button" color={C.g900}>
              <Text cls="t-button" color={C.g900}>Save changes</Text>
            </Row>
            <Row cls="t-caption" name="Caption" use="Small notes and helper text" color={C.g500}>
              <Text cls="t-caption" color={C.g500}>Updated 2 minutes ago</Text>
            </Row>
          </Section>

          <Section title="Form text" note="Same look as the input fields in the app. The placeholder is the only Regular text.">
            <Row cls="t-input" name="Input" use="What the person types" color={C.g900}>
              <div className="ds-field"><span className="t-input c-gray-900">name@example.com</span></div>
            </Row>
            <Row cls="t-placeholder" token="input" name="Placeholder" use="Hint in an empty field. Italic" color={C.g500}>
              <div className="ds-field"><span className="t-placeholder">Enter your email</span></div>
            </Row>
          </Section>

          <Section title="Numbers and codes" note="Use Plus Jakarta Sans for figures, money, dates and IDs.">
            <Row cls="t-num-xl" name="Number XL" use="Biggest figure" color={C.g900}>
              <Text cls="t-num-xl" color={C.g900}>1,248</Text>
            </Row>
            <Row cls="t-num-lg" name="Number L" use="Stat on a card" color={C.g900}>
              <Text cls="t-num-lg" color={C.g900}>98.6%</Text>
            </Row>
            <Row cls="t-num-md" name="Number M" use="Value in a list or card" color={C.g900}>
              <Text cls="t-num-md" color={C.g900}>₱12,450.00</Text>
            </Row>
            <Row cls="t-num-sm" name="Number S" use="Number inside a sentence" color={C.g700}>
              <Text cls="t-num-sm" color={C.g700}>120 / 80</Text>
            </Row>
            <Row cls="t-code" name="Code" use="IDs and reference numbers" color={C.g700}>
              <Text cls="t-code" color={C.g700}>ID-2026-001284</Text>
            </Row>
          </Section>

          <Section title="Badges" note="Small status labels. Same as the tags in the app.">
            <Row cls="t-badge" name="Badge" use="Status or category">
              <div className="ds-badges">
                {BADGES.map(([label, v]) => <span key={v} className={`badge badge--${v} t-badge`}>{label}</span>)}
              </div>
            </Row>
            <div className="ds-btable" role="table">
              <div className="ds-btable__row ds-btable__head" role="row">
                {['Badge', 'Fill', 'Border', 'Text'].map((h) => <span key={h} className="t-caption c-gray-500" role="columnheader">{h}</span>)}
              </div>
              {BADGES.map(([label, v, ...cols]) => (
                <div className="ds-btable__row" key={v} role="row">
                  <span className={`badge badge--${v} t-badge`}>{label}</span>
                  {cols.map(([hex, n]) => (
                    <span key={hex} className="ds-btable__c t-code c-gray-900"><Swatch hex={hex} />{n} · {hexOf(hex)}</span>
                  ))}
                </div>
              ))}
            </div>
          </Section>

          <Section title="Text colors" note="Only colors from our palette. Copy the hex into the Figma Fill.">
            {COLOR_GROUPS.map((g) => (
              <div className="ds-cgroup" key={g.title}>
                <h3 className="t-subheader c-gray-900">{g.title}</h3>
                <div className="ds-colors">
                  {g.items.map(([name, hex, use]) => (
                    <div key={name} className="ds-ccard">
                      <i className="ds-ccard__sw" style={{ background: hex }} />
                      <span className="t-label c-gray-900">{name}</span>
                      <span className="t-code c-gray-700">{hexOf(hex)}</span>
                      <span className="t-caption c-gray-500">{use}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Section>

          <Section title="In context" note="How the styles look together. The label on the left is the style used.">
            <article className="ds-ctx">
              <div><span className="t-caption c-gray-500">Caption</span><p className="t-caption c-gray-500">Overview</p></div>
              <div><span className="t-caption c-gray-500">Title</span><h3 className="t-title c-gray-900">Clear hierarchy guides the eye</h3></div>
              <div><span className="t-caption c-gray-500">Subtitle</span><p className="t-subtitle c-gray-600">One idea per heading, one job per line.</p></div>
              <div><span className="t-caption c-gray-500">Body</span><p className="t-body c-gray-600">Body text supports the heading with short, readable lines. Numbers use a second typeface so they stand out.</p></div>
              <div>
                <span className="t-caption c-gray-500">Number L + Caption</span>
                <div className="ds-stats">
                  {[['24,560', 'Total users'], ['98.6%', 'Completion'], ['₱12,450', 'Revenue']].map(([n, l]) => (
                    <div key={l}><p className="t-num-lg c-gray-900">{n}</p><p className="t-caption c-gray-500">{l}</p></div>
                  ))}
                </div>
              </div>
              <div>
                <span className="t-caption c-gray-500">Badge + Code</span>
                <div className="ds-badges">
                  <span className="badge badge--success t-badge">Approved</span>
                  <span className="t-code c-gray-700">REF-48291</span>
                </div>
              </div>
              <div>
  <span className="t-caption c-gray-500">Card</span>
  <div className="ds-card">
    <h3 className="t-card-title c-gray-900">Community Needs Assessment</h3>
    <p className="t-body-sm c-gray-600">Identify your household’s needs</p>
    <div className="ds-card__meta">
      <span className="badge badge--neutral t-badge">Not Started</span>
      <span className="t-caption c-gray-500">12 questions</span>
    </div>
  </div>
</div>
            </article>
          </Section>
        </div>
      </div>
    </div>
  )
}