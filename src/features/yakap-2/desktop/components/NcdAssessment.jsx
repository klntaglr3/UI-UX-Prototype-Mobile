import { useContext, useRef, useState } from 'react'
import Dropdown from './Dropdown'
import { Radios, Text, Blank, Question } from './NoteFields'

const YesNo = ({ label, name, value = 'No', stacked }) => <Radios label={label} name={name} options={['Yes', 'No']} value={value} stacked={stacked} />
const DATE = '2026-11-03'

const ANGINA = [
  '1. Have you had any pain or discomfort or any pressure or heaviness in your chest? (If NO, go to question 8)',
  '2. Do you get the pain in the center of the chest or left arm? (If NO, go to question 8)',
  '3. Do you get it when you walk uphill or hurry?',
  '4. Do you slowdown if you get the pain while walking?',
  '5. Does the pain go away if you stand still or if you take a tablet under the tongue?',
  '6. Does the pain away in less than 10 minutes?',
  '7. Have you ever had a severe chest pain across the front of your chest lasting for half an hour or more?',
]

export default function NcdAssessment() {
  const blank = useContext(Blank)
  const diabetesYes = useRef(null)
  const [treatment, setTreatment] = useState('')
  return (
    <>
<div className="nm-group nm-list">
<h3>Lifestyle</h3>
      <YesNo label="Eats processed/fast foods (e.g. instant noodles, hamburgers, fries, fried chicken skin etc.) and ihaw-ihaw (e.g. isaw, adidas, etc.) weekly?" name="fatsalt" value="Yes" />
      <YesNo label="3 servings of vegetables daily?" name="vegetables" value="Yes" />
      <YesNo label="2-3 servings of fruits daily?" name="fruits" value="Yes" />
      <YesNo label="Does at least 2.5 hours a week of moderate-intensity physical activity?" name="activity" value="Yes" />
</div>
<div className="nm-group nm-list">
      <h3>Presence or Absence of Diabetes</h3>
      <Question label="1. Was patient diagnosed as having diabetes? (If No or Do not know, proceed to question 2)">
          <span className="nm-opt">
            <label className="nm-opt"><input ref={diabetesYes} type="radio" name="diabetes" value="Yes" />Yes</label>
            <Dropdown className="nm-treat" label="Diabetes treatment" name="diabetes-treatment" value={treatment}
              options={['With Medication', 'Without Medication']} onChange={(v) => { setTreatment(v); diabetesYes.current.checked = true }} />
          </span>
          <label className="nm-opt"><input type="radio" name="diabetes" value="No" defaultChecked={!blank} />No</label>
          <label className="nm-opt"><input type="radio" name="diabetes" value="Do not know" />Do not know</label>
      </Question>
      <YesNo label="2. Does patient have symptoms of Polyphagia?" name="polyphagia" />
      <YesNo label="Does patient have symptoms of Polydipsia?" name="polydipsia" />
      <YesNo label="Does patient have symptoms of Polyuria?" name="polyuria" />
      <div className="nm-lab">
      <YesNo label="Raised Blood Glucose" name="glucose" stacked />
      <Text label="FBS/RBS in mg/dL" value="92" />
      <Text label="FBS/RBS in mmol/L" value="5.1" />
      <Text label="Date taken" name="glucose-date" type="date" value={DATE} />
      </div>
      <div className="nm-lab">
      <YesNo label="Raised Blood Lipids" name="lipids" stacked />
      <Text label="Total Cholesterol in mg/dL" value="178" />
      <Text label="Date taken" name="lipids-date" type="date" value={DATE} />
      </div>
      <div className="nm-lab">
      <YesNo label="Presence of Urine Ketones" name="ketones" stacked />
      <Text label="Urine Ketones" value="0" />
      <Text label="Date taken" name="ketones-date" type="date" value={DATE} />
      </div>
      <div className="nm-lab">
      <YesNo label="Presence of Urine Protein" name="protein" stacked />
      <Text label="Urine Protein" value="0" />
      <Text label="Date taken" name="protein-date" type="date" />
      </div>
</div>
<div className="nm-group nm-list">
      <h3>Questionnaire to Determine Probable Angina, Heart Attack, Stroke or Transient Ischemic Attack</h3>
      <YesNo label="Angina or Heart Attack" name="angina" />
      {ANGINA.map((q, i) => <YesNo key={q} label={q} name={`angina-${i + 1}`} />)}
      <p className="nm-hint nm-note">If the answer to Question 3 or 4 or 5 or 6 or 7 is YES, patient have angina or heart attack and needs to see the doctor</p>
      <YesNo label="Stroke and TIA (Transient Ischemic Attack)" name="stroke" />
      <YesNo label="8. Have you ever had any of the following: difficulty in talking, weakness of arm and/or leg on one side of the body or numbness on one side of the body?" name="stroke-8" />
      <p className="nm-hint nm-note">If the answer to Question 8 is YES, patient may have had a TIA or stroke and needs to see the doctor</p>
      <Radios label="RISK LEVEL" name="risk" options={['< 10%', '10% to < 20%', '20% to < 30%', '30% to < 40%', '>= 40%']} value="10% to < 20%" />
</div>
    </>
  )
}