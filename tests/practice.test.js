import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalogue } from '../src/features/practice/catalogue.ts'
import { practiceSchema, decide, matches, other } from '../shared/practice.ts'
import { parseDraft, checkNumbers } from '../server/services/practice.ts'
test('each scenario changes the correct action and distinguishes checking from guessing', () => {
  for (const item of catalogue) {
    const draft = practiceSchema.parse(item)
    assert.equal(draft.id, undefined)
    assert.equal(matches(item.question, item.question), true)
    for (const i of [0, 1]) {
      assert.equal(decide(draft, i, i, true, false).independent, true)
      assert.equal(decide(draft, i, i, true, true).independent, false)
      assert.equal(decide(draft, i, i, false, false).ok, false)
      assert.equal(decide(draft, i, other(i), true, false).ok, false)
    }
  }
})
test('draft validates the two variants and does not forward private input fields', () => {
  const sample = { ...catalogue[0], story: 'private' }
  assert.equal(parseDraft(JSON.stringify(sample)).draft.story, undefined)
  assert.throws(() => parseDraft('no output'))
  assert.throws(() =>
    parseDraft(
      JSON.stringify({ ...sample, alternatives: [sample.alternatives[0], sample.alternatives[0]] }),
    ),
  )
})
test('number changes in translation are rejected', () => {
  assert.throws(() => checkNumbers('25 cm', '20 सेमी'))
  assert.equal(checkNumbers('₹3,500 for 200', '200 के लिए ₹3500'), '200 के लिए ₹3500')
})

test('only prefill a supported keepsake length, never the shortfall', async () => {
  const { verifiedStrip } = await import('../shared/strip.ts')
  const story = 'Save 25 cm after two 40 cm panels from 100 cm. That needs 105 cm.'
  assert.equal(verifiedStrip(story, 5), null)
  assert.equal(verifiedStrip(story, 25), null) // More than one non-panel length, require review.
  assert.equal(verifiedStrip('Save 25 cm after two 40 cm panels from 100 cm.', 25), 25)
  assert.equal(verifiedStrip('१५ सेमी', 15), 15)
  assert.equal(verifiedStrip('೨೫ ಸೆಂಮೀ', 25), 25)
  assert.equal(verifiedStrip('25.5 cm', 5), null)
  assert.equal(verifiedStrip('35 cm or 25 cm', 25), null)
  assert.equal(verifiedStrip('Save some cloth', 20), null)
})
