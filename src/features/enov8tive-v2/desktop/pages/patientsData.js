// Sample data only (fictional people). Replace buildPatients() with the API response when it is ready.
const tag = (label, tone) => ({ label, tone })

// Special statuses are listed first so they are visible without expanding.
const PHIC = tag('Philhealth', 'lime')
const SENIOR = tag('Senior', 'gray')
const PWD = tag('PWD', 'sky')
const PREG = tag('Pregnant', 'purple')

const T = Object.fromEntries([
  ['Hypertension', 'red'], ['Diabetes', 'orange'], ['Asthma', 'blue'], ['Dengue', 'yellow'],
  ['Admitted', 'emerald'], ['Discharged', 'purple'], ['Follow-up', 'yellow'], ['e-prescription', 'purple'],
  ['Prenatal', 'purple'], ['TB DOTS', 'red'], ['CKD Stage 3', 'orange'], ['Dialysis', 'blue'],
  ['Immunization', 'lime'], ['Post-op', 'gray'], ['Fever', 'red'], ['RX: Amlodipine 5mg', 'purple'],
].map(([label, tone]) => [label, tag(label, tone)]))

const PLACES = {
  bulihan: ['Brgy. Bulihan', 'Malolos City, Bulacan', '3000'],
  calvario: ['Brgy. Calvario', 'Meycauayan City, Bulacan', '3020'],
  balibago: ['Brgy. Balibago', 'Angeles City, Pampanga', '2009'],
  commonwealth: ['Brgy. Commonwealth', 'Quezon City, Metro Manila', '1121'],
  bonifacio: ['Brgy. Fort Bonifacio', 'Taguig City, Metro Manila', '1630'],
  poblacion: ['Brgy. Poblacion', 'Makati City, Metro Manila', '1210'],
  lahug: ['Brgy. Lahug', 'Cebu City, Cebu', '6000'],
  matina: ['Brgy. Matina', 'Davao City, Davao del Sur', '8000'],
}

// name, sex, birth date, status, street, place, tags
const PEOPLE = [
  ['Dela Cruz, Juan Miguel', 'Male', '1958-03-14', 'Active', '123 Sampaguita Street, Villa Rosario', 'bulihan', [SENIOR, PHIC, T.Hypertension, T.Diabetes, T['RX: Amlodipine 5mg']]],
  ['Santos, Maria Clara', 'Female', '1998-07-02', 'Active', '45 Mabini Street, Greenfields', 'calvario', [PREG, PHIC, T.Prenatal]],
  ['Reyes, Andres', 'Male', '1987-11-23', 'Active', '78 Rizal Avenue, Sunrise Village', 'commonwealth', [PWD, PHIC, T.Asthma, T['Follow-up']]],
  ['Bautista, Lourdes', 'Female', '1949-01-30', 'Active', '21 Bonifacio Street, St. Jude', 'balibago', [SENIOR, PWD, PHIC, T['CKD Stage 3'], T.Dialysis]],
  ['Mendoza, Kristine Joy', 'Female', '2001-09-18', 'Active', '9 Orchid Lane, Camella Homes', 'bonifacio', [T.Dengue, T.Admitted, T['e-prescription']]],
  ['Villanueva, Ramon', 'Male', '1972-05-06', 'Inactive', '56 Luna Street, Kapitolyo', 'poblacion', [PHIC, T.Discharged, T['Post-op']]],
  ['Garcia, Angelica', 'Female', '1995-12-11', 'Active', '14 Gorordo Avenue', 'lahug', [PREG, T.Prenatal, T['Follow-up']]],
  ['Aquino, Danilo', 'Male', '1961-08-27', 'Active', '302 McArthur Highway', 'matina', [SENIOR, PHIC, T['TB DOTS']]],
  ['Navarro, Bea Patricia', 'Female', '2019-04-09', 'Active', '7 Acacia Drive, Palm Village', 'bulihan', [PHIC, T.Immunization]],
  ['Castillo, Ernesto', 'Male', '1954-10-15', 'Inactive', '88 Del Pilar Street', 'calvario', [SENIOR, T.Hypertension]],
  ['Flores, Camille', 'Female', '1990-02-21', 'Active', '41 Katipunan Street', 'commonwealth', [PWD, T.Asthma, T['e-prescription']]],
  ['Ramos, John Paolo', 'Male', '2008-06-03', 'Active', '63 Ipil Street, Molave Homes', 'balibago', [PHIC, T.Fever]],
]

const ageOf = (born) => {
  const now = new Date()
  const before = now < new Date(now.getFullYear(), born.getMonth(), born.getDate())
  return now.getFullYear() - born.getFullYear() - (before ? 1 : 0)
}

export const TOTAL = 1239
const FIRST = { Male: ['Jose', 'Mark', 'Carlo', 'Renato', 'Joshua'], Female: ['Ana', 'Liza', 'Grace', 'Rowena', 'Jasmine'] }

export function buildPatients() {
  return Array.from({ length: TOTAL }, (_, i) => {
    const [name, sex, iso, status, street, place, tags] = PEOPLE[i % PEOPLE.length]
    const [y, m, d] = iso.split('-').map(Number)
    const born = new Date(y, m - 1, d)
    const round = Math.floor(i / PEOPLE.length)
    return {
      id: i + 1,
      mrn: `MR-${String(1026 + i).padStart(5, '0')}`,
      name: round ? `${name.split(',')[0]}, ${FIRST[sex][(round + i) % 5]}` : name,
      sex, status, street, tags,
      area: PLACES[place],
      age: ageOf(born),
      dob: born.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      visible: 3,
    }
  })
}