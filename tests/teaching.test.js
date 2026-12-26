import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assessRule } from '../shared/teaching.ts'
import { interpretAction, prismRequest } from '../server/services/prism.ts'
import { langNames, sourceLanguage, languageCode } from '../shared/languages.ts'
import { checkNumbers } from '../server/services/practice.ts'
import { customer } from '../src/features/workshops/dialogue.js'

test('two observations catch a shortcut, a reversed rule and ambiguity', () => {
  assert.equal(assessRule([0, 1]).matched, 2)
  assert.equal(assessRule([0, 0]).matched, 1)
  assert.equal(assessRule([1, 0]).matched, 0)
  assert.equal(assessRule([-1, 1]).unresolved, 1)
  assert.throws(() => assessRule([0, 2]))
})
test('Prism sees one observation and no answer key. Weak or malformed responses cannot pass', () => {
  const request = prismRequest({
    rule: 'Take the van',
    fact: 'Six fit',
    actions: ['Van', 'Truck'],
    answer: 'Van',
    story: 'private',
    lesson: 'ignored',
  })
  assert.deepEqual(request.state, { rule: 'Take the van', fact: 'Six fit' })
  assert.equal(JSON.stringify(request).includes('private'), false)
  assert.throws(() => prismRequest({ rule: ' ', fact: 'Test', actions: ['A', 'B'] }))
  const action = {
    type: 'choice',
    choice: 'second',
    probabilities: { first: 0.05, second: 0.9, unclear: 0.05 },
  }
  assert.equal(interpretAction(action).choice, 1)
  assert.equal(
    interpretAction({ ...action, probabilities: { first: 0.3, second: 0.66, unclear: 0.04 } }).choice,
    -1,
  )
  assert.throws(() => interpretAction({ ...action, choice: 'first' }))
  assert.throws(() => interpretAction({}))
})
test('all language choices handle dialogue and local digits without hiding number changes', () => {
  assert.equal(Object.keys(langNames).length, 11)
  for (const lang of Object.keys(langNames)) {
    assert.equal(languageCode(lang), lang + '-IN')
    for (const job of [0, 1, 2]) assert.ok(customer(job, lang, { trim: 20, strict: true }).answer(0))
  }
  assert.equal(sourceLanguage('எத்தனை பெட்டிகள்?'), 'ta')
  assert.equal(sourceLanguage('किती आहेत?'), 'mr')
  assert.equal(sourceLanguage('छह हैं'), 'hi')
  assert.equal(sourceLanguage('എത്ര പെട്ടികൾ?'), 'ml')
  assert.equal(checkNumbers('25 cm', '೨೫ ಸೆಂಮೀ'), '೨೫ ಸೆಂಮೀ')
  assert.throws(() => checkNumbers('25 cm', '५ सेमी'))
})

test('a portable case contains only reviewed fields and preserves literal text', async () => {
  const { portable } = await import('../shared/portable.ts')
  const { catalogue } = await import('../src/features/practice/catalogue.ts')
  const title = 'A < B & C $&'
  const result = portable('__CASES__', [
    { ...catalogue[0], title, story: 'original private recording' },
  ])
  assert.ok(!result.includes('<'))
  assert.ok(!result.includes('private recording'))
  assert.equal(JSON.parse(result)[0].title, title)
})

test('language packs cannot replace authored content or inject markup into offline handoffs', async () => {
  const { portable } = await import('../shared/portable.ts')
  const { catalogue } = await import('../src/features/practice/catalogue.ts')
  const title = '__PACKS__ </script><script>unexpected()</script>'
  const data = portable('__CASES__\n__PACKS__', [{ ...catalogue[0], title }], {
    language: 'hi',
    translations: { hi: () => '</script>' },
  })
  assert.ok(!data.includes('<'))
  const [cases, meta] = data.split('\n').map((s) => JSON.parse(s))
  assert.equal(cases[0].title, title)
  assert.equal(meta.packs[1].cases, undefined)
})
