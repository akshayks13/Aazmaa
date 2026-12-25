import { readFile, writeFile } from 'node:fs/promises'
import { portable } from '../shared/portable.ts'
import { catalogue } from '../src/features/practice/catalogue.ts'
const template = await readFile('src/features/practice/portable.html', 'utf8')
const cases = [...catalogue].sort((a, b) => Number(b.id === 'delivery') - Number(a.id === 'delivery'))
await writeFile('docs/Aazmaa.html', portable(template, cases))
