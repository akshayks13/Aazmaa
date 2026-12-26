import { readFile, writeFile } from 'node:fs/promises'
import { portable } from '../shared/portable.ts'
import { langNames } from '../shared/languages.ts'
import { catalogue } from '../src/features/practice/catalogue.ts'

const template = await readFile('src/features/practice/portable.html', 'utf8')
const cases = [...catalogue].sort((a, b) => Number(b.id === 'delivery') - Number(a.id === 'delivery'))
const translations = {}
for (const lang of Object.keys(langNames)) {
  if (lang === 'en') continue
  const dict = JSON.parse(await readFile('src/i18n/messages/' + lang + '.json', 'utf8'))
  translations[lang] = (key) => {
    if (!Object.hasOwn(dict, key)) throw Error('Missing ' + lang + ' translation for ' + key)
    return dict[key]
  }
}
const html = portable(template, cases, { translations, translateCases: true })
if (process.argv.includes('--check')) {
  if (html !== (await readFile('docs/Aazmaa.html', 'utf8')))
    throw Error('Run npm run build:sampler to refresh the pack.')
} else await writeFile('docs/Aazmaa.html', html)
