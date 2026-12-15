import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MagnifierIcon } from '@solar-icons/react/linear/magnifier'
import { SurveyCard, surveysWithRecords } from './HouseholdSurveys'
import CommunityNeedsForm from './CommunityNeedsForm'
import CommunityParticipationForm from './CommunityParticipationForm'
import DigitalReadinessForm from './DigitalReadinessForm'
import DisasterReadinessForm from './DisasterReadinessForm'
import EnvironmentalAssessmentForm from './EnvironmentalAssessmentForm'
import HouseholdNeedsForm from './HouseholdNeedsForm'
import PublicServiceForm from './PublicServiceForm'
import SocialAssistanceForm from './SocialAssistanceForm'
import './Surveys.css'

const FORMS = {
  needs: CommunityNeedsForm, community: CommunityParticipationForm, digital: DigitalReadinessForm,
  disaster: DisasterReadinessForm, environment: EnvironmentalAssessmentForm, tracker: HouseholdNeedsForm,
  service: PublicServiceForm, assistance: SocialAssistanceForm,
}
const STATUSES = ['All', 'Not Started', 'In Progress', 'Completed']
const ORDER = { 'In Progress': 0, 'Not Started': 1, Completed: 2 }

/* Surveys tab ng Household Details: kapareho ng Surveys page, bumubukas ang totoong forms */
export default function HouseholdSurveyList({ household, members }) {
  const root = useRef(null)
  const [open, setOpen] = useState(null)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('All')

  const all = surveysWithRecords(household) // nire-recompute pagbalik galing form
  const text = q.trim().toLowerCase()
  const base = all.filter((s) => !text || `${s.title} ${s.text}`.toLowerCase().includes(text))
  const list = base.filter((s) => filter === 'All' || s.status === filter).sort((a, b) => ORDER[a.status] - ORDER[b.status])
  const Form = open && FORMS[open]
  const host = Form ? root.current?.closest('.pd-screen') : null

  return (
    <div className="hs" ref={root}>
      <label className="pl-search">
        <MagnifierIcon size={20} aria-hidden="true" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search surveys..." aria-label="Search surveys" />
      </label>
      <div className="pl-chips" role="group" aria-label="Survey status">
        {STATUSES.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} className={`pl-chip${filter === f ? ' is-on' : ''}`} onClick={() => setFilter(f)}>
            {f}<span>{base.filter((s) => f === 'All' || s.status === f).length}</span>
          </button>
        ))}
      </div>

      {list.length ? (
        <ul key={filter} className="sv-items">
          {list.map((s) => <li key={s.key}><SurveyCard s={s} on onClick={() => setOpen(s.key)} /></li>)}
        </ul>
      ) : (
        <p className="pl-empty" role="status">{text ? `No results for “${q.trim()}”.` : `No ${filter.toLowerCase()} surveys.`}</p>
      )}

      {host && createPortal(<Form household={household} members={members} onClose={() => setOpen(null)} />, host)}
    </div>
  )
}