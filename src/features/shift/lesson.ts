import { checkTransfer, type Job, type reviewSlip } from '../../../shared/shift.ts'

type Review = ReturnType<typeof reviewSlip>

export function lessonFocus(rows: Pick<Review, 'assessment' | 'kept' | 'correctRefusal'>[]) {
  let matched = 0
  let missed = 0
  let budget = 0
  let capacity = 0
  for (const { kept, correctRefusal, assessment } of rows) {
    if (!assessment) continue
    if (kept || correctRefusal) {
      matched++
      if (assessment.score < 2) missed++
    }
    for (const { expected, choice, correct } of assessment.rows) {
      if (correct) continue
      if (expected === -1 || choice === -1) budget++
      else capacity++
    }
  }
  const focus = budget + capacity === 0 ? 'explain' : budget >= capacity ? 'budget' : 'capacity'
  return { matched, missed, budget, capacity, focus }
}

// Use a synthetic pair rather than repeating an identifiable learner's answers.
// The simulator determines whether one order requires new terms.
export function classExample(job: Job, focus: string, round: number) {
  for (let n = 0; n < 32; n++) {
    const seed = Math.imul(1 + round * 32 + n, 2654435761) >>> 0
    const id = seed.toString(16).padStart(8, '0') + '-0000-4000-8000-000000000000'
    const record = { job, id }
    const key = checkTransfer({ ...record, transfer: [0, 0] })!
    if (key.rows.some((row) => row.expected === -1) === (focus !== 'capacity'))
      return { record, orders: key.rows }
  }
  throw Error('Sample unavailable. Try again.')
}
