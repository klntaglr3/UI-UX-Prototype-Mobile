import '@/features/chw/mobile/v2/pages/AddPatient.css'

export default function FormSection({ section, index, register, children }) {
  return (
    <section className="ap-card" ref={register(section.id)} aria-labelledby={`ap-h-${section.id}`} style={{ '--i': index }}>
      <header className="ap-card__head">
        <div>
          <h2 id={`ap-h-${section.id}`}>{section.title}</h2>
          <p>{section.desc}</p>
        </div>
      </header>
      <div className="ap-fields">{children}</div>
    </section>
  )
}
