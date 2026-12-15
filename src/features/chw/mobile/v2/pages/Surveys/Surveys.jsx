import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GlobalIcon } from '@solar-icons/react/linear/global'
import BottomNav from '@/features/chw/mobile/v2/components/BottomNav/BottomNav'
import SolarIcon from '@/features/chw/_shared/components/Icon/Icon'
import useSheetDrag from '@/features/chw/_shared/hooks/useSheetDrag'
import { ConfirmSheet, HouseholdToast } from '@/features/chw/mobile/v2/pages/Households/HouseholdCreate'
import { versionPath } from '@/registry'
import '@/features/chw/mobile/v2/pages/CHW/PatientList.css'
import '@/features/chw/mobile/v2/pages/CHW/AddPatient.css'
import '@/features/chw/mobile/v2/pages/Households/HouseholdCreate.css'
import SurveyHouseholdPicker from './SurveyHouseholdPicker'
import { setLang, useT } from './surveyLang'
import HouseholdSurveys from './HouseholdSurveys'
import SurveyMemberPicker from './SurveyMemberPicker'
import MemberSurveys from './MemberSurveys'
import './Surveys.css'

const asset = (m) => Object.values(m)[0]
const ART = {
  household: asset(import.meta.glob('@/features/chw/_shared/assets/household.svg', { eager: true, query: '?url', import: 'default' })),
  members: asset(import.meta.glob('@/features/chw/mobile/v2/assets/members.svg', { eager: true, query: '?url', import: 'default' })),
}

const ROUTES = { Households: '/households', Surveys: '/surveys', Patients: '/patients', Home: '/home' }

/* mock: listahan ng wika. Hindi alam ang laki ng language pack, kaya walang size */
const LANGUAGES = [
  { key: 'en', name: 'English', isDefault: true },
  { key: 'tl', name: 'Tagalog' },
  { key: 'ceb', name: 'Bisaya (Cebuano)' },
  { key: 'fr', name: 'Français (French)' },
  { key: 'pcm', name: 'Nigerian Pidgin' },
]
const BY_KEY = Object.fromEntries(LANGUAGES.map((l) => [l.key, l]))
const TARGETS = [
  { key: 'household', title: 'Household', text: 'Groups of Patients under one roof', art: ART.household },
  { key: 'members', title: 'Members', text: 'Individual registered under a household', art: ART.members },
]

/* natatandaan habang bukas ang app */
const memory = { lang: null, downloaded: ['en', 'ceb'] }

const FLAGS = {
  en: <><path fill="#fff" d="M0 0h18v12H0z" /><path stroke="#B22234" strokeWidth="1.7" d="M0 1h18M0 4.3h18M0 7.7h18M0 11h18" /><path fill="#3C3B6E" d="M0 0h8v6H0z" /></>,
  tl: <><path fill="#0038A8" d="M0 0h18v6H0z" /><path fill="#CE1126" d="M0 6h18v6H0z" /><path fill="#fff" d="M0 0l9 6-9 6z" /><circle cx="3" cy="6" r="1.4" fill="#FCD116" /></>,
  fr: <><path fill="#007A5E" d="M0 0h6v12H0z" /><path fill="#CE1126" d="M6 0h6v12H6z" /><path fill="#FCD116" d="M12 0h6v12h-6z" /></>,
  pcm: <><path fill="#008751" d="M0 0h18v12H0z" /><path fill="#fff" d="M6 0h6v12H6z" /></>,
}
const Flag = ({ code }) => (
  <svg className="sv-flag" viewBox="0 0 18 12" aria-hidden="true">{FLAGS[code === 'ceb' ? 'tl' : code]}</svg>
)
const Stroke = ({ d, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const D = {
  close: 'M6 6l12 12M18 6L6 18',
  download: 'M12 4v10M8 10l4 4 4-4M5 19h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
}

function Sheet({ labelledBy, title, text, center, paused, onClose, children }) {
  const [out, setOut] = useState(false)
  const timer = useRef(null)
  const close = (after) => {
    if (timer.current) return
    setOut(true)
    timer.current = setTimeout(() => { onClose(); after?.() }, 220)
  }
  const drag = useSheetDrag(() => close())
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !paused && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={`ap-sheet-wrap${out ? ' is-out' : ''}`}>
      <div className={`ap-sheet-scrim${drag.cls}`} style={drag.scrimStyle} onClick={() => close()} />
      <div className={`ap-sheet sv-sheet${center ? ' sv-sheet--center' : ''}${drag.cls}`} style={drag.sheetStyle} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        <div className="hc-drag">
          <span className="ap-sheet__grab" aria-hidden="true" {...drag.handlers} />
          <div className="hc-pick__head">
            <div className="hc-pick__title">
              <h2 id={labelledBy}>{title}</h2>
              {text && <p>{text}</p>}
            </div>
            {!center && <button type="button" className="pl-round" aria-label="Close" onClick={() => close()}><Stroke d={D.close} size={18} /></button>}
          </div>
        </div>
        <div className="sv-body">{children(close)}</div>
      </div>
    </div>
  )
}

function LanguageSheet({ current, downloaded, busyKey, onUse, onDownload, onClose }) {
  const [picked, setPicked] = useState(current)
  const ready = picked && downloaded.includes(picked)

  return (
    <Sheet labelledBy="sv-lang-t" title="Choose your language"
      text="Pick the language you want to use for the forms. Download it once to use it without internet." onClose={onClose}>
      {(close) => (
        <>
          <div className="sv-langs" role="radiogroup" aria-label="Languages">
            {LANGUAGES.map((l) => (
              <button key={l.key} type="button" role="radio" aria-checked={picked === l.key}
                className={`sv-lang${picked === l.key ? ' is-on' : ''}`} onClick={() => setPicked(l.key)}>
                <Flag code={l.key} />
                <span>{l.name}</span>
                {l.isDefault ? <em>Default</em>
                  : downloaded.includes(l.key) ? <i className="sv-done" aria-label="Downloaded"><Stroke d={D.check} size={12} /></i>
                  : <i className="sv-get" aria-label="Not downloaded"><Stroke d={D.download} size={18} /></i>}
              </button>
            ))}
          </div>
          <button type="button" className="ap-btn ap-btn--primary sv-btn"
            disabled={!picked || (!ready && Boolean(busyKey))}
            onClick={() => close(() => (ready ? onUse(picked) : onDownload(picked)))}>
            {ready ? 'Use this Language' : busyKey ? 'Another download is running' : 'Download'}
          </button>
        </>
      )}
    </Sheet>
  )
}

function DownloadSheet({ lang, done, speed, paused, onHide, onAskCancel }) {
  return (
    <Sheet labelledBy="sv-dl-t" center paused={paused} title={`Downloading ${lang.name}`} text="You can keep using the app while this finishes." onClose={onHide}>
      {(close) => (
        <>
          <div className="sv-spinner" role="status" aria-label={`Downloading ${lang.name}, ${done.toFixed(1)} megabytes`}>
            <svg width="128" height="128" viewBox="0 0 128 128" aria-hidden="true">
              <circle className="sv-spinner__track" cx="64" cy="64" r="52" />
              <circle className="sv-spinner__arc" cx="64" cy="64" r="52" />
            </svg>
            <b className="sv-spinner__mb">{done.toFixed(1)} MB</b>
          </div>
          <small className="sv-speed">{speed.toFixed(1)} MB/s</small>
          <div className="sv-foot">
            <button type="button" className="ap-btn ap-btn--primary sv-btn" onClick={() => close()}>Continue in Background</button>
            <button type="button" className="ap-btn ap-btn--ghost sv-btn sv-btn--cancel" onClick={onAskCancel}>Cancel Download</button>
          </div>
        </>
      )}
    </Sheet>
  )
}

export default function Surveys() {
  const navigate = useNavigate()
  const go = (key) => ROUTES[key] && navigate(versionPath(ROUTES[key]))
  const t = useT()
  const [lang, setLangState] = useState(memory.lang)
  const [downloaded, setDownloaded] = useState(memory.downloaded)
  const [sheet, setSheet] = useState(null) // null | 'language' | 'download'
  const [job, setJob] = useState(null) // { key, done (MB), speed (MB/s) }
  const [toast, setToast] = useState(null)
  const [picker, setPicker] = useState(false) // pumili ng household
  const [hh, setHh] = useState(null) // napiling household: mga survey nito
  const [mpicker, setMpicker] = useState(false) // pumili ng member
  const [mem, setMem] = useState(null) // napiling member: mga survey nito
  const [ask, setAsk] = useState(false) // confirm: cancel download?
  const [askOut, setAskOut] = useState(false)
  const askTimer = useRef(null)
  const [leaving, setLeaving] = useState(false)
  const leaveTimer = useRef(null)
  useEffect(() => () => { clearTimeout(askTimer.current); clearTimeout(leaveTimer.current) }, [])
  const leave = () => {
    if (leaving) return
    setLeaving(true)
    const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 340
    leaveTimer.current = setTimeout(() => go('Home'), ms)
  }
  const closeAsk = (after) => {
    if (askOut) return
    setAskOut(true)
    const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220
    askTimer.current = setTimeout(() => { setAsk(false); setAskOut(false); after?.() }, ms)
  }

  useEffect(() => { memory.lang = lang; memory.downloaded = downloaded; setLang(lang) }, [lang, downloaded])
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const say = (message) => setToast({ message, id: Date.now() })
  const use = (key) => {
    setLangState(key)
    say(key === 'tl' ? 'Naka-set na sa Tagalog ang wika' : `Language set to ${BY_KEY[key].name}`)
  }

  /* mock download: palitan ng totoong download. Walang progress dahil hindi alam ang laki ng pack.
     Humihinto ang bilang habang bukas ang cancel confirmation (paused) at itutuloy pagkatapos */
  const jobKey = job?.key
  const MOCK_DONE_MB = 45
  useEffect(() => {
    if (!jobKey || ask) return undefined
    /* mock live stats: palitan ng totoong bytes received at speed */
    const tick = setInterval(() => setJob((cur) => {
      if (!cur) return cur
      const speed = 14 + Math.random() * 3
      return { ...cur, speed, done: cur.done + speed * 0.2 }
    }), 200)
    return () => clearInterval(tick)
  }, [jobKey, ask])
  useEffect(() => {
    if (!job || job.done < MOCK_DONE_MB) return
    setDownloaded((list) => (list.includes(job.key) ? list : [...list, job.key]))
    setJob(null)
    setSheet((s) => (s === 'download' ? null : s))
    use(job.key)
  }, [job])

  const download = (key) => { setJob({ key, done: 0, speed: 0 }); setSheet('download') }

  return (
    <div className={`v2-page${picker || mpicker ? ' sv-picker-open' : ''}${leaving ? ' is-leaving' : ''}`}>
      <div className="v2-page__scrim" aria-hidden="true" />
      <div className="v2-page__screen">
        <div className="pl-screen chw-v2 sv-screen">
          <header className="sv-header">
            <button type="button" className="pl-round" aria-label="Back to Home" onClick={leave}>
              <SolarIcon name="back" size={18} className="pl-chev" />
            </button>
            <h1>Pulso ng Masa</h1>
            <span aria-hidden="true" />
          </header>

          <main className="sv-main">
            <h2 className="sv-title">{t('Who’s Answering the Form?')}</h2>

            <button type="button" className="sv-pref" aria-haspopup="dialog" onClick={() => setSheet(job ? 'download' : 'language')}>
              <span className="sv-pref__icon">{lang ? <Flag code={lang} /> : <GlobalIcon size={24} aria-hidden="true" />}</span>
              <span className="sv-pref__txt">
                <strong>{job ? `Downloading ${BY_KEY[job.key].name}` : lang ? BY_KEY[lang].name : 'Choose preferred language'}</strong>
                <small>{job ? 'Please wait…' : lang === 'tl' ? 'I-tap para palitan ang wika' : lang ? 'Tap to change language' : 'Default: English'}</small>
              </span>
              <SolarIcon name="right" size={16} />
            </button>

            {TARGETS.map((target, i) => (
              <button key={target.key} type="button" className="sv-target" style={{ '--i': i }}
                onClick={() => (target.key === 'household' ? setPicker(true) : setMpicker(true))}>
                {target.art && <img src={target.art} alt="" />}
                <strong>{t(target.title)}</strong>
                <small>{t(target.text)}</small>
              </button>
            ))}
          </main>

          <BottomNav active="Surveys" onPress={go} />

        {sheet === 'language' && (
          <LanguageSheet current={lang} downloaded={downloaded} busyKey={job?.key}
            onUse={use} onDownload={download} onClose={() => setSheet(null)} />
        )}
        {sheet === 'download' && job && (
          <DownloadSheet lang={BY_KEY[job.key]} done={job.done} speed={ask ? 0 : job.speed} paused={ask}
            onHide={() => setSheet(null)} onAskCancel={() => setAsk(true)} />
        )}
        {ask && job && (
          <ConfirmSheet key="cancel-download" kind="confirm" out={askOut} title="Cancel Download?"
            text={`Are you sure you want to cancel downloading ${BY_KEY[job.key].name}? You'll need to start over to use it offline.`}
            ok="Yes, Cancel Download" okTone="danger-solid" cancel="No, Keep Downloading"
            onOk={() => closeAsk(() => { const name = BY_KEY[job.key].name; setJob(null); setSheet(null); say(`${name} download cancelled`) })} onCancel={() => closeAsk()} />
        )}
        {picker && (
          <SurveyHouseholdPicker onClose={() => setPicker(false)}
            onPick={setHh} paused={Boolean(hh)} />
        )}
        {hh && (
          <HouseholdSurveys household={hh} onClose={() => setHh(null)}
            onOpen={(s) => say(`${s.title}: not connected yet`)} />
        )}
        {mpicker && (
          <SurveyMemberPicker onClose={() => setMpicker(false)}
            onPick={setMem} paused={Boolean(mem)} />
        )}
        {mem && (
          <MemberSurveys member={mem} onClose={() => setMem(null)}
            onOpen={(s) => say(`${s.title}: not connected yet`)} />
        )}
        {toast && <HouseholdToast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} />}
        </div>
      </div>
    </div>
  )
}