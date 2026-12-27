import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  newOrders,
  markOrders,
  margin,
  interpret,
  apprenticeInput,
  actions,
} from '../src/features/teach/orders.ts'
test('every lab round has a boundary, a miss by one, a larger miss and slack', () => {
  for (let i = 0; i < 200; i++) {
    const orders = newOrders()
    const m = orders.map(margin).sort((a, b) => a - b)
    assert.ok(m[0] < -1 && m[1] === -1 && m[2] === 0 && m[3] > 0)
    assert.ok(orders.every((o) => o.reserved > 0 && o.requested > 0))
    assert.equal(markOrders(orders, [0, 0, 0, 0]).filter(Boolean).length, 2)
    assert.equal(markOrders(orders, [-1, -1, -1, -1]).filter(Boolean).length, 0)
    assert.ok(
      markOrders(
        orders,
        orders.map((o) => Number(o.requested + o.reserved > o.limit)),
      ).every(Boolean),
    )
  }
})
test('rule requests contain no learner answers, and option order cannot change grading', () => {
  for (const reverse of [true, false]) {
    const o = { ...newOrders()[0], reverse }
    const body = apprenticeInput(o, 'Check space')
    assert.deepEqual(Object.keys(body).sort(), ['actions', 'fact', 'rule'])
    for (const i of [0, 1]) assert.equal(interpret(o, body.actions.indexOf(actions[i])), i)
    assert.equal(interpret(o, -1), -1)
  }
})
