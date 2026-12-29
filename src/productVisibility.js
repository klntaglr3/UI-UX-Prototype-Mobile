import { supabase } from '@/lib/supabase'

const EVENT_NAME = 'velocity-product-visibility'
let statuses = {}

export const PRODUCT_STATUS = { live: 'Live', wip: 'In progress', soon: 'Coming soon' }

export const getVersionStatus = (productId, versionId) => statuses[`${productId}:${versionId}`] || 'live'
export const isVersionDisabled = (productId, versionId) => getVersionStatus(productId, versionId) !== 'live'
// "live" ang card basta may isang version na bukas
export const getCardStatus = (productId, versions) =>
  versions.some((v) => !isVersionDisabled(productId, v.id)) ? 'live' : getVersionStatus(productId, versions[0].id)
export const getDisabledProductIds = () => JSON.stringify(statuses)
export async function loadProductStatus() {
  const { data, error } = await supabase.from('product_status').select('*')
  if (error) return console.error(error)
  statuses = Object.fromEntries(data.map((row) => [`${row.product_id}:${row.version_id}`, row.status]))
  window.dispatchEvent(new Event(EVENT_NAME))
}

export async function setVersionStatus(productId, versionIds, status) {
  const rows = versionIds.map((versionId) => ({ product_id: productId, version_id: versionId, status }))
  const { error } = await supabase.from('product_status').upsert(rows)
  if (!error) await loadProductStatus()
  return error
}
export const subscribeProductVisibility = (callback) => {
  window.addEventListener(EVENT_NAME, callback)
  return () => window.removeEventListener(EVENT_NAME, callback)
}