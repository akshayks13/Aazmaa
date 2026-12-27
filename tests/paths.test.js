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

test('translation retries a changed number only once and checks every marked amount', async () => {
  const { translateLine, numberWarning } = await import('../shared/translation.ts')
  const inputs = []
  const result = await translateLine('6 cases for ₹1,200', async (text) => {
    inputs.push(text)
    if (inputs.length === 1) throw Error(numberWarning)
    return { text: '₹[1,200] में [६] बक्से' }
  })
  assert.equal(result, '₹1,200 में 6 बक्से')
  assert.deepEqual(inputs, ['6 cases for ₹1,200', '[6] cases for ₹[1,200]'])
  for (const bad of ['[7] boxes', 'six boxes', '[6] and [6] boxes', '[6] boxes for 8 people']) {
    let calls = 0
    await assert.rejects(
      translateLine('6 boxes', async () => ({ text: ++calls === 1 ? 'six boxes' : bad })),
      /Numbers changed/,
    )
    assert.equal(calls, 2)
  }
  let calls = 0
  await assert.rejects(
    translateLine('6 boxes', async () => {
      calls++
      throw Error('offline')
    }),
    /offline/,
  )
  assert.equal(calls, 1)
})

test('a direct reply sends named actions to Prism without a hidden condition or score', async (t) => {
  const { sarvam } = await import('../server/services/sarvam.js')
  const old = process.env.SARVAM_API_KEY
  t.after(() => {
    if (old === undefined) delete process.env.SARVAM_API_KEY
    else process.env.SARVAM_API_KEY = old
  })
  process.env.SARVAM_API_KEY = 'test-only'
  const choices = ['first', 'second', 'unclear']
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.ok(url.endsWith('/v2/systemone'))
    const input = JSON.parse(options.body)
    assert.deepEqual(input.state, { reply: 'a response' })
    assert.equal(input.questions.action.criteria.first, 'Print the chosen name')
    assert.equal(input.questions.action.criteria.second, 'Leave the artist unnamed')
    const choice = choices.shift()
    return Response.json({
      answers: {
        action: {
          type: 'choice',
          choice,
          probabilities: { first: 0.01, second: 0.01, unclear: 0.01, [choice]: 0.98 },
        },
      },
    })
  })
  for (const expected of [0, 1, -1]) {
    const out = await sarvam('decision', {
      text: 'a response',
      actions: ['Print the chosen name', 'Leave the artist unnamed'],
      answer: 1,
      fact: 'private',
    })
    assert.equal(out.choice, expected)
  }
})

test('a confident miss prompts cross-job practice once and clears after recovery', () => {
  const miss = { practice: 'radio', fieldTest: true, id: 50, confidence: 'Sure', ok: false }
  const practice = { practice: 'delivery', id: 51, ok: true }
  assert.equal(studyPlan([miss])[0].rebuild, true)
  assert.equal(studyPlan([miss, { ...practice, id: 39 }])[0].rebuild, true)
  assert.equal(studyPlan([miss, practice])[0].rebuild, false)
  assert.equal(studyPlan([miss, { ...miss, id: 60, ok: true, independent: true }])[0].rebuild, false)
})

test('local practice advances without granting independent or delayed recall credit', () => {
  const guided = { guided: true }
  const van = { id: 1, practice: 'delivery', ok: true, independent: false }
  const radio = { id: 2, practice: 'radio', ok: true, independent: false, fieldTest: true, side: 0 }
  const local = studyPlan([van], 2, guided)[0]
  assert.equal(local.ready, true)
  assert.equal(local.cases[0].solved, false)
  assert.equal(local.cases[0].retry, false)
  assert.equal(studyPlan([van], 2)[0].ready, false)
  assert.equal(studyPlan([{ ...van, ok: false }], 2, guided)[0].ready, false)
  const later = { ...radio, id: 90000000, side: 1 }
  const completed = studyPlan([van, radio, later], later.id, guided)[0]
  assert.equal(completed.dueNow, false)
  assert.equal(completed.recall, false)
  assert.equal(studyPlan([van, radio], 3)[0].dueNow, true)
  const failed = studyPlan([van, { ...radio, ok: false, confidence: 'Sure' }], 3, guided)[0]
  assert.equal(failed.dueNow, true)
  assert.equal(failed.rebuild, true)
  assert.notEqual(failed.recommendation.item.id, 'delivery')
})
