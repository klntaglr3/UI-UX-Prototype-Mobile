import { supabase } from '@/lib/supabase'
import { features } from '@/registry'
import { loadProductStatus } from '@/productVisibility'

// HISTORY[product][version] = mga patch, pinakabago ang una
export const HISTORY = {}

export async function loadHistory() {
  await loadProductStatus()
  const { data, error } = await supabase
    .from('patches')
    .select('*, suggestions(*)')
    .order('date', { ascending: false })
    .order('id', { ascending: false })
  if (error) return console.error(error)

  // status ng bawat version na galing sa admin; kapag wala, registry ang susundin
  const { data: tags, error: tagError } = await supabase.from('version_status').select('*')
  if (tagError) console.error(tagError)
  tags?.forEach((row) => {
    const version = features.find((f) => f.id === row.product_id)?.versions.find((item) => item.id === row.version_id)
    if (version) version.tag = row.tag
  })

  Object.keys(HISTORY).forEach((key) => delete HISTORY[key])
  data.forEach((row) => {
    const product = (HISTORY[row.product_id] ||= {})
    const list = (product[row.version_id] ||= [])
    list.push({
      ...row,
      id: row.number,
      dbId: row.id,
feedback: row.suggestions
  .sort((a, b) => b.id - a.id)
  .map((s) => ({ id: s.id, team: s.team, name: s.name, text: s.text, date: s.created_at, viaEmail: s.via_email })),
    })
  })
}
export function watchHistory(onChange) {
  const refresh = () => loadHistory().then(onChange)
  const channel = supabase
    .channel('history')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'patches' }, refresh)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'suggestions' }, refresh)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'version_status' }, refresh)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'product_status' }, refresh)
    .subscribe()
  return () => supabase.removeChannel(channel)
}