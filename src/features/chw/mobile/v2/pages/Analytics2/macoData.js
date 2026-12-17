/* DEMO data para sa intro lang: Maco, Davao de Oro (Mindanao).
   Approximate ang coordinates ng barangay. Hindi ito ginagamit ng totoong mapa: pagkatapos ng intro,
   bumabalik ang camera sa totoong households mo. Ayusin ang field names (mrn, place, status)
   kung iba ang binabasa ng <Row /> sa HouseholdList. */
/* Coordinates galing PhilAtlas. Malalayo sa isa't isa para hindi magdikit ang mga bilog. */
const barangays = [
  { id: 'poblacion', name: 'Poblacion', lng: 125.8579, lat: 7.3624, count: 7 }, // pinakamalaki = dito mag-zoom
  { id: 'new-asturias', name: 'New Asturias', lng: 125.8721, lat: 7.4763, count: 5 },
  { id: 'gubatan', name: 'Gubatan', lng: 125.9845, lat: 7.4149, count: 4 },
]
const surnames = ['Santos', 'Reyes', 'Cruz', 'Bautista', 'Ocampo', 'Garcia', 'Mendoza', 'Flores', 'Villanueva', 'Castillo', 'Ramos', 'Aquino']

/* Sunflower (golden-angle) layout: pantay ang agwat, walang nag-ooverlap, parang inayos ng kamay.
   ~70m * sqrt(k): sapat ang layo para hindi magsagi ang 44px na pins sa zoom 16 */
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const FIRST_NO = 35 // HH-00035, gaya ng reference card
const code = (n) => `HH-${String(n).padStart(5, '0')}`

/* Kinokopya ang hugis ng totoong household para mabasa ng <Row /> ang parehong field names
   (mrn, householdId, address, atbp.) at lumabas ang ID tag sa card. */
function fromTemplate(template, demo) {
  const out = { ...template }
  Object.keys(out).forEach((key) => {
    const v = out[key]
    if (/photo|avatar|image/i.test(key)) delete out[key] // huwag gamitin ang litrato ng totoong household
    else if (typeof v === 'string' && /^HH-?\d+$/i.test(v)) out[key] = demo.mrn
    else if (v && v === template.place) out[key] = demo.place
    else if (v && v === template.name) out[key] = demo.name
  })
  return { ...out, ...demo }
}

export function buildMacoData(template = {}) {
  let n = 0
  const communities = barangays.map((b, bi) => {
    const items = Array.from({ length: b.count }, (_, k) => {
      const no = FIRST_NO + n
      n += 1
      const a = k * GOLDEN + bi * 0.9
      const m = 90 * Math.sqrt(k)
      return fromTemplate(template, {
        id: code(no), // ito ang lumalabas sa ID badge ng card,
        name: `${surnames[(no - FIRST_NO) % surnames.length]} Household`,
        mrn: code(no),
        place: `${b.name}, Maco, Davao de Oro`,
        status: 'Active',
        lng: b.lng + (Math.cos(a) * m) / (111320 * Math.cos((b.lat * Math.PI) / 180)),
        lat: b.lat + (Math.sin(a) * m) / 111320,
      })
    })
    return { id: b.id, name: b.name, city: 'Maco', lng: b.lng, lat: b.lat, count: items.length, items }
  })
  return { communities, households: communities.flatMap((c) => c.items) }
}