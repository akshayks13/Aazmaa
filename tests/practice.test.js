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

test('each action is tied to its own outcome under the same fact, including wrong answers', async () => {
  const { fieldCases } = await import('../src/features/practice/fieldCases.ts')
  for (const item of [...catalogue, ...fieldCases]) {
    const draft = practiceSchema.parse(item)
    for (const i of [0, 1]) {
      const active = draft.alternatives[i]
      assert.ok(active.ifMissed)
      assert.notEqual(active.ifMissed, active.consequence)
      const wrong = decide(draft, i, other(i), true, false)
      const right = decide(draft, i, i, true, false)
      assert.equal(wrong.detail, active.fact + ' ' + active.ifMissed)
      assert.equal(wrong.comparison, right.outcome)
      assert.equal(wrong.otherAction, right.selected)
      assert.equal(right.comparison, wrong.outcome)
      assert.equal(right.otherAction, wrong.selected)
    }
  }
})

test('old studio cases never show the recommended outcome as a consequence of a mistake', () => {
  const item = practiceSchema.parse(catalogue[0])
  delete item.alternatives[0].ifMissed
  const wrong = decide(practiceSchema.parse(item), 0, 1, true, false)
  assert.equal(wrong.detail, item.alternatives[0].fact)
  assert.equal(wrong.comparison, item.alternatives[0].consequence)
  assert.equal(wrong.outcome, undefined)
})

test('a subject alone is not a decisive question', () => {
  const question = catalogue.find((c) => c.id === 'delivery').question
  for (const bad of ['What colour is the van?', 'van', 'What is the weather?', 'Do you like vans?'])
    assert.equal(matches(bad, question), false)
  assert.ok(matches('How many cases fit in the van?', question))
})
