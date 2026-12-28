import { z } from 'zod'

export const trades = ['bakery', 'printing', 'delivery', 'tailoring'] as const
export const ranges = {
  quantity: [1, 100000],
  size: [1, 10000],
  slots: [1, 24],
  reserved: [0, 23],
  later: [0, 24],
  fee: [1, 50000],
  budget: [0, 1000000],
} as const
export type Metric = keyof typeof ranges
export const metrics = Object.keys(ranges) as Metric[]
const number = (key: Metric) => z.number().int().min(ranges[key][0]).max(ranges[key][1])
export const shiftSchema = z
  .object({
    trade: z.enum([...trades, 'design']),
    title: z.string().trim().min(1).max(64),
    quantity: number('quantity'),
    size: number('size'),
    slots: number('slots'),
    reserved: number('reserved'),
    later: number('later'),
    fee: number('fee'),
    budget: number('budget'),
  })
  .strict()
  .refine((j) => j.reserved < j.slots && batches(j) <= 24)
export type Job = z.infer<typeof shiftSchema>
export type Plan = { partner: number; late: number }
export function batches(j: { quantity: number; size: number }) {
  return Math.ceil(j.quantity / j.size)
}
export function inspect(j: Job, p: Plan, locked?: number, loss = locked === undefined ? 0 : 1) {
  const total = batches(j)
  const prepaid = locked ?? p.partner
  if (
    ![p.partner, p.late, prepaid, loss].every((n) => Number.isInteger(n) && n >= 0) ||
    p.partner + p.late > total ||
    p.partner < prepaid ||
    loss > j.slots - j.reserved
  )
    throw new RangeError()
  const own = total - p.partner - p.late
  const available = j.slots - j.reserved - loss
  const missing = Math.max(0, own - available)
  const cost = (prepaid + 2 * (p.partner - prepaid)) * j.fee
  const excess = Math.max(0, cost - j.budget)
  const delay = Math.max(0, p.late - j.later)
  return { ...p, own, available, cost, missing, excess, delay, ok: !missing && !delay && !excess }
}
// A normal batch and a partner batch have the same capacity. The final batch may be partial.
// Once a partner is paid, those batches cannot be cancelled. Rush bookings cost twice as much.
export function feasible(j: Job, locked?: number, loss = locked === undefined ? 0 : 1) {
  const plans = []
  const n = batches(j)
  for (let partner = locked ?? 0; partner <= n; partner++)
    for (let late = 0; late <= Math.min(n - partner, j.later); late++) {
      const candidate = inspect(j, { partner, late }, locked, loss)
      if (candidate.ok) plans.push(candidate)
    }
  return plans.sort((a, b) => a.cost - b.cost || a.late - b.late)
}

// Compare all advance reservations under the same disruption. A plan that would
// already have broken the first promise cannot be used as a better alternative.
export function alternatives(j: Job, loss = 1) {
  const initial = feasible(j)
  const reservations = new Set(initial.map((p) => p.partner))
  return Array.from(reservations)
    .flatMap((k) => feasible(j, k, loss).map((p) => ({ ...p, prepaid: k })))
    .sort((a, b) => a.cost - b.cost || a.late - b.late || a.prepaid - b.prepaid)
}

// A receipt carries actions, never a grade. Recalculate using the instructor's job.
const proposal = z
  .object({ partner: z.number().int().nonnegative(), late: z.number().int().nonnegative() })
  .strict()
const returned = z
  .object({
    id: z.string().uuid(),
    job: shiftSchema,
    first: proposal,
    plan: proposal,
    checked: z.boolean(),
    decline: z.boolean(),
  })
  .strict()
export type ReturnSlip = z.infer<typeof returned>
export function outcome({ job, plan, first, decline }: ReturnSlip) {
  const opening = inspect(job, first)
  const recovery = inspect(job, plan, first.partner)
  const options = feasible(job, first.partner)
  const kept = !decline && recovery.ok
  const correctRefusal = decline && !options.length
  const cost = decline ? opening.cost : recovery.cost
  return { opening, recovery, options, kept, correctRefusal, cost }
}
export function reviewSlip(job: Job, input: unknown) {
  const slip = returned.parse(input)
  if (JSON.stringify(slip.job) !== JSON.stringify(shiftSchema.parse(job))) throw new RangeError()
  const result = outcome(slip)
  const { opening } = result
  if (opening.excess || opening.delay || opening.own > job.slots || (slip.checked && opening.missing))
    throw new RangeError()
  return { slip, ...result }
}
