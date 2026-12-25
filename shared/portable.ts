import { practiceSchema } from './practice.ts'

// Only reviewed fields belong in a handoff. User-authored strings are inert JSON
// and displayed via textContent, never inserted as HTML or scripts.
export function portable(template: string, items: unknown[]) {
  if (!items.length) throw Error('Add at least one case.')
  const data = JSON.stringify(items.map((item) => practiceSchema.parse(item))).replaceAll(
    '<',
    '\\u003c',
  )
  return template.replace('__CASES__', () => data)
}
