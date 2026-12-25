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
