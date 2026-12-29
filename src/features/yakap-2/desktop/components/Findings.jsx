import { Condition, useForSex } from './NoteFields'

// [system, columns]. Wording (including spelling) follows the original form.
const SYSTEMS = [
  ['HEENT', [['Essentially Normal', 'Abnormal pupillary reaction', 'Cervical lympadenopathy'], ['Dry mucous membrane', 'Icteric sclerae', 'Pale conjunctivae'], ['Sunken eyeballs', 'Sunken fontanelle', 'Others']]],
  ['Chest/Breast/Lungs', [['Essentially normal', 'Asymmetrical chest expansion'], ['Decreased breath sounds', 'Wheezes'], ['Lumps over breast(s)', 'Retractions'], ['Crackles/rales', 'Others']]],
  ['Heart', [['Essentially normal', 'Displaced apex beat'], ['Irregular rhythm', 'Muffled heart sounds'], ['Pericardial bulge', 'Heaves/trills'], ['Murmurs', 'Others']]],
  ['Abdomen', [['Essentially normal', 'Abdominal rigidity'], ['Abdominal tenderness', 'Hyperactive bowel sounds'], ['Palpable mass(es)', 'Tympanitic/dull abdomen'], ['Uterine contraction', 'Others']]],
  ['Genitourinary', [['Essentially normal', 'Blood stained in exam finger'], ['Cervical dilatation', 'Presence of abnormal discharge'], ['Others']]],
  ['Digital Rectal Examination', [['Essentially normal', 'Enlarge Prospate'], ['Mass', 'Hemorrhoids'], ['Pus', 'Not Applicable'], ['Others']]],
  ['Skin Extremities', [['Essentially normal', 'Clubbing', 'Cold clammy'], ['Cyanosis/mottled skin', 'Edema/swelling', 'Decreased mobility'], ['Pale nailbeds', 'Poor skin turgor', 'Rashes/Petechiae'], ['Weak pulses', 'Others']]],
  ['Neurological Examination', [['Essentially normal', 'Abnormal gait', 'Abnormal position sense'], ['Abnormal sensation', 'Abnormal reflex(es)', 'Poor/altered memory'], ['Poor muscle tone/strength', 'Poor coordination', 'Others']]],
]

export default function Findings() {
  const { only } = useForSex()
  return SYSTEMS.map(([system, columns]) => (
    <div className="nm-group" key={system}><fieldset className="nm-field">
      <legend>{system}</legend>
      <div className="nm-four">
        {columns.map((column, i) => <div key={i}>{only(column).map((label) => <Condition key={label} group={system} label={label} hint={label === 'Others' ? 'Specify' : undefined} />)}</div>)}
      </div>
    </fieldset></div>
  ))
}