/* mock: palitan ng totoong lat/lng galing backend (h.lng, h.lat) */
export const PLACE_GEO = {
  'Addition Hills, Mandaluyong City, NCR': [121.0335, 14.5857],
  'Poblacion, Makati City, NCR': [121.0305, 14.5648],
  'Fort Bonifacio, Taguig City, NCR': [121.0497, 14.5503],
  'Santisima, Malolos, Bulacan': [120.811, 14.843],
  'Bagong Silang, Caloocan City, NCR': [121.0457, 14.7578],
}

/* hiwa-hiwalay: bawat household sa parehong lugar ay may sariling pwesto (spiral, ~150 m ang pagitan).
   Ang pwesto ay galing sa ayos sa buong listahan, kaya hindi lumilipat ang pins kapag may filter. */
export function withGeo(list, geo = PLACE_GEO) {
  const seen = {}
  return list.flatMap((h) => {
    if (h.lng && h.lat) return [h]
    const base = geo[h.place]
    if (!base) return [] // walang coordinates = hindi lalabas sa mapa
    const k = (seen[h.place] = (seen[h.place] ?? -1) + 1)
    const angle = k * 2.399963
    const radius = 0.0016 * Math.sqrt(k + 0.7)
    return [{ ...h, lng: base[0] + Math.cos(angle) * radius, lat: base[1] + Math.sin(angle) * radius }]
  })
}