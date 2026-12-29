// small JSX highlighter with VS Code Dark+ colors, one div per line
const TOKEN = /("[^"]*"?|<\/?[\w.]*|\/?>|\b(?:export|default|function|return)\b|[\w-]+(?==)|[{}()])/
const kind = (t) => t[0] === '"' ? 'str' : t[0] === '<' || t.endsWith('>') ? 'tag' : /^(export|default|function|return)$/.test(t) ? 'key' : /^[{}()]$/.test(t) ? 'punct' : 'prop'

export default function CodeView({ code }) {
  return code.replace(/\n$/, '').split('\n').map((line, i) => (
    <div className="cv-line" key={i}>{line.split(TOKEN).map((part, j) => (j % 2 ? <span key={j} className={`tk-${kind(part)}`}>{part}</span> : part))}{'\n'}</div>
  ))
}