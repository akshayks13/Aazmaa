import { practiceSchema, type Practice } from './practice.ts'
import { langNames, type Language } from './languages.ts'

const labels = {
  language: 'Choose a language',
  choose: 'Choose a case',
  footer: 'Offline practice · Close this tab to clear your attempts.',
  situation: 'Situation',
  before: 'What would you check?',
  changed: 'The request is the same. One hidden fact has changed.',
  ask: 'Ask the key question',
  decide: 'Your decision',
  skip: 'Or decide without asking',
  miss: 'The decision missed a constraint',
  correct: 'A well-founded decision',
  guess: 'Right choice, unverified assumption',
  chose: 'You chose',
  compare: 'What if I chose the other action?',
  recommended: 'Recommended action',
  change: 'Change one fact',
  summary: 'What changed',
  solved: 'of 2 checked and solved',
  next: 'Try another case',
  again: 'Try again',
}
type Translate = (key: string) => string
type PackOptions = {
  language?: Language
  translations?: Partial<Record<Language, Translate>>
  translateCases?: boolean
}

// Transform only the reviewed fields of a built-in exercise. Author text stays
// verbatim in every language, even if a title happens to match an app label.
function localize(item: Practice, t: Translate) {
  return {
    title: t(item.title),
    field: t(item.field),
    opening: t(item.opening),
    question: t(item.question),
    lesson: t(item.lesson),
    alternatives: item.alternatives.map((a) => ({
      action: t(a.action),
      fact: t(a.fact),
      consequence: t(a.consequence),
      ifMissed: a.ifMissed && t(a.ifMissed),
    })),
  }
}

function json(value: unknown) {
  return JSON.stringify(value).replaceAll('<', '\\u003c')
}

export function portable(template: string, items: unknown[], options: PackOptions = {}) {
  if (!items.length) throw Error('Add at least one case.')
  const cases = items.map((item) => practiceSchema.parse(item))
  const { language = 'en', translations = {}, translateCases = false } = options
  const packs = Object.entries(langNames).flatMap(([code, name]) => {
    const t = translations[code as Language]
    if (!t && code !== 'en') return []
    return [
      {
        code,
        name,
        labels: t ? Object.fromEntries(Object.entries(labels).map(([k, v]) => [k, t(v)])) : labels,
        cases: t && translateCases ? cases.map((c) => localize(c, t)) : undefined,
      },
    ]
  })
  // A single pass prevents marker-like text in a submitted case from being substituted.
  return template.replace(/__CASES__|__PACKS__/g, (marker) =>
    marker === '__CASES__' ? json(cases) : json({ language, packs }),
  )
}
