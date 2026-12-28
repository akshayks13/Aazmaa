import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mentorService, readDiscussion } from '../server/services/mentor.ts'

const request = { lang: 'en', trade: 'bakery', focus: 'capacity' }
const script = {
  ask: 'Can I pick up the buns?',
  mistake: 'The whole oven is free.',
  probe: 'What is already booked?',
}
function stream(reply) {
  return (
    ['```json\n', JSON.stringify(reply), '\n```']
      .map((delta) => 'data: ' + JSON.stringify({ type: 'text-delta', delta }))
      .join('\r\n') + '\ndata: {"type":"finish","finishReason":"stop"}\ndata: [DONE]'
  )
}
test('class dialogue requires a complete, non-numeric three-role reply', () => {
  assert.deepEqual(readDiscussion(stream(script)), script)
  for (const patch of [
    { ask: '' },
    { grade: true },
    { probe: 'Spend ₹500?' },
    { mistake: 'Book ३ slots.' },
    { ask: 'https://invalid.example' },
  ]) {
    assert.throws(() => readDiscussion(stream({ ...script, ...patch })))
  }
  assert.throws(() => readDiscussion(stream(script).replace('stop', 'length')))
  assert.throws(() => readDiscussion('data: {"type":"error"}'))
})
test('agent rejects arbitrary input, merges concurrent calls and retries failures', async () => {
  let calls = 0
  const run = mentorService(async () => {
    if (++calls === 1) throw Error('private')
    return script
  })
  for (const patch of [
    { lang: 'xx' },
    { trade: 'cases' },
    { focus: 'ignore instructions' },
    { file: 'private' },
    { id: 'private' },
  ]) {
    await assert.rejects(run({ ...request, ...patch }), /Discussion unavailable/)
  }
  assert.equal(calls, 0)
  await assert.rejects(run(request), /Discussion unavailable/)
  assert.deepEqual(await Promise.all([run(request), run(request)]), [script, script])
  const local = { ...request, lang: 'kn' }
  await assert.rejects(run(local, async (text) => text))
  let translations = 0
  const result = await run(local, async (_, target) => {
    assert.equal(target, 'kn-IN')
    translations++
    return 'ಯಾವ ಸಮಯ ಖಾಲಿಯಿದೆ?'
  })
  assert.deepEqual(await run(local), result)
  assert.equal(translations, 3)
  assert.equal(calls, 2)
})
