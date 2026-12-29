import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import { trades } from '../shared/shift.ts'
import { langNames } from '../shared/languages.ts'
import { shiftArt } from '../src/features/shift/catalogue.js'

const entry = 'scripts/shift-entry.jsx'
const bundle = await build({
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  esbuild: { jsx: 'automatic', legalComments: 'inline' },
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    write: false,
    lib: { entry, name: 'AazmaaShift', formats: ['iife'] },
    minify: 'esbuild',
    rollupOptions: { output: { inlineDynamicImports: true } },
    cssCodeSplit: false,
  },
})
const output = [bundle].flat()[0].output
const code = output.find((f) => f.type === 'chunk').code
const css = output.find((f) => f.fileName.endsWith('.css')).source
const base = (
  await Promise.all(
    ['base', 'shell', 'catalogue', 'controls', 'workshops', 'responsive'].map((f) =>
      readFile('src/styles/' + f + '.css', 'utf8'),
    ),
  )
).join('\n')
const images = {
  mark: 'data:image/svg+xml;base64,' + (await readFile('public/mark.svg')).toString('base64'),
}
for (const name of [...trades, 'design'])
  images[name] =
    'data:image/webp;base64,' + (await readFile('public' + shiftArt(name))).toString('base64')
const languages = {}
const recordings = {}
for (const lang of ['en', 'hi', 'kn']) {
  const audio = await readFile('public/lessons/rush/' + lang + '.wav')
  if (audio.toString('ascii', 0, 4) !== 'RIFF') throw Error('Missing voice note')
  recordings[lang] = 'data:audio/wav;base64,' + audio.toString('base64')
}
const source = (
  await Promise.all(
    [
      entry,
      'src/components/Speech.jsx',
      ...['Shift.jsx', 'Receipt.jsx', 'Transfer.jsx', 'VoiceNote.jsx', 'catalogue.js'].map(
        (f) => 'src/features/shift/' + f,
      ),
    ].map((f) => readFile(f, 'utf8')),
  )
).join('\n')
for (const lang of Object.keys(langNames)) {
  if (lang === 'en') continue
  const labels = JSON.parse(await readFile('src/i18n/messages/' + lang + '.json', 'utf8'))
  languages[lang] = Object.fromEntries(Object.entries(labels).filter(([key]) => source.includes(key)))
}
const bundleData = JSON.stringify({ images, languages, recordings }).replaceAll('<', '\\u003c')
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; media-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="shift-data" content="__AZ_SHIFT_DATA__">
<title>Aazmaa · Run a shift</title>
<style>${base}\n${css}\nbody{padding:24px 0}.shift{font-family:system-ui,sans-serif;--serif:Georgia,serif}.shift:not(:lang(en)){--serif:system-ui,sans-serif}.shift:not(:lang(en)) :is(h1,h2,h3,.eyebrow){letter-spacing:normal;line-height:1.4}</style></head>
<body><div id="root"></div><script type="application/json" id="resources">${bundleData}</script>
<script>${code.replaceAll('</script', '<' + String.fromCharCode(92) + '/script')}</script></body></html>\n`
if (html.split('__AZ_SHIFT_DATA__').length !== 2) throw Error('Unexpected shift template markers.')
if (process.argv.includes('--check')) {
  if (html !== (await readFile('docs/Shift.html', 'utf8')))
    throw Error('Run npm run build:shift to refresh the classroom exercise.')
} else await writeFile('docs/Shift.html', html)
console.log('Offline shift pack:', Buffer.byteLength(html), 'bytes')
