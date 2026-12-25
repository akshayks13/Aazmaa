import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PDFDocument } from 'pdf-lib'
import { readPage, scan, dictate } from '../server/services/sources.ts'
import { coachRequest, parseCoach } from '../server/services/coach.ts'
import { fieldCases } from '../src/features/practice/fieldCases.ts'
import { studyPlan } from '../src/features/practice/transfer.ts'
import { catalogue } from '../src/features/practice/catalogue.ts'
import { practiceSchema } from '../shared/practice.ts'
test('all paths have a distinct held-out test and cover every practice case once', () => {
  const plan = studyPlan([])
  assert.deepEqual(
    plan.flatMap((p) => p.cases.map((c) => c.item.id)).sort(),
    catalogue.map((c) => c.id).sort(),
  )
  assert.equal(new Set(plan.map((p) => p.test.id)).size, 4)
  for (const item of fieldCases) {
    practiceSchema.parse(item)
    assert.ok(!catalogue.some((c) => c.id === item.id))
  }
})
test('recall needs an independent solve under the other condition after a day', () => {
  const first = { practice: 'radio', fieldTest: true, independent: true, id: 100, side: 0 }
  const day = 86400000
  assert.equal(studyPlan([first], day)[0].dueNow, false)
  assert.equal(studyPlan([first], day + 100)[0].dueNow, true)
  const test = (after) =>
    studyPlan([first, { ...first, side: 1, id: first.id + day, ...after }])[0].recall
  assert.equal(test({}), true)
  assert.equal(test({ side: 0 }), false)
  assert.equal(test({ id: day }), false)
  assert.equal(test({ independent: false }), false)
})
test('Document AI reads one complete page in source order, rejecting blank or partial input', async () => {
  const doc = {
    pages: [
      {
        blocks: [
          { text: 'second', reading_order: 2 },
          { text: 'first', reading_order: 1 },
        ],
      },
    ],
  }
  assert.deepEqual(readPage({ documents: [doc] }), { text: 'first\nsecond' })
  assert.throws(() => readPage({ documents: [{ ...doc, partial: true }] }))
  assert.throws(() => readPage({ documents: [{ pages: [{ blocks: [] }] }] }))
  const pdf = await PDFDocument.create()
  pdf.addPage()
  pdf.addPage()
  let sent = false
  await assert.rejects(
    scan({ type: 'application/pdf', data: await pdf.saveAsBase64() }, 'en-IN', () => {
      sent = true
    }),
    /single-page/,
  )
  assert.equal(sent, false)
})
test('Dictate exposes raw wording and degraded output. Empty speech is rejected', async () => {
  const audio = { type: 'audio/wav', data: 'YQ==' }
  const note = await dictate(audio, async (path, form) => {
    assert.equal(path, 'v2/dictate')
    assert.equal(form.get('file').name, 'source.wav')
    return { transcript: 'five', text: '5', degraded: null }
  })
  assert.deepEqual(note, { raw: 'five', text: '5', degraded: false })
  await assert.rejects(
    dictate(audio, async () => ({ transcript: '', text: '' })),
    /No speech/,
  )
})
test('coach receives only selected attempt fields and cannot set a grade', () => {
  const body = coachRequest({
    request: 'Print',
    fact: 'Date unclear',
    decision: 'Wait',
    explanation: 'Not final',
    outcome: 'Avoid reprints',
    asked: true,
    story: 'private',
    score: 2,
  })
  assert.equal(body.model, 'gemma4')
  assert.ok(!body.messages[1].content.includes('private'))
  assert.deepEqual(parseCoach('{"observation":"Good","challenge":"What if?","score":10}'), {
    observation: 'Good',
    challenge: 'What if?',
  })
  assert.throws(() => parseCoach('{"score":10}'))
})
