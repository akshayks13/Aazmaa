import { z } from 'zod'

const line = z.string().trim().min(1).max(450)
// Older studio cases explain the recommended action only.
const alternative = z.object({
  fact: line,
  action: line,
  consequence: line,
  ifMissed: line.optional(),
})
export const practiceSchema = z
  .object({
    title: line.max(70),
    field: line.max(50),
    opening: line,
    question: line,
    alternatives: z.tuple([alternative, alternative]),
    lesson: line,
  })
  .refine(
    ({ alternatives: [a, b] }) =>
      a.action.toLowerCase() !== b.action.toLowerCase() &&
      a.fact.toLowerCase() !== b.fact.toLowerCase(),
    'Use two different facts and actions.',
  )
export type Practice = z.infer<typeof practiceSchema>
export type SavedPractice = Practice & { id: string }
export type Side = 0 | 1
export function other(side: Side): Side {
  return side === 0 ? 1 : 0
}

// The author owns the answer key. The language model can match a question but never scores a decision.
export function decide(item: Practice, side: Side, choice: Side, asked: boolean, hinted: boolean) {
  const active = item.alternatives[side]
  const correct = side === choice
  const outcome = correct ? active.consequence : active.ifMissed
  return {
    ok: correct && asked,
    independent: correct && asked && !hinted,
    title: !correct
      ? 'The decision missed a constraint'
      : !asked
        ? 'Right choice, unverified assumption'
        : 'A well-founded decision',
    fact: active.fact,
    detail: [active.fact, outcome].filter(Boolean).join(' '),
    outcome,
    comparison: correct ? active.ifMissed : active.consequence,
    otherAction: item.alternatives[other(choice)].action,
    correct,
    selected: item.alternatives[choice].action,
    recommended: active.action,
  }
}

const ignored = new Set(
  'a about an are can do for how i is it me of on or please should the there this to we what when which will you your'.split(
    ' ',
  ),
)
export function matches(text: string, question: string) {
  const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
  const key = new Set(words(question).filter((w) => !ignored.has(w)))
  const typed = new Set(words(text).filter((w) => !ignored.has(w)))
  if (words(text).join(' ') === words(question).join(' ')) return key.size > 0
  // A shared object alone (e.g. "van") tells us nothing about the learner's question.
  const overlap = [...key].filter((w) => typed.has(w))
  return overlap.length >= Math.max(2, Math.ceil(key.size * 0.5)) && overlap.length >= typed.size * 0.6
}
