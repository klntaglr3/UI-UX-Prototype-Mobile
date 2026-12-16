/* Seed data para sa buong Pilipinas. Palitan ng totoong data galing backend.
   Approximate ang coordinates (sentro ng barangay). I-set sa false para bumalik sa orihinal na 5 lugar. */
export const USE_SEED_DATA = true

const ID_PREFIX = 'HH-' // i-match sa format ng totoong household id

/* [barangay, city, province/region, lng, lat, bilang ng households] */
const PLACES = [
  /* LUZON */
  ['Pacdal', 'Baguio City', 'Benguet', 120.6, 16.413, 7],
  ['Pantal', 'Dagupan City', 'Pangasinan', 120.34, 16.043, 6],
  ['Ugac Norte', 'Tuguegarao City', 'Cagayan', 121.727, 17.613, 5],
  ['Balibago', 'Angeles City', 'Pampanga', 120.588, 15.15, 9],
  ['Dau', 'Mabalacat', 'Pampanga', 120.583, 15.167, 7],
  ['San Roque', 'Tarlac City', 'Tarlac', 120.596, 15.475, 5],
  ['Sumacab', 'Cabanatuan City', 'Nueva Ecija', 120.967, 15.486, 6],
  ['Barretto', 'Olongapo City', 'Zambales', 120.282, 14.833, 5],
  ['Commonwealth', 'Quezon City', 'NCR', 121.088, 14.676, 14],
  ['Batasan Hills', 'Quezon City', 'NCR', 121.095, 14.682, 10],
  ['Tondo', 'Manila', 'NCR', 120.969, 14.618, 11],
  ['Sampaloc', 'Manila', 'NCR', 120.99, 14.61, 8],
  ['Pinagbuhatan', 'Pasig City', 'NCR', 121.08, 14.567, 8],
  ['Concepcion Uno', 'Marikina City', 'NCR', 121.099, 14.644, 6],
  ['Baclaran', 'Parañaque City', 'NCR', 120.999, 14.529, 8],
  ['Alabang', 'Muntinlupa City', 'NCR', 121.04, 14.42, 7],
  ['San Roque', 'Antipolo City', 'Rizal', 121.175, 14.586, 6],
  ['Salitran', 'Dasmariñas City', 'Cavite', 120.978, 14.329, 8],
  ['Real', 'Calamba City', 'Laguna', 121.166, 14.211, 6],
  ['Sabang', 'Lipa City', 'Batangas', 121.163, 13.941, 6],
  ['Concepcion Pequeña', 'Naga City', 'Camarines Sur', 123.195, 13.622, 6],
  ['Bitano', 'Legazpi City', 'Albay', 123.744, 13.139, 5],
  ['San Pedro', 'Puerto Princesa City', 'Palawan', 118.735, 9.739, 5],
  /* VISAYAS */
  ['Lahug', 'Cebu City', 'Cebu', 123.902, 10.33, 12],
  ['Mabolo', 'Cebu City', 'Cebu', 123.915, 10.32, 8],
  ['Basak', 'Lapu-Lapu City', 'Cebu', 123.958, 10.305, 7],
  ['Subangdaku', 'Mandaue City', 'Cebu', 123.94, 10.324, 6],
  ['Cogon', 'Tagbilaran City', 'Bohol', 123.854, 9.647, 5],
  ['Molo', 'Iloilo City', 'Iloilo', 122.544, 10.693, 7],
  ['Jaro', 'Iloilo City', 'Iloilo', 122.565, 10.72, 6],
  ['Mandalagan', 'Bacolod City', 'Negros Occidental', 122.964, 10.69, 9],
  ['Villamonte', 'Bacolod City', 'Negros Occidental', 122.953, 10.675, 6],
  ['Daro', 'Dumaguete City', 'Negros Oriental', 123.305, 9.31, 5],
  ['Sagkahan', 'Tacloban City', 'Leyte', 125.0, 11.242, 8],
  ['Cogon', 'Ormoc City', 'Leyte', 124.607, 11.006, 5],
  ['Andagao', 'Kalibo', 'Aklan', 122.369, 11.705, 4],
  /* MINDANAO */
  ['Matina', 'Davao City', 'Davao del Sur', 125.57, 7.055, 11],
  ['Buhangin', 'Davao City', 'Davao del Sur', 125.62, 7.115, 9],
  ['Talomo', 'Davao City', 'Davao del Sur', 125.54, 7.045, 8],
  ['Toril', 'Davao City', 'Davao del Sur', 125.5, 7.02, 6],
  ['Carmen', 'Cagayan de Oro City', 'Misamis Oriental', 124.653, 8.485, 8],
  ['Macasandig', 'Cagayan de Oro City', 'Misamis Oriental', 124.635, 8.465, 6],
  ['Tetuan', 'Zamboanga City', 'Zamboanga del Sur', 122.068, 6.93, 7],
  ['Putik', 'Zamboanga City', 'Zamboanga del Sur', 122.085, 6.94, 5],
  ['Lagao', 'General Santos City', 'South Cotabato', 125.17, 6.112, 8],
  ['Calumpang', 'General Santos City', 'South Cotabato', 125.15, 6.09, 5],
  ['Ampayon', 'Butuan City', 'Agusan del Norte', 125.581, 8.95, 6],
  ['Tibanga', 'Iligan City', 'Lanao del Norte', 124.24, 8.228, 5],
  ['Apokon', 'Tagum City', 'Davao del Norte', 125.807, 7.447, 5],
  ['Zone III', 'Koronadal City', 'South Cotabato', 124.847, 6.503, 4],
  ['Rosary Heights', 'Cotabato City', 'Maguindanao', 124.247, 7.223, 5],
  ['Santiago', 'Pagadian City', 'Zamboanga del Sur', 123.435, 7.83, 4],
  ['Washington', 'Surigao City', 'Surigao del Norte', 125.512, 9.787, 4],
  ['Casisang', 'Malaybalay City', 'Bukidnon', 125.128, 8.15, 4],
  ['Miputak', 'Dipolog City', 'Zamboanga del Norte', 123.342, 8.587, 4],
]

export const SEED_PLACE_GEO = Object.fromEntries(PLACES.map(([b, c, p, lng, lat]) => [`${b}, ${c}, ${p}`, [lng, lat]]))

const FIRST = ['Maria', 'Juan', 'Jose', 'Ana', 'Rosario', 'Ramon', 'Elena', 'Carlos', 'Lourdes', 'Eduardo', 'Cristina', 'Ricardo',
  'Teresita', 'Roberto', 'Josefina', 'Antonio', 'Marites', 'Rolando', 'Gloria', 'Dennis', 'Jennifer', 'Michael', 'Angelica', 'Mark']
const LAST = ['Santos', 'Reyes', 'Cruz', 'Bautista', 'Ocampo', 'Garcia', 'Mendoza', 'Torres', 'Villanueva', 'Ramos', 'Aquino',
  'Castillo', 'Flores', 'Dela Cruz', 'Navarro', 'Salazar', 'Domingo', 'Pascual', 'Lim', 'Tan', 'Macaraeg', 'Dizon', 'Abad', 'Soriano']

/* seeded: pareho ang resulta kada reload, hindi nagbabago ang mapa */
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const MALE = ['Juan', 'Jose', 'Ramon', 'Carlos', 'Eduardo', 'Ricardo', 'Roberto', 'Antonio', 'Rolando', 'Dennis', 'Michael', 'Mark',
  'Paolo', 'Miguel', 'Gabriel', 'Lance', 'Jacob', 'Nathan', 'Ethan', 'Rafael']
const FEMALE = ['Maria', 'Ana', 'Rosario', 'Elena', 'Lourdes', 'Cristina', 'Teresita', 'Josefina', 'Marites', 'Gloria', 'Jennifer',
  'Angelica', 'Sofia', 'Bea', 'Aya', 'Mika', 'Trisha', 'Kyla', 'Chloe', 'Liza']
const FEMALE_SET = new Set(FEMALE)
const TAG = { head: ['Household Head', 'teal'], spouse: ['Spouse', 'pink'], child: ['Child', 'amber'], parent: ['Parent', 'indigo'],
  sibling: ['Sibling', 'orange'], grandchild: ['Grandchild', 'lime'], relative: ['Other Relative', 'sky'] }

/* Buong pamilya ng isang household: head, asawa, 1 hanggang 4 na anak, minsan magulang, kapatid, apo, kamag-anak.
   Kumpleto ang fields para gumana rin sa Household Details (Members tab). Seeded: pareho ang resulta kada reload. */
function familyFor(first, last, r, serial) {
  const pickOf = (a) => a[Math.floor(r() * a.length)]
  const between = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1))
  const pad = (n) => String(n).padStart(2, '0')
  const people = []
  const add = (kind, sex, age, given, active = true) => {
    const [label, color] = TAG[kind]
    const n = people.length + 1
    const date = 'Mar 4, 2024'
    people.push({
      id: `m-s${serial}-${n}`, name: `${last}, ${given}`, sex, age, mrn: `MR-${String(10000 + serial * 12 + n)}`,
      status: active ? 'Active' : 'Inactive',
      tags: [{ label, color }, ...(age >= 60 ? [{ label: 'Senior', color: 'slate' }] : [])], more: 0,
      birthdate: `${2026 - age}-${pad(between(1, 12))}-${pad(between(1, 28))}`, ethnicity: 'Tagalog',
      languages: ['Tagalog (spoken & written)'], joined: date,
      log: [{ type: 'added', date, role: label, by: 'CHW Reyes' }],
    })
  }
  const nameOf = (sex) => pickOf(sex === 'Female' ? FEMALE : MALE)

  const headSex = FEMALE_SET.has(first) ? 'Female' : 'Male'
  const headAge = between(28, 58)
  add('head', headSex, headAge, first)
  if (r() < 0.85) {
    const sex = headSex === 'Female' ? 'Male' : 'Female'
    add('spouse', sex, Math.max(20, headAge + between(-4, 5)), nameOf(sex))
  }
  const kids = between(1, 4)
  for (let i = 0; i < kids; i++) {
    const sex = r() < 0.5 ? 'Male' : 'Female'
    const age = Math.max(1, Math.min(headAge - 20, r() < 0.2 ? between(18, 24) : between(1, 17)))
    add('child', sex, age, nameOf(sex))
  }
  if (r() < 0.4) {
    const sex = r() < 0.5 ? 'Male' : 'Female'
    add('parent', sex, headAge + between(22, 30), nameOf(sex))
  }
  if (r() < 0.25) {
    const sex = r() < 0.5 ? 'Male' : 'Female'
    add('sibling', sex, Math.max(18, headAge + between(-8, 8)), nameOf(sex))
  }
  if (r() < 0.12) {
    const sex = r() < 0.5 ? 'Male' : 'Female'
    add('grandchild', sex, between(1, 6), nameOf(sex))
  }
  if (r() < 0.15) {
    const sex = r() < 0.5 ? 'Male' : 'Female'
    add('relative', sex, between(18, 60), nameOf(sex))
  }
  if (people.length > 3 && r() < 0.1) people[people.length - 1].status = 'Inactive' // paminsan-minsan, may inactive
  return people
}

/* template = isang totoong household, para kumpleto ang ibang fields ng Row / Details.
   Walang lng/lat: ang spiral spread sa BusinessAnalytics.jsx ang magbibigay ng pwesto sa loob ng barangay. */
export function makeSeedHouseholds(template = {}) {
  const rand = rng(2026)
  const rand2 = rng(77) // hiwalay na stream: hindi nagbabago ang pangalan at status ng mga seed
  const pick = (a) => a[Math.floor(rand() * a.length)]
  let n = 0
  return PLACES.flatMap(([b, c, p, , , count]) =>
    Array.from({ length: count }, () => {
      n += 1
      const first = pick(FIRST)
      const last = pick(LAST)
      return {
        ...template,
        id: `${ID_PREFIX}${String(1000 + n).padStart(5, '0')}`,
        name: `${first} ${last}`,
        place: `${b}, ${c}, ${p}`,
        status: rand() < 0.86 ? 'Active' : 'Inactive',
        memberList: familyFor(first, last, rand2, n),
        lng: undefined,
        lat: undefined,
      }
    }),
  )
}