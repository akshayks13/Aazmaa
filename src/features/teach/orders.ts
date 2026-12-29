export const jobs = [
  { name: 'Delivery van', art: '/art/delivery.webp', unit: 'Boxes', start: 12 },
  { name: 'Community radio', art: '/art/radio.webp', unit: 'Seconds', start: 60 },
  { name: 'Bakery', art: '/art/bakery.webp', unit: 'Trays', start: 16 },
  { name: 'Print shop', art: '/art/print-shop.webp', unit: 'Sheets', start: 100 },
]
export const actions = ['Accept the order', 'Request more capacity']
export type Order = {
  job: number
  limit: number
  reserved: number
  requested: number
  reverse: boolean
}
export function newOrders(random = Math.random): Order[] {
  const margins = [-1, 0, -2 - Math.floor(random() * 3), 1 + Math.floor(random() * 4)]
  return jobs.map(({ start }, job) => {
    const limit = start + Math.floor(random() * 6)
    const reserved = 1 + Math.floor(random() * Math.floor(limit / 3))
    const margin = margins.splice(Math.floor(random() * margins.length), 1)[0]
    return { job, limit, reserved, requested: limit - reserved - margin, reverse: random() < 0.5 }
  })
}
export function margin(o: Order) {
  return o.limit - o.reserved - o.requested
}
export function apprenticeInput(o: Order, rule: string) {
  const { name, unit } = jobs[o.job]
  return {
    rule,
    fact:
      name +
      '. Total capacity ' +
      o.limit +
      ' ' +
      unit +
      '. Already reserved ' +
      o.reserved +
      ' ' +
      unit +
      '. Available capacity ' +
      (o.limit - o.reserved) +
      ' ' +
      unit +
      '. New order ' +
      o.requested +
      ' ' +
      unit +
      '.',
    actions: o.reverse ? [...actions].reverse() : [...actions],
  }
}
export function interpret(o: Order, index: number) {
  if (index !== 0 && index !== 1) return -1
  return o.reverse ? 1 - index : index
}
export function markOrders(orders: Order[], answers: number[]) {
  if (
    orders.length !== jobs.length ||
    answers.length !== orders.length ||
    !answers.every((x) => [-1, 0, 1].includes(x))
  )
    throw new Error('Both situations need a valid response.')
  return orders.map((o, i) => answers[i] === (margin(o) >= 0 ? 0 : 1))
}
