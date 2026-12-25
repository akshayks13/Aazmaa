import { translateLine } from '../../shared/translation'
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
    const result = translateLine(text, (input) => api('ai/translate', { text: input, lang })).catch(
      (error) => {
        translations.delete(key)
        throw error
      },
    )
    translations.set(key, result)
  }
  return translations.get(key)
}
