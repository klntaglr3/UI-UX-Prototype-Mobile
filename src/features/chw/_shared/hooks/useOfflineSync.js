import { useSyncExternalStore } from 'react'

const KEY = 'chw-offline-queue'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
const net = () => (typeof navigator === 'undefined' ? true : navigator.onLine)

let s = { net: net(), forced: false, online: net(), queue: load(), phase: 'idle', done: 0, total: 0 }
const subs = new Set()

const set = (patch) => {
  s = { ...s, ...patch }
  s.online = s.net && !s.forced
  if (patch.queue) { try { localStorage.setItem(KEY, JSON.stringify(s.queue)) } catch { /* ignore */ } }
  subs.forEach((f) => f())
}

// Palitan ng totoong API call: setSyncHandler((item) => api.post(item.type, item.payload))
let handler = () => new Promise((r) => setTimeout(r, 600))
export const setSyncHandler = (fn) => { handler = fn }

let running = false
export async function syncNow() {
  if (running || !s.online || !s.queue.length) return
  running = true
  const batch = [...s.queue]
  let failed = false
  set({ phase: 'syncing', done: 0, total: batch.length })
  for (const item of batch) {
    if (!s.online) break
    try {
      await handler(item)
      set({ queue: s.queue.filter((q) => q.id !== item.id) })
    } catch { failed = true }
    set({ done: s.done + 1 })
  }
  running = false
  if (failed) return set({ phase: 'failed' })
  if (!s.online) return set({ phase: 'idle' })
  set({ phase: 'synced' })
  setTimeout(() => s.phase === 'synced' && set({ phase: 'idle' }), 2200)
}

// enqueue('patient:add', 'Added Santos, Maria', payload)
export function enqueue(type, label, payload) {
  set({ queue: [...s.queue, { id: `${Date.now()}${Math.random().toString(36).slice(2, 6)}`, type, label, payload, at: Date.now() }] })
  syncNow()
}

export const toggleSimulatedOffline = () => {
  set({ forced: !s.forced })
  if (!s.forced) syncNow()
  return s.forced
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => { set({ net: true }); syncNow() })
  window.addEventListener('offline', () => set({ net: false }))
}

export default function useOfflineSync() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => s)
}