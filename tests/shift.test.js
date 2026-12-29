import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  shiftSchema,
  checkTransfer,
  transferPair,
  reviewSlip,
  batches,
  feasible,
  inspect,
  alternatives,
  trades,
} from '../shared/shift.ts'
import { templates } from '../src/features/shift/catalogue.js'
import { lessonFocus, classExample } from '../src/features/shift/lesson.ts'
import { extractShift } from '../server/services/shift.ts'
const preset = (trade) => shiftSchema.parse({ trade, ...templates[trade] })
test('class review separates missed decisions from missing pairs and includes valid refusals', () => {
  const job = preset('printing')
  const first = { partner: 1, late: 0 }
  const slip = { job, id: crypto.randomUUID(), checked: true, first, plan: first, decline: true }
  const plan = { partner: 2, late: 0 }
  const { record, orders } = classExample(job, 'budget', 0)
  const right = orders.map((row) => row.expected)
  const missed = reviewSlip(job, { ...slip, ...record, transfer: [0, 0] })
  const kept = reviewSlip(job, {
    ...slip,
    ...record,
    first: plan,
    plan,
    decline: false,
    transfer: right,
  })
  const failed = reviewSlip(job, { ...slip, ...record, decline: false, transfer: [-1, -1] })
  assert.deepEqual(lessonFocus([reviewSlip(job, slip), missed, kept, failed]), {
    matched: 2,
    missed: 1,
    budget: 2,
    capacity: 1,
    focus: 'budget',
  })
  assert.equal(lessonFocus([kept]).focus, 'explain')
})

test('reteaching pairs target the observed error and keep both decisions distinct', () => {
  for (const focus of ['budget', 'capacity', 'explain']) {
    const job = preset('delivery')
    for (let i = 0; i < 32; i++) {
      const { record, orders } = classExample(job, focus, i)
      assert.ok(orders.every((row) => row.job.trade !== job.trade))
      assert.equal(
        orders.some((row) => row.expected === -1),
        focus !== 'capacity',
      )
      assert.notEqual(orders[0].expected, orders[1].expected)
      assert.equal(checkTransfer({ ...record, transfer: orders.map((row) => row.expected) }).score, 2)
    }
  }
})
test('every shift starts solvable, conserves whole batches and permits a legal recovery', () => {
  for (const trade of trades) {
    const job = preset(trade)
    assert.ok(feasible(job).length > 0)
    const choices = alternatives(job)
    assert.ok(choices.length > 0)
    for (const plan of choices) {
      assert.equal(plan.own + plan.partner + plan.late, Math.ceil(job.quantity / job.size))
      assert.ok(plan.own <= job.slots - job.reserved - 1)
      assert.ok(plan.partner >= plan.prepaid)
      assert.equal(plan.cost, job.fee * (plan.prepaid + (plan.partner - plan.prepaid) * 2))
      assert.ok(plan.cost <= job.budget && plan.late <= job.later)
    }
  }
  assert.equal(batches(preset('printing')), 8)
  assert.ok(feasible(preset('delivery'), 0).length >= 2)
})
test('a cheap opening can close every recovery, while a second prepaid run fits exactly', () => {
  const job = preset('printing')
  assert.ok(inspect(job, { partner: 1, late: 0 }).ok)
  assert.equal(feasible(job, 1).length, 0)
  assert.equal(inspect(job, { partner: 2, late: 0 }, 1).excess, 200)
  assert.equal(feasible(job, 2)[0].cost, 400)
  assert.equal(alternatives(job)[0].prepaid, 2)
  assert.throws(() => inspect(job, { partner: 0, late: 0 }, 1))
  assert.throws(() => inspect(job, { partner: 0, late: 0.2 }))
  assert.throws(() => inspect(job, { partner: 5, late: 4 }))
  assert.deepEqual(feasible(job, 1, 0).length, 1)
})
test('invalid shifts and unreviewed values cannot enter a simulation', () => {
  const j = preset('bakery')
  for (const patch of [
    { quantity: 0 },
    { quantity: 961 },
    { quantity: 1.2 },
    { size: 0 },
    { trade: '../path' },
    { reserved: 6 },
    { slots: 25 },
    { fee: -1 },
    { title: '  ' },
    { story: 'private' },
  ])
    assert.equal(shiftSchema.safeParse({ ...j, ...patch }).success, false)
  const story = 'We need २०० buns, 40 per tray. ₹1,500 budget. 2.5 hours.'
  const facts = extractShift(
    JSON.stringify({
      quantity: { value: 200, quote: '200 buns' },
      size: { value: 40, quote: '40 per tray' },
      fee: { value: 20, quote: '20' },
      slots: { value: 2, quote: '2' },
      later: { value: 1, quote: '1 batch later' },
      budget: { value: 1500, quote: '₹1,500 budget' },
    }),
    story,
  )
  assert.deepEqual(Object.keys(facts.evidence), ['quantity', 'size', 'budget'])
  assert.throws(() => extractShift('Not JSON', story))
})
test('teacher checks the original numbers and choices, never a claimed score', () => {
  const job = preset('printing')
  const first = { partner: 1, late: 0 }
  const slip = { job, id: crypto.randomUUID(), checked: true, first, plan: first, decline: true }
  assert.equal(reviewSlip(job, slip).correctRefusal, true)
  assert.equal(reviewSlip(job, { ...slip, decline: false }).kept, false)
  for (const changed of [
    { kept: true },
    { job: { ...job, budget: 900 } },
    { first: { partner: 0, late: 0 } },
    { plan: { partner: 0, late: 1 } },
    { id: 'bad' },
  ])
    assert.throws(() => reviewSlip(job, { ...slip, ...changed }))
})

test('unseen pairs change trades, vary one fact and always require different decisions', () => {
  for (let i = 0; i < 160; i++) {
    const id = ((i * 2654435761) >>> 0).toString(16).padStart(8, '0') + '-1111-4111-8111-111111111111'
    const job = preset(trades[i % 4])
    const slip = { id, job, transfer: [0, 0] }
    const [a, b] = transferPair(slip)
    assert.notEqual(job.trade, a.trade)
    assert.equal(Math.abs(a.reserved - b.reserved), 1)
    assert.deepEqual({ ...a, reserved: b.reserved }, b)
    const answers = [a, b].map((j) => {
      shiftSchema.parse(j)
      const need = batches(j) - (j.slots - j.reserved - 1) - j.later
      return need * j.fee > j.budget ? -1 : need
    })
    assert.notEqual(answers[0], answers[1])
    assert.equal(checkTransfer(slip).score, 0)
    assert.equal(checkTransfer({ ...slip, transfer: answers }).score, 2)
  }
})
test('a transfer miss prices the actual reservation, including rush fees, short openings and refusals', () => {
  const job = preset('printing')
  const pair = { job, id: '00000000-1111-4111-8111-111111111111' }
  const [a, b] = checkTransfer({ ...pair, transfer: [0, 0] }).rows
  assert.deepEqual(a.comparison, { openingShort: 0, advance: 0, rush: 200, cost: 200, excess: 100 })
  assert.deepEqual(b.comparison, { openingShort: 1, advance: 0, rush: 400, cost: 400, excess: 300 })
  const [refused, prepaid] = checkTransfer({ ...pair, transfer: [-1, 2] }).rows
  assert.equal(refused.comparison, null)
  assert.deepEqual(prepaid.comparison, {
    openingShort: 0,
    advance: 200,
    rush: 0,
    cost: 200,
    excess: 100,
  })
  assert.ok(checkTransfer({ ...pair, transfer: [1, -1] }).rows.every((r) => r.comparison === null))
  for (const invalid of [undefined, 0.5, -2, NaN])
    assert.throws(() => checkTransfer({ ...pair, transfer: [invalid, 0] }))
})
test('classroom recomputes both answers and rejects invalid or invented results', () => {
  const job = preset('printing'),
    first = { partner: 2, late: 0 }
  const slip = {
    id: '00000000-1111-4111-8111-111111111111',
    job,
    checked: true,
    first,
    plan: first,
    decline: false,
  }
  assert.equal(reviewSlip(job, slip).assessment, null)
  assert.equal(reviewSlip(job, { ...slip, transfer: [1, -1] }).assessment.score, 2)
  assert.equal(reviewSlip(job, { ...slip, transfer: [1, 2] }).assessment.score, 1)
  for (const transfer of [[1], [-2, 0], [0, 10], ['1', 0], { score: 2 }])
    assert.throws(() => reviewSlip(job, { ...slip, transfer }))
})
