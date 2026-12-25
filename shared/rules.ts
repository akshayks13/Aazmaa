// One-dimensional border on a 100 × 80 remnant. Both panels touch that edge.
export function gaps(cuts: number[]) {
  const result = []
  let cursor = 0
  for (const start of [...cuts].sort((a, b) => a - b)) {
    if (!Number.isInteger(start) || start < cursor || start > 60) throw new Error('Invalid placement')
    if (start > cursor) result.push({ start: cursor, len: start - cursor })
    cursor = start + 40
  }
  if (cursor < 100) result.push({ start: cursor, len: 100 - cursor })
  return result
}
export function moves(cuts: number[]) {
  return gaps(cuts).flatMap(({ start, len }) =>
    Array.from({ length: Math.max(0, len - 39) }, (_, i) => start + i),
  )
}
export function longest(cuts: number[]) {
  return Math.max(0, ...gaps(cuts).map((g) => g.len))
}
export function canFinish(cuts: number[], trim: number): boolean {
  if (cuts.length === 2) return longest(cuts) >= trim
  return moves(cuts).some((x) => canFinish([...cuts, x], trim))
}
export const jobs = ['Katra', 'Sauda', 'Do Taraf']
export const roles = ['Tailor', 'Printer', 'Baker', 'Organiser']
export const blank = () => ({
  cuts: [] as number[],
  quote: 3400,
  own: false,
  batches: [0, 2, 3, 4],
  first: 90,
  second: 17 * 60 + 40,
})
export type Wedding = ReturnType<typeof blank>
export const defaults = { trim: 20, strict: false }
export const money = (n: number) => (n < 0 ? '−' : '') + '₹' + Math.abs(n).toLocaleString('en-IN')
export const clock = (m: number) =>
  (Math.floor(m / 60) % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + ' pm'
export const ready = (slot: number) => 14 * 60 + 40 * (slot + 1) + 20
export function judge(job: number, v: Wedding, scenario = defaults) {
  if (job === 0) {
    const span = longest(v.cuts),
      complete = v.cuts.length === 2
    const ok = complete && span >= scenario.trim
    const firstLost = !canFinish([], scenario.trim)
      ? 0
      : v.cuts.findIndex((_, i) => !canFinish(v.cuts.slice(0, i + 1), scenario.trim)) + 1
    return {
      ok,
      span,
      complete,
      firstLost,
      title: ok
        ? 'Both promises kept'
        : !complete
          ? 'No room for the back panel'
          : 'Bag ready, keepsake at risk',
      detail: !complete
        ? 'Your first cut split the border. Neither piece can fit the second 40 cm panel.'
        : ok
          ? 'Both faces have their original trim. The printer can use the remaining ' +
            span +
            ' cm strip.'
          : 'The bag fits, but the longest strip is ' +
            span +
            ' cm. The printer needs ' +
            scenario.trim +
            ' cm in one piece.',
      lesson:
        scenario.trim > 20
          ? 'Two panels and the keepsake need ' +
            (80 + scenario.trim) +
            ' cm of border. Renegotiate before cutting.'
          : 'Protect the longest unbroken edge. Mark the keepsake strip first, then fit the panels beside it.',
    }
  }
  if (job === 1) {
    const cost = 2200 + 300 + (v.own ? 0 : 800),
      margin = v.quote - cost,
      cap = v.own ? 3000 : 3500
    const ok = margin >= 0 && v.quote <= cap
    return {
      ok,
      cost,
      margin,
      cap,
      title:
        v.quote > cap
          ? 'The family declined'
          : margin < 0
            ? 'The quote loses money'
            : 'A workable quote',
      detail:
        v.quote > cap
          ? 'The family can pay up to ' + money(cap) + ' for this arrangement.'
          : money(v.quote) +
            ' in revenue less ' +
            money(cost) +
            ' in costs leaves ' +
            money(margin) +
            '.',
      lesson:
        'Confirm who provides the envelopes. They cost ₹800, enough to erase the entire margin on printing alone. Keep delivery in the quote.',
    }
  }
  const by = (m: number) => 30 * v.batches.filter((b) => ready(b) <= m).length
  const early = by(1020),
    late = by(v.second)
  const ok =
    early >= v.first && v.first >= (scenario.strict ? 120 : 90) && late >= 120 && v.second <= 1080
  return {
    ok,
    early,
    late,
    title: ok ? 'The schedule works' : 'A promise will slip',
    detail:
      early +
      ' ready by 5 pm. ' +
      late +
      ' ready by ' +
      clock(v.second) +
      '. ' +
      (scenario.strict
        ? 'All 120 are needed at five.'
        : 'The family needs 90 at five and all 120 by six.'),
    lesson:
      'The booked slot is unavailable. Count cooling time after each batch. ' +
      (scenario.strict
        ? 'Decline this order or find another oven.'
        : 'Offer two pickups if the guests arrive in waves.'),
  }
}
export function receipt(v: Wedding, s = defaults) {
  const [cloth, print, bake] = jobs.map((_, i) => judge(i, v, s))
  const trim = !cloth.ok ? 200 : 0,
    ride = v.first < 120 ? 300 : 0,
    total = v.quote + trim + ride
  return {
    cloth,
    print,
    bake,
    trim,
    ride,
    total,
    ok: cloth.complete && print.ok && bake.ok && total <= 3700,
  }
}
export function validTrade(i: number, v: Wedding) {
  if (i === 0)
    return (
      Array.isArray(v?.cuts) &&
      v.cuts.length === 2 &&
      moves([]).includes(v.cuts[0]) &&
      moves([v.cuts[0]]).includes(v.cuts[1])
    )
  if (i === 1)
    return (
      Number.isInteger(v?.quote) && v.quote >= 2400 && v.quote <= 4000 && typeof v.own === 'boolean'
    )
  if (i === 2)
    return (
      [60, 90, 120].includes(v?.first) &&
      [1040, 1060, 1080].includes(v.second) &&
      Array.isArray(v.batches) &&
      new Set(v.batches).size === v.batches.length &&
      v.batches.every((n) => [0, 2, 3, 4].includes(n))
    )
  return false
}
export const pickTrade = (job: number, v: Wedding) =>
  job === 0
    ? { cuts: v.cuts }
    : job === 1
      ? { quote: v.quote, own: v.own }
      : { first: v.first, second: v.second, batches: v.batches }
