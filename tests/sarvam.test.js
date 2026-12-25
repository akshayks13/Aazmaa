import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sarvam } from '../server/services/sarvam.js'

test('Sarvam adapter sends server-side credentials and handles voice, matching, drafting and translation with a mock upstream', async (t) => {
  const old = process.env.SARVAM_API_KEY
  t.after(() => {
    if (old === undefined) delete process.env.SARVAM_API_KEY
    else process.env.SARVAM_API_KEY = old
  })
  delete process.env.SARVAM_API_KEY
  await assert.rejects(sarvam('listen', {}), /API key/)
  process.env.SARVAM_API_KEY = 'test-only'
  const responses = [
    { transcript: 'ಎಷ್ಟು?' },
    { audios: ['encoded'] },
    ...['1', 'bad output', '{"trim":25}', 'yes', '{"clarification":"What changed?"}'].map(
      (content) => ({
        choices: [{ message: { content } }],
      }),
    ),
    { translated_text: '25 सेमी' },
  ]
  const req = t.mock.method(globalThis, 'fetch', async (_, options) => {
    assert.equal(options.headers['api-subscription-key'], 'test-only')
    return Response.json(responses.shift())
  })
  assert.deepEqual(await sarvam('listen', { audio: 'YQ==', type: 'audio/webm' }), { text: 'ಎಷ್ಟು?' })
  const audio = req.mock.calls[0].arguments[1].body
  assert.equal(audio.get('file').type, 'audio/webm')
  assert.equal(audio.get('mode'), 'codemix')
  assert.deepEqual(await sarvam('speech', { lang: 'kn', text: 'ಎಷ್ಟು?' }), { audio: 'encoded' })
  assert.equal(JSON.parse(req.mock.calls[1].arguments[1].body).language_code, 'kn-IN')
  assert.deepEqual(await sarvam('intent', { job: 0, text: 'How much extra?' }), { index: 1 })
  assert.deepEqual(await sarvam('intent', { job: 2, text: 'Unrelated' }), { index: -1 })
  assert.deepEqual(await sarvam('draft', { text: '25 cm' }), { trim: 25 })
  assert.deepEqual(await sarvam('match', { reference: 'When?', text: 'कब?' }), { matches: true })
  assert.deepEqual(await sarvam('practice', { text: 'A shop story' }), {
    clarification: 'What changed?',
  })
  assert.deepEqual(await sarvam('translate', { text: '25 cm', lang: 'hi' }), { text: '25 सेमी' })
  assert.equal(responses.length, 0)
})
