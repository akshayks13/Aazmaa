import { test } from 'node:test'
import assert from 'node:assert/strict'
import { agentSettings, signAgent } from '../server/services/samvaad.ts'
import { handleApi } from '../server/http/api.ts'
import { speechFrame } from '../server/services/voice.ts'
const env = {
  SARVAM_API_KEY: 'fake-test',
  SARVAM_AGENT_API_KEY: 'test-agent-key',
  SARVAM_ORG_ID: 'demo',
  SARVAM_WORKSPACE_ID: 'one',
  SARVAM_AGENT_ID: 'case',
}
const path = '/api/samvaad/orgs/demo/workspaces/one/apps/case/url'

test('SDK settings require all identifiers and never include the subscription key', () => {
  assert.equal(agentSettings({ ...env, SARVAM_AGENT_ID: '' }), null)
  assert.equal(agentSettings({ ...env, SARVAM_AGENT_API_KEY: ' ' }), null)
  assert.equal(agentSettings({ ...env, SARVAM_API_KEY: '' }), null)
  assert.equal(agentSettings({ ...env, SARVAM_ORG_ID: '../demo' }), null)
  assert.deepEqual(agentSettings(env), { org_id: 'demo', workspace_id: 'one', app_id: 'case' })
})

test('managed calls sign only the configured agent, require the app header and filter the response', async (t) => {
  const old = process.env
  process.env = { ...old, ...env }
  t.after(() => {
    process.env = old
  })
  const session = { url: 'wss://example.invalid/demo', reference_id: 'test' }
  const request = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(
      url,
      'https://apps.sarvam.ai/api/app-runtime/orgs/demo/workspaces/one/apps/case/url?interaction_type=call',
    )
    assert.equal(options.headers['X-API-Key'], env.SARVAM_AGENT_API_KEY)
    return Response.json({ ...session, other: 'private' })
  })
  const res = {
    setHeader() {},
    end(s) {
      this.body = JSON.parse(s)
    },
  }
  const req = { method: 'GET', headers: { host: 'demo' }, socket: {} }
  await handleApi(req, res, path)
  assert.ok(res.body.error)
  res.body = null
  req.headers['x-aazmaa-call'] = 'start'
  req.headers.origin = 'https://other.invalid'
  await handleApi(req, res, path)
  assert.ok(res.body.error)
  res.body = null
  await assert.rejects(signAgent(path.replace('case', 'other')))
  assert.equal(request.mock.callCount(), 0)
  req.headers.origin = 'https://demo'
  await handleApi(req, res, path)
  assert.deepEqual(res.body, session)
  assert.equal(request.mock.callCount(), 1)
})
test('Saaras receives the original PCM bytes in the required envelope', () => {
  const bytes = Buffer.from([254, 255, 1, 0])
  const { audio } = JSON.parse(speechFrame(bytes))
  assert.equal(audio.sample_rate, '16000')
  assert.deepEqual(Buffer.from(audio.data, 'base64'), bytes)
})

test('a rejected agent key never echoes provider details or credentials', async (t) => {
  const old = process.env
  process.env = { ...old, ...env }
  t.after(() => {
    process.env = old
  })
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ message: env.SARVAM_AGENT_API_KEY }, { status: 401 }),
  )
  await assert.rejects(signAgent(path), { message: 'Voice unavailable.' })
})
