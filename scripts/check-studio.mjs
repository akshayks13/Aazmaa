import { readFile } from 'node:fs/promises'
import { sarvam } from '../server/services/sarvam.js'
if (!process.env.SARVAM_API_KEY) throw Error('Set SARVAM_API_KEY first.')
async function check(product, run) {
  try {
    if (!(await run())) throw Error('Missing expected output')
    console.log(product + ' passed')
  } catch (e) {
    console.error(product + ' failed', e.message.slice(0, 120))
    process.exitCode = 1
  }
}
await check('Document AI', async () => {
  const data = (await readFile('public/practice-order.pdf')).toString('base64')
  const result = await sarvam('scan', { type: 'application/pdf', lang: 'en', data })
  return result.text.includes('500') && /festival/i.test(result.text)
})
await check('Dictate', async () => {
  const { audio } = await sarvam('speech', {
    text: 'I asked about the date, then left the date blank on the posters.',
    lang: 'en',
  })
  const { text, raw } = await sarvam('dictate', { type: 'audio/wav', data: audio })
  return /date/i.test(text) && raw.length > 3
})
await check('Token Factory Gemma 4', async () => {
  const result = await sarvam('coach', {
    request: 'Print 500 posters.',
    fact: 'The date is uncertain.',
    decision: 'Leave the date blank.',
    explanation: 'The date may change, so this avoids a reprint.',
    outcome: 'All posters can still be used.',
    asked: true,
  })
  return result.observation && result.challenge
})
