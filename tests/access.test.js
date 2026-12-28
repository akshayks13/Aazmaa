import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createAccess } from '../server/http/access.ts'

const code = 'fake-review-invite-number-one'
const second = 'fake-review-invite-number-two'
const env = { HOST: '0.0.0.0', SARVAM_API_KEY: 'fake', AAZMAA_INVITES: code + ',' + second }
const req = () => ({ headers: { host: 'demo.example' }, socket: { remoteAddress: 'localhost' } })
function visit(access, browser, invite) {
  let cookie
  access.visit(
    browser,
    {
      setHeader: (key, v) => {
        assert.equal(key, 'Set-Cookie')
        cookie = v
      },
    },
    invite,
    !invite,
  )
  assert.match(cookie, /HttpOnly; SameSite=Strict; Path=\/api\/; Secure/)
  assert.ok(!cookie.includes(code))
  browser.headers.cookie = cookie.split(';')[0]
}
test('hosted instances fail closed without invites, local live practice stays available', () => {
  const browser = req()
  for (const opts of [{ HOST: '0.0.0.0' }, { RENDER: 'true' }, { AAZMAA_INVITES: 'too-short' }]) {
    const gate = createAccess({ SARVAM_API_KEY: 'dummy', ...opts })
    assert.deepEqual(gate.status(browser), { live: false, invited: false })
    assert.throws(() => gate.authorize(browser))
    assert.throws(() => visit(gate, browser, code))
  }
  assert.ok(createAccess({ SARVAM_API_KEY: 'dummy' }).status(browser).live)
})
test('visits expire, logout invalidates the cookie and attempts never share session tokens', (t) => {
  const gate = createAccess(env),
    a = req(),
    b = req()
  assert.throws(() => visit(gate, a, 'wrong'))
  visit(gate, a, code)
  visit(gate, b, code)
  assert.notEqual(a.headers.cookie, b.headers.cookie)
  const previous = a.headers.cookie
  visit(gate, a, null)
  a.headers.cookie = previous
  assert.throws(() => gate.authorize(a))
  assert.ok(gate.status(b).live)
  const expired = Date.now() + 3600_001
  t.mock.method(Date, 'now', () => expired)
  assert.throws(() => gate.authorize(b))
  assert.equal(gate.status(b).live, false)
})
test('one request allowance per invite, including re-entry and concurrent sessions', () => {
  const gate = createAccess(env),
    a = req(),
    b = req()
  visit(gate, a, code)
  visit(gate, b, code)
  for (let n = 0; n < 120; n++) gate.authorize(n % 2 ? a : b)
  visit(gate, a, code)
  assert.throws(() => gate.authorize(a), /limit/)
  visit(gate, b, second)
  assert.ok(gate.authorize(b))
})
