import { sarvam } from '../server/services/sarvam.js'
import { langNames } from '../shared/languages.ts'
const all = process.argv.includes('--all')
for (const lang of all ? Object.keys(langNames) : ['en', 'hi']) {
  const result = await sarvam('mentor', { trade: 'bakery', focus: 'budget', lang })
  console.log(lang, result)
}
if (all)
  for (const [trade, focus] of [
    ['printing', 'capacity'],
    ['delivery', 'explain'],
    ['tailoring', 'budget'],
  ])
    console.log(trade, await sarvam('mentor', { trade, focus, lang: 'en' }))
