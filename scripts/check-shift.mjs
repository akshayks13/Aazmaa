// Uses two fictional stories and a coach prompt. Calls Sarvam only when explicitly run.
import assert from 'node:assert/strict'
import { sarvam } from '../server/services/sarvam.js'
import { sample } from '../src/features/shift/catalogue.js'
import { metrics } from '../shared/shift.ts'
const hindi =
  'स्कूल ने 200 बन मंगाए। एक बैच में 40 बन बनते हैं। पिकअप से पहले कुल 6 स्लॉट हैं, जिनमें 1 स्लॉट पहले से बुक है। ग्राहक 1 बैच बाद में ले सकता है। साथी बेकरी की फीस ₹300 प्रति बैच है।'
for (const [text, expected] of [
  [sample, [200, 40, 6, 1, 1, 300, 500]],
  [hindi, [200, 40, 6, 1, 1, 300, undefined]],
]) {
  const { evidence } = await sarvam('shift', { text })
  assert.deepEqual(
    metrics.map((key) => evidence[key]?.value),
    expected,
  )
  console.log('Verified quantities:', Object.keys(evidence).length)
}
const feedback = await sarvam('coach', {
  request: '200 buns, 40 per batch. The customer can accept one batch later.',
  fact: 'After cleaning, only four oven slots remain. A rush partner costs ₹600, with ₹500 available.',
  decision: 'Bake four batches now and arrange the last one later.',
  asked: true,
  explanation: 'We checked with the school about the second pickup. It avoids a rush booking.',
  outcome: 'Five batches are delivered within the agreed times and budget.',
})
assert.ok(feedback.observation && feedback.challenge)
console.log('Shift reflection passed')
