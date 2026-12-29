// Tinatandaan sa browser kung anong patch ang huling nakita sa bawat version
const key = (featureId, versionId) => `seen:${featureId}:${versionId}`

export function isSeen(featureId, versionId, patchId) {
  try {
    return localStorage.getItem(key(featureId, versionId)) === patchId
  } catch {
    return false
  }
}

export function markSeen(featureId, versionId, patchId) {
  try {
    localStorage.setItem(key(featureId, versionId), patchId)
  } catch {
    // bawal ang storage: mananatili lang ang "New"
  }
}