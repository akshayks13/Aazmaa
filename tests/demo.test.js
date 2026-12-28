import { test } from 'node:test'
import assert from 'node:assert/strict'
import { demoQuota, prepareOrigin, visitor, DemoLimit } from '../server/http/demo.ts'
import { createAccess } from '../server/http/access.ts'

const origin = 'https://demo.example'
const env = { RENDER: 'true', SARVAM_API_KEY: 'test', AAZMAA_PUBLIC_ORIGIN: origin }
const request = (ip = '192.0.2.1') => ({
  headers: { origin, host: 'api.example', 'cf-connecting-ip': ip },
  socket: {},
})
test('the production UI is explicitly allowed and other origins cannot spend credits', () => {
  const headers = {}
  const response = {
    setHeader: (k, v) => {
      headers[k] = v
    },
  }
  assert.ok(prepareOrigin(request(), response, env))
  assert.equal(headers['Access-Control-Allow-Origin'], origin)
  assert.match(headers['Access-Control-Allow-Headers'], /X-Aazmaa-Call/)
  assert.match(headers['Access-Control-Allow-Headers'], /X-API-Key/)
  const gate = createAccess(env)
  for (const value of [undefined, origin + '.other.site', 'http://demo.example', 'null']) {
    const req = request()
    req.headers.origin = value
    assert.equal(prepareOrigin(req, response, env), false)
    assert.throws(() => gate.authorize(req))
  }
  assert.throws(() => createAccess({ ...env, AAZMAA_PUBLIC_ORIGIN: '*' }))
  assert.equal(createAccess({ ...env, SARVAM_API_KEY: '' }).status(request()).live, false)
  assert.equal(visitor(request(), {}), 'local')
})
test('anonymous calls and AI requests share a network allowance without an invite', () => {
  const gate = createAccess(env)
  const req = request()
  assert.deepEqual(gate.status(req), { live: true, invited: false, voice: true, limited: false })
  for (let i = 0; i < 4; i++) gate.authorize(req, true)
  assert.throws(() => gate.authorize(req, true), DemoLimit)
  assert.equal(gate.status(req).voice, false)
  for (let i = 0; i < 56; i++) gate.authorize(req)
  assert.throws(() => gate.authorize(req), DemoLimit)
  assert.equal(gate.status(req).limited, true)
  assert.equal(gate.status(request('192.0.2.2')).live, true)
})
test('shared demo ceilings hold across visitors and expire separately from hourly limits', () => {
  const allow = demoQuota(),
    hour = 3600000
  for (let n = 0; n < 20; n++) assert.ok(allow('visitor' + n, true, true, 0))
  assert.equal(allow('next', true, true, hour), false)
  for (let n = 0; n < 280; n++) assert.ok(allow('visitor' + n, false, true, hour))
  assert.equal(allow('new', false, true, 23 * hour), false)
  assert.ok(allow('new', true, true, 24 * hour))
  const individual = demoQuota()
  for (let n = 0; n < 4; n++) assert.ok(individual('a', true, true, 0))
  assert.equal(individual('a', true, true, hour - 1), false)
  assert.ok(individual('a', true, true, hour))
})
