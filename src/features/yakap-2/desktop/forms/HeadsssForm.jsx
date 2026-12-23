
import { useState } from 'react'
import { ExclamationTriangleIcon } from '@heroicons/react/20/solid'
import { Radios, Text, Condition } from '../components/NoteFields'
import './HeadsssForm.css'

const PEOPLE = ['Father', 'Mother', 'Sibling(s)', 'Extended Family', 'Guardian', 'Other']

const Checks = ({ label, group, items, flags }) => (
  <fieldset className="nm-field">
    {label && <legend>{label}</legend>}
    <div className={flags ? 'nm-two hs-flags' : 'nm-two hs-picks'}>
      {items.map((item) => <Condition key={item} group={group} label={item} hint={item === 'Other' ? 'Specify' : undefined} />)}
    </div>
  </fieldset>
)

const Ask = ({ label, name, options }) => <Radios label={label} name={name} options={options} stacked />
function Part({ title, flags, children }) {
  return (
    <div className="nm-group nm-list hs-part">
      <h3>{title}</h3>
      {children}
      <div className="hs-redflags">
        <h4>Red Flags</h4>
        <p>Tick the appropriate boxes if the relevant red flag(s) are present.</p>
        <Checks group={`HEADSSS ${title} flags`} items={flags} flags />
      </div>
    </div>
  )
}   

export default function HeadsssForm() {
  const [selfHarm, setSelfHarm] = useState('')
  // onClick din, para mawala ang alert kapag in-unselect
  const track = ({ target: t }) => {
    if (t.name === 'hs-selfharm') setSelfHarm(t.checked ? t.value : '')
  }
  return (
    <>
      <Part title="Home" flags={[
        'Conflicted/negative relationship with parent/guardian', 'Absent or excessive rules or supervision',
        'Poor communication', 'Caring adults cannot be identified',
        'No access to potable water and/or no comfort room', 'Uncomfortable asking parent(s)/guardian(s) for help',
        'Exposure to hazardous chemicals or wastes', 'Exposure to dangerous weapons',
      ]}>
        <div className="hs-pair">
          <Checks label="With whom do you live?" group="HEADSSS lives with" items={PEOPLE} />
          <Text label="Describe your home situation. Are there any problems within your family that concerns you?" name="hs-home" area />
        </div>
      </Part>

      <Part title="Education/Employment" flags={[
        'Belief that school is boring, useless, and/or unsafe', 'Isolated, disengaged, or discriminated in school',
        'Belief that teachers and school mistreat him/her', 'Low or extremely high academic expectations from parent(s)/guardian(s)',
        'Poor school performance/attendance/grades', 'Education is not seen as part of her/his future life',
        '20 hours or more per week of work',
      ]}>
        <div className="hs-pair">
          <Ask label="How are things for you at school/work? Are you having failures or problems?" name="hs-school" options={['Great', 'Neutral', 'Poorly']} />
          <Ask label="How is your relationship with teachers, fellow students, or employees?" name="hs-relations" options={['Friendly', 'Neutral', 'Terrible']} />
        </div>
      </Part>

      <Part title="Eating" flags={[
        'Extreme dissatisfaction with appearance or weight',
        'Inadequate nutrition (High Sugar (chocolates, pastries, cakes, softdrinks, etc.), High Fat/high salt (processed, fast food like instant noodles, burgers, fries, bacon, hot dog, dried fish, ihaw, chips, etc.), and/or Low fiber (little to no fruits and vegetables)',
        'Inadequate sleep', 'Excessive preoccupation with diet',
      ]}>
        <div className="hs-pair">
          <Ask label="On a normal day, how many meals do you have? What do you eat?" name="hs-meals" options={['≤ 2 Meals a day', '3 Meals a day', '≥ 4 Meals a day']} />
          <Ask label="Has somebody pointed out that you have gained weight or lost weight?" name="hs-weight" options={['Yes', 'No']} />
        </div>
      </Part>

      <Part title="Activity" flags={[
        'Sedentary (does not achieve at least 30 min/day for 5 days a week (2.5 hours per week)', 'Lack of supervision in school or after school',
        'Engaged in risky and/or harmful behaviors', 'Isolated or disconnected from peers/community/family',
        'Overscheduled and without down time', 'Inadequate sleep',
      ]}>
        <div className="hs-pair">
          <Checks label="What do you do in your free time?" group="HEADSSS free time" items={['Sports', 'Art (Painting, Music, etc.)', 'Physical Exercise', 'Games (Video, Tabletop)', 'Net Surfing', 'Other']} />
          <Checks label="With whom do you spend your time with?" group="HEADSSS time with" items={['Father', 'Mother', 'Siblings', 'Extended Family', 'Guardian', 'Other']} />
        </div>
        <Ask label="Do you participate in sports activities in school or community or exercise regularly?" name="hs-sports" options={['Yes', 'No']} />
      </Part>

      <Part title="Drugs/Smoking/Alcohol" flags={[
        'Substance use by peers', 'Substance use by parent(s)/family member(s)/guardian(s)',
        'Early, intense, and/or consistent substance involvement', 'History of recreational drug intake',
        'Current recreational drug user', 'Current smoker and/or Vape user', 'Alcohol Binge Drinker',
      ]}>
        <Ask label="Have you ever used tobacco/vape?" name="hs-tobacco" options={['Never Used', 'Second-Hand Exposure', 'Tobacco User', 'Vape User']} />
        <Ask label="Have you ever consumed alcohol?" name="hs-alcohol" options={['Never Consumed', 'Current Drinker', 'Former Drinker']} />
        <Ask label="Have you ever consumed other substances?" name="hs-substances" options={['Never Used', 'Non-User (knows a user)', 'Current User', 'Former User']} />
      </Part>

      <Part title="Sexuality" flags={[
        'Early coitarche or sexual activity', 'History of pregnancy/gotten someone pregnant',
        'History of STDs', 'History of sexual assault or abuse',
        'Sex and/or mouth-to-genital contact w/o condom', 'Multiple sexual partner',
        'High-risk sexual partner (injects drugs, among others)', 'Sex worker or job w/ high risk for STDS',
      ]}>
        <div className="hs-pair">
          <Ask label="Have you ever had sex, if yes, are you sexually active now?" name="hs-sex" options={['Yes, currently active', 'Yes, currently inactive', 'No']} />
          <Ask label="Do you protect yourself from infection or becoming pregnant or getting someone pregnant?" name="hs-protect" options={['Yes', 'No']} />
        </div>
      </Part>

      <Part title="Suicide/Depression (Mental Health Assessment)" flags={[
        'Current depression/isolation/disengagement', 'Current suicidal ideation',
        'History of suicide attempt and/or major trauma', 'Family member who committed suicide',
        'Unreasonable expectations from self/others', 'Intimate partner or gender-based violence',
        'Maltreatment or Neglect', 'Symptoms of Depression',
        'Symptoms of Anxiety',
      ]}>
        <div className="hs-pair">
          <Ask label="Are you stressed? Sad or depressed in any way? Feeling anxious?" name="hs-stress" options={['Yes', 'No']} />
          <div onChange={track} onClick={track}>
            <Ask label="Have you ever thought of hurting yourself or ending your life?" name="hs-selfharm" options={['Yes', 'No']} />
          </div>
        </div>
        {selfHarm === 'Yes' && (
          <p className="nm-warn" role="alert"><ExclamationTriangleIcon /><span>Patient reports thoughts of self-harm or ending their life. Assess immediate safety now and do not leave the patient alone until assessed.</span></p>
        )}
      </Part>

      <Part title="Safety" flags={[
        'No consistent seat belt and protective gear usage', 'Easy access to weapons or carrying weapons',
        'Victimization through family, intimate partner, gang', 'Victimization through school violence/bullying',
        'Violence present at workplace, not feeling safe at workplace', 'Violence present at the neighborhood, not feeling safe in the neighborhood',
      ]}>
        <div className="hs-pair">
          <Ask label="Do you feel safe at home?" name="hs-safe-home" options={['Yes', 'No']} />
          <Ask label="Do you wear a seatbelt when riding a car?" name="hs-seatbelt" options={['Yes', 'No']} />
          <Ask label="Do you feel safe at school and/or at work?" name="hs-safe-work" options={['Yes', 'No']} />
          <Ask label="Do you wear a helmet when riding a motorbike?" name="hs-helmet" options={['Yes', 'No']} />
          <Ask label="Do you feel safe in your neighborhood?" name="hs-safe-area" options={['Yes', 'No']} />
        </div>
      </Part>
    </>
  )
}