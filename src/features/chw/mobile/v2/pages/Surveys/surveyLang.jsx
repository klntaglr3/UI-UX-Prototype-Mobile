import { useSyncExternalStore } from 'react'
import { ConfirmSheet } from '@/features/chw/mobile/v2/pages/Households/HouseholdCreate'
import { DICT } from './surveyDict'

let lang = 'en'
const subs = new Set()
export const setLang = (next) => {
  const value = next || 'en'
  if (value === lang) return
  lang = value
  subs.forEach((fn) => fn())
}
const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn) }

const fill = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`) : s)
const templates = {}
const templatesFor = (l) => (templates[l] ||= Object.entries(DICT[l] || {})
  .filter(([k]) => k.includes('{'))
  .map(([k, v]) => [
    new RegExp(`^${k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '(.+?)')}$`),
    [...k.matchAll(/\{(\w+)\}/g)].map((m) => m[1]), v,
  ]))

export function translate(str, vars) {
  if (typeof str !== 'string') return str
  const d = DICT[lang]
  if (d) {
    if (d[str] !== undefined) return fill(d[str], vars)
    for (const [re, names, v] of templatesFor(lang)) {
      const m = str.match(re)
      if (m) return fill(v, Object.fromEntries(names.map((n, i) => [n, m[i + 1]])))
    }
  }
  return fill(str, vars)
}

/* Para sa component na nakabukas habang nagpapalit ng wika (Surveys page) */
export function useT() {
  useSyncExternalStore(subscribe, () => lang)
  return translate
}

/* Drop-in na kapalit ng ConfirmSheet: isinasalin ang title, text, buttons */
export function TConfirmSheet({ title, text, ok, cancel, busyLabel, ...rest }) {
  return <ConfirmSheet {...rest} title={translate(title)} text={translate(text)} ok={translate(ok)}
    cancel={cancel && translate(cancel)}
    busyLabel={busyLabel && <span className="sv-busy"><i className="sv-busy__spin" aria-hidden="true" />{translate(busyLabel)}</span>} />
}