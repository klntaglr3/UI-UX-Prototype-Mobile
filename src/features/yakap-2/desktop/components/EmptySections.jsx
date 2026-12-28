import { SECTIONS } from './NoteSections'

// the containers without any form, so reviewers can compare "with" and "without" content
export default function EmptySections() {
  return SECTIONS.map((name) => (
    <section data-section key={name}>
      <div className="nm-group"><h3>{name}</h3><p className="nm-hint">No content yet.</p></div>
    </section>
  ))
}