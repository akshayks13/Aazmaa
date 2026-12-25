import { sourceLanguage } from '../../shared/languages'
import { api } from './api'

// Share a pending translation between the transcript and its read-aloud control.
// Keep a small in-memory cache only for this page session.
const translations = new Map()
export async function translatedLine(text, lang) {
  if (sourceLanguage(text, lang) === lang) return text
  const key = JSON.stringify([text, lang])
  if (!translations.has(key)) {
    if (translations.size >= 80) translations.delete(translations.keys().next().value)
    const result = api('ai/translate', { text, lang })
      .then((r) => {
        if (!r.text) throw Error('Translation unavailable.')
        return r.text
      })
      .catch((error) => {
        translations.delete(key)
        throw error
      })
    translations.set(key, result)
  }
  return translations.get(key)
}
