import { catalogue } from './catalogue'
import { fieldCases } from './fieldCases'

export const paths = [
  {
    name: 'Check capacity',
    tip: 'Measure what actually fits before making a promise.',
    cases: ['delivery', 'retail', 'film'],
    test: 'radio',
  },
  {
    name: 'Find the cause',
    tip: 'Use a question to separate two explanations.',
    cases: ['classroom', 'stage', 'hotel'],
    test: 'choir',
  },
  {
    name: 'Ask for permission',
    tip: 'Find out what kind of help a person wants.',
    cases: ['leadership', 'family', 'reporting'],
    test: 'exhibit',
  },
  {
    name: 'Negotiate constraints',
    tip: 'Separate the fixed conditions from the flexible ones.',
    cases: ['negotiation', 'design'],
    test: 'costume',
  },
]
export function fieldTestFor(id: string) {
  const group = paths.find((path) => path.cases.includes(id))
  return fieldCases.find((item) => item.id === group?.test)
}
export function nextPractice(id: string, completed: string[]) {
  const group = paths.find((g) => g.cases.includes(id) || g.test === id)
  const options = (group?.cases || catalogue.map((c) => c.id)).filter((k) => k !== id)
  return (
    catalogue.find((c) => options.includes(c.id) && !completed.includes(c.id)) ||
    catalogue.find((c) => options.includes(c.id))
  )
}
type Attempt = {
  id: number
  practice?: string
  independent?: boolean
  ok?: boolean
  fieldTest?: boolean
  side?: number
  confidence?: string
  hints?: boolean
}
export function studyPlan(history: Attempt[], now = Date.now(), { guided = false } = {}) {
  const records = history.filter((a) => a.practice).sort((a, b) => b.id - a.id)
  return paths.map((path) => {
    const rounds = records.filter((r) => r.practice === path.test && r.fieldTest)
    const latest = rounds[0]
    const test = fieldCases.find((c) => c.id === path.test)!
    const cases = path.cases.map((id) => {
      const runs = records.filter((a) => a.practice === id)
      const solved = runs.some((r) => r.independent)
      // Local matching can advance a learner without certifying independent work.
      const guidedPass = guided && !!runs[0]?.ok && !runs[0].independent
      return {
        item: catalogue.find((c) => c.id === id)!,
        solved,
        guidedPass,
        retry: !!runs.length && !runs[0].independent && !guidedPass,
      }
    })
    const ready = cases.some((c) => c.solved || c.guidedPass)
    const due = latest?.independent ? latest.id + 86400000 : 0
    const recommendation =
      cases.find((c) => c.retry) ?? cases.find((c) => !c.solved && !c.guidedPass) ?? cases[0]
    // After a confident miss, practise the same skill in another setting once.
    const rebuild =
      latest?.confidence === 'Sure' &&
      !latest.ok &&
      !records.some((r) => r.id > latest.id && path.cases.includes(r.practice!) && r.ok)
    const recall = rounds.some(
      (r, i) =>
        r.independent &&
        rounds
          .slice(i + 1)
          .some(
            (earlier) =>
              earlier.independent && earlier.side !== r.side && r.id - earlier.id >= 86400000,
          ),
    )
    return {
      ...path,
      cases,
      test,
      ready,
      latest,
      due,
      recall,
      recommendation,
      rebuild,
      dueNow: !!latest && (latest.independent ? due <= now : !guided || !latest.ok),
    }
  })
}
