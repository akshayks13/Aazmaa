import { useEffect, useState, useMemo } from 'react'
import { useApp } from '../app/context'

const load = import.meta.glob('./messages/*.json', { import: 'default' })
const none = {}
export function useUI() {
  return useApp().ui
}
export function useMessages(lang) {
  const [current, set] = useState({ lang: 'en', dict: none })
  useEffect(() => {
    let active = true
    document.documentElement.lang = lang === 'od' ? 'or' : lang
    if (lang !== 'en')
      load['./messages/' + lang + '.json']?.()
        .then((dict) => {
          if (active) set({ lang, dict })
        })
        .catch(() => {
          if (active) {
            document.documentElement.lang = 'en'
            set({ lang, dict: none, failed: true })
          }
        })
    return () => {
      active = false
    }
  }, [lang])
  const ui = useMemo(() => translator(current.lang === lang ? current.dict : none), [lang, current])
  return { ui, languageUnavailable: current.lang === lang && current.failed }
}

// Translate authored UI strings only. Never send the rendered page, user
// answers, drafts or form values to a translation service.
export function translator(dict) {
  const lookup = new Map(Object.entries(dict).map(([k, v]) => [k.toLowerCase(), v]))
  const find = (s) => lookup.get(s.toLowerCase())
  return (value) => {
    if (typeof value !== 'string' || !lookup.size || !/[a-z]/i.test(value)) return value
    const clean = value.trim().replace(/\s+/g, ' ')
    const translated = find(clean)
    if (translated) return translated
    const strip = 'The printer needs one unbroken @ cm strip of that border for a keepsake invitation.'
    const number = clean.match(/^The printer needs one unbroken (\d+) cm strip/)
    if (number && find(strip)) return find(strip).replace('@', number[1])
    // Legacy workshop summaries interleave monetary values, times and labels.
    return value
      .split(/(−?₹?[0-9]+(?:[:,][0-9]+)*| · |[“”])/)
      .map((chunk) => {
        const term = chunk.trim()
        const local = find(term)
        return local ? chunk.replace(term, () => local) : chunk
      })
      .join('')
  }
}
