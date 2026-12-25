// Optional live test. Uses fictional text and consumes translation and voice credits.
import { translateLine } from '../shared/translation.ts'
import { langNames } from '../shared/languages.ts'
import { sarvam } from '../server/services/sarvam.js'
if (!process.env.SARVAM_API_KEY) throw Error('Set SARVAM_API_KEY in .env first')
for (const lang of Object.keys(langNames)) {
  const original = 'Can the van carry all 6 boxes?'
  try {
    const text = await translateLine(original, (input) => sarvam('translate', { text: input, lang }))
    if (!text || (lang !== 'en' && text === original)) throw Error('Translation missing')
    const { audio } = await sarvam('speech', { text, lang })
    if (!audio || audio.length < 2000) throw Error('Audio missing')
    console.log(lang, 'passed')
  } catch (e) {
    console.error(lang, 'failed', e.message.slice(0, 80))
    process.exitCode = 1
  }
}
