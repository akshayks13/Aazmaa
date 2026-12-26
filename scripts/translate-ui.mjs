import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { strings } from './locale-source.mjs'
import { checkNumbers } from '../shared/translation.ts'
import { setTimeout as delay } from 'node:timers/promises'
const languages = {
  hi: 'Hindi',
  kn: 'Kannada',
  ta: 'Tamil',
  te: 'Telugu',
  ml: 'Malayalam',
  bn: 'Bengali',
  mr: 'Marathi',
  gu: 'Gujarati',
  pa: 'Punjabi (Gurmukhi)',
  od: 'Odia',
}
const queue = []
const skip = [
  'Samvaad',
  'X-Aazmaa-Call',
  ...Object.values(languages),
  'Punjabi',
  'English',
  'Aazmaa',
  'status live',
  'card theme',
  'card practiceCard theme',
  'Content-Type',
  'Cache-Control',
  'QR',
  'Prism',
  'Sarvam Prism',
  'Document AI',
  'Gemma 4',
  'JSON',
  'Bulbul',
  'Saaras',
  'Katra',
  'Sauda',
  'Do Taraf',
  'PDF',
  'Dictate',
  'NotAllowedError',
  'START_SPEECH',
  'Simran',
  'Shubh',
]
const sources = strings().filter(
  (s) => !skip.includes(s) && !/a about an are|^[A-Z]+$|^(?:M\d|[a-z]+\s[a-z]+\s?theme)/.test(s),
)
for (const [code, lang] of Object.entries(languages)) {
  const path = 'src/i18n/messages/' + code + '.json'
  const dict = existsSync(path) ? JSON.parse(readFileSync(path)) : {}
  const missing = sources.filter((s) => !dict[s])
  console.log(code, missing.length)
  if (process.argv.includes('--check') && missing.length) console.log(missing)
  if (process.argv.includes('--check')) {
    if (missing.length) process.exitCode = 1
    for (const [key, value] of Object.entries(dict)) {
      checkNumbers(key, value)
      if (key.includes('@') && !value.includes('@'))
        throw Error(code + ' missing placeholder in ' + key)
    }
    continue
  }
  if (!process.env.SARVAM_API_KEY) throw Error('Missing key')
  for (const key of Object.keys(dict)) if (!sources.includes(key)) delete dict[key]
  writeFileSync(path, JSON.stringify(dict, null, 2) + '\n')
  for (let i = 0; i < missing.length; i += 6)
    queue.push({ code, path, lang, dict, keys: missing.slice(i, i + 6), tries: 0 })
}
async function worker() {
  while (queue.length) {
    const task = queue.shift()
    const { lang, code, path, dict, keys, tries } = task
    try {
      const r = await fetch('https://api.sarvam.ai/v2/chat/completions', {
        method: 'POST',
        headers: {
          'api-subscription-key': process.env.SARVAM_API_KEY,
          'content-type': 'application/json',
        },
        signal: AbortSignal.timeout(100000),
        body: JSON.stringify({
          model: 'sarvam-105b-conversations',
          temperature: 0.3,
          max_tokens: 4000,
          messages: [
            {
              role: 'system',
              content:
                'Translate English microcopy for an Indian apprenticeship simulator to natural, concise ' +
                lang +
                ' using its native script. Context: learners practice decisions in different professions. Keep all digits exactly as in source. When a number is written as a word you MUST use words in the translation, never change words like one, two, five, six to digits. Preserve punctuation, currency, @ placeholders and product names. Use brief phone-friendly labels. Translate even single words. No explanations. Return only a valid JSON object with exactly the same number keys as the input, each value the translated string.',
            },
            { role: 'user', content: JSON.stringify(Object.fromEntries(keys.map((s, i) => [i, s]))) },
          ],
        }),
      })
      if (!r.ok) {
        if ([401, 402, 403].includes(r.status)) throw Error('Review key and credits')
        throw Error('HTTP ' + r.status)
      }
      const raw = (await r.json()).choices[0].message.content
      const output = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1))
      for (const [i, s] of keys.entries()) {
        const t = output[i]
        if (
          !t ||
          typeof t !== 'string' ||
          (s.includes('@') && !t.includes('@')) ||
          t.length > s.length * 5 + 24
        )
          continue
        try {
          dict[s] = checkNumbers(s, t.trim())
        } catch {}
      }
      writeFileSync(path, JSON.stringify(dict, null, 2) + '\n')
    } catch (e) {
      if (e.message.includes('Review key')) throw e
      console.log(code, keys.length, e.message.slice(0, 25))
      await delay(10000)
    }
    const retry = keys.filter((s) => !dict[s])
    if (retry.length && tries < 2) queue.push({ ...task, keys: retry, tries: tries + 1 })
    if (queue.length % 20 === 0) console.log('Remaining groups', queue.length)
    await delay(1300)
  }
}
await Promise.all(Array.from({ length: 3 }, worker))
