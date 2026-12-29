import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { checkTransfer, inspect, trades } from '../shared/shift.ts'
import { lessonFocus } from '../src/features/shift/lesson.ts'
import { templates } from '../src/features/shift/catalogue.js'
import { langNames } from '../shared/languages.ts'

// Load the real React components with Vite transforms, without opening a port.
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  esbuild: { jsx: 'automatic' },
  optimizeDeps: { noDiscovery: true, include: [] },
})
after(() => vite.close())
const { AppCtx } = await vite.ssrLoadModule('/src/app/context.js')
const { translator } = await vite.ssrLoadModule('/src/i18n/locale.js')
const { VoiceNote } = await vite.ssrLoadModule('/src/features/shift/VoiceNote.jsx')
const { Receipt } = await vite.ssrLoadModule('/src/features/shift/Receipt.jsx')
const { Transfer } = await vite.ssrLoadModule('/src/features/shift/Transfer.jsx')
const pack = readFileSync('docs/Shift.html', 'utf8')
const { recordings, languages } = JSON.parse(pack.match(/id="resources">([^<]+)</)[1])
const job = { trade: 'printing', ...templates.printing }
const first = { partner: 2, late: 0 }
const record = {
  id: '12345678-1111-4111-8111-111111111111',
  job,
  first,
  plan: first,
  checked: true,
  decline: false,
}
function render(component, props, settings = {}) {
  const value = { lang: 'en', ui: (s) => s, ...settings }
  return renderToStaticMarkup(h(AppCtx.Provider, { value }, h(component, props)))
}

test('offline pack carries distinct non-silent audio for all three recordings and blocks remote media', () => {
  assert.match(pack, /media-src data:;/)
  assert.match(pack, /connect-src 'none'/)
  const tracks = []
  for (const lang of ['en', 'hi', 'kn']) {
    const b = readFileSync('public/lessons/rush/' + lang + '.wav')
    assert.equal(recordings[lang], 'data:audio/wav;base64,' + b.toString('base64'))
    assert.equal(b.toString('ascii', 0, 4), 'RIFF')
    assert.equal(b.toString('ascii', 8, 12), 'WAVE')
    const fmt = b.indexOf('fmt ') + 8
    assert.equal(b.readUInt16LE(fmt + 2), 1)
    assert.equal(b.readUInt32LE(fmt + 4), 16000)
    assert.equal(b.readUInt16LE(fmt + 14), 16)
    const data = b.indexOf('data') + 8
    const size = b.readUInt32LE(data - 4)
    assert.ok(size / 32000 > 7 && size / 32000 < 8)
    let loud = 0
    for (let i = data; i < data + size; i += 2) if (Math.abs(b.readInt16LE(i)) > 100) loud++
    assert.ok(loud > size / 20)
    const samples = b.subarray(data, data + size)
    assert.ok(!tracks.some((t) => t.equals(samples)))
    tracks.push(samples)
  }
})

test('all eleven offline interfaces get the correct recording and a local transcript', () => {
  for (const lang of Object.keys(langNames)) {
    const ui = translator(languages[lang] || {})
    const html = render(VoiceNote, { job }, { ui, lang, recordings })
    const expected = ['hi', 'kn'].includes(lang) ? lang : 'en'
    assert.ok(html.includes(recordings[expected]))
    assert.ok(!html.includes('/lessons/rush/'))
    if (lang !== 'en') {
      assert.ok(!html.includes('I promised the customer'), lang)
      assert.ok(!html.includes('The customer will wait'), lang)
      assert.ok(!html.includes('What is your teammate assuming?'), lang)
    }
    const web = render(VoiceNote, { job }, { ui, lang })
    assert.ok(web.includes('/lessons/rush/' + expected + '.wav'))
  }
})

test('mentor appears only after both answers in live mode and group practice has a distinct score label', () => {
  const live = { mentor: true, live: true }
  const answered = { ...record, transfer: [0, 0] }
  assert.doesNotMatch(render(Receipt, { record }, live), /Coach me on this decision/)
  assert.doesNotMatch(render(Receipt, { record: answered }), /Coach me on this decision/)
  assert.match(render(Receipt, { record: answered }, live), /Coach me on this decision/)
  const group = render(Transfer, { record: answered, guided: true })
  assert.match(group, /Guided practice/)
  assert.doesNotMatch(group, /Without hints/)
  assert.match(render(Transfer, { record: answered }), /Without hints/)
})

test('coaching targets the actual mistake and never changes the original score', () => {
  for (const trade of trades) {
    const work = { ...templates[trade], trade }
    assert.equal(inspect(work, { partner: 1, late: 0 }, 0).cost, 2 * work.fee)
    const expected = checkTransfer({ ...record, job: work, transfer: [0, 0] }).rows.map(
      (r) => r.expected,
    )
    const i = expected.findIndex((n) => n > 0)
    for (const [focus, choice] of [
      ['budget', -1],
      ['capacity', 0],
      ['explain', expected[i]],
    ]) {
      const transfer = expected.slice()
      transfer[i] = choice
      const assessment = checkTransfer({ ...record, job: work, transfer })
      const before = JSON.stringify(assessment)
      assert.equal(lessonFocus([{ assessment, kept: true, correctRefusal: false }]).focus, focus)
      assert.equal(JSON.stringify(assessment), before)
    }
  }
})
