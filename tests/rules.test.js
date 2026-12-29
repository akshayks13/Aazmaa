import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canFinish, blank, judge, receipt, validTrade } from '../shared/rules.ts'
import { room } from '../server/rooms.js'
import { customer } from '../src/features/workshops/dialogue.js'
test('every centimetre of trim is accounted for', () => {
  let pairs = 0,
    fit = 0
  for (let a = 0; a <= 60; a++) {
    assert.equal(canFinish([a], 20), [0, 20, 40, 60].includes(a))
    assert.equal(canFinish([a], 25), false)
    for (let b = 0; b <= 60; b++) {
      const legal = Math.abs(a - b) >= 40
      assert.equal(validTrade(0, { cuts: [a, b] }), legal)
      if (!legal) continue
      pairs++
      const ok = judge(0, { cuts: [a, b] }).ok
      if (ok) fit++
      const expected = Math.max(Math.min(a, b), Math.abs(a - b) - 40, 60 - Math.max(a, b)) >= 20
      assert.equal(ok, expected)
    }
  }
  assert.equal(pairs, 462)
  assert.equal(fit, 6)
  assert.equal(judge(0, { cuts: [10, 50] }).firstLost, 1)
  assert.equal(judge(0, { cuts: [0, 50] }).firstLost, 2)
  assert.equal(judge(0, { cuts: [30] }).complete, false)
})
test('quotes, oven capacity and linked receipts', () => {
  const v = blank()
  assert.equal(judge(1, { ...v, quote: 3000 }).margin, -300)
  assert.equal(judge(1, { ...v, quote: 3600 }).ok, false)
  assert.equal(judge(2, v).early, 90)
  assert.equal(judge(2, { ...v, first: 120 }).ok, false)
  assert.equal(judge(2, { ...v, second: 1040 }).ok, false)
  assert.equal(judge(2, v, { strict: true }).ok, false)
  for (const [cuts, own, quote, total] of [
    [[0, 40], false, 3400, 3700],
    [[10, 50], false, 3400, 3900],
    [[10, 50], true, 3000, 3500],
  ]) {
    let outcome = receipt({ ...v, cuts, quote, own })
    assert.equal(outcome.total, total)
    assert.equal(outcome.ok, total <= 3700)
  }
})
test('scripted conversations preserve the custom number across languages', () => {
  for (const l of ['hi', 'en', 'kn']) assert.match(customer(0, l, { trim: 25 }).answer(1), /25/)
})
test('four roles, approvals, stale changes, reopening, immutable receipts', () => {
  const a = room('create', { role: 3 })
  const join = (role) => room('join', { role, code: a.code })
  const [t, p, b] = [0, 1, 2].map(join)
  assert.throws(() => join(0))
  assert.throws(() => room('state', { code: a.code, key: 'bogus' }))
  const v = { ...blank(), cuts: [10, 50] }
  const as = (actor, action, extra = {}) =>
    room(action, { key: actor.key, code: a.code, revision: room('state', actor).revision, ...extra })
  assert.throws(() => as(b, 'offer', { value: { ...v, batches: [0, 1] } }))
  for (const side of [t, p, b]) {
    as(side, 'offer', { value: v })
    assert.throws(() => as(side, 'approve', { trade: side.me }))
    as(a, 'approve', { trade: side.me })
  }
  assert.throws(() => room('return', { ...a, trade: 0 }))
  const original = as(a, 'state').completion
  assert.equal(original.result.total, 3900)
  assert.throws(() => as(a, 'approve', { trade: 1 }))
  as(a, 'return', { trade: 1 })
  as(p, 'offer', { value: { ...v, own: true, quote: 3000 } })
  const final = as(a, 'approve', { trade: 1 })
  assert.equal(final.result.total, 3500)
  assert.equal(final.history[0].result.total, 3900)
  assert.equal(final.history[0].id, original.id)
  assert.notEqual(final.completion.id, original.id)
  assert.equal(receipt(Object.assign(blank(), ...final.history[0].offers)).total, 3900)
  assert.equal(final.history[0].offers[1].quote, 3400)
  as(a, 'reset')
  const reset = as(a, 'state')
  assert.equal(reset.completion, null)
  assert.equal(reset.history.length, 2)
  assert.deepEqual(
    reset.history.map((h) => h.result.total),
    [3500, 3900],
  )
})
