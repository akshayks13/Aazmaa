import { catalogue } from './catalogue'
const groups = [
  ['delivery', 'retail', 'film'],
  ['classroom', 'stage', 'hotel'],
  ['leadership', 'family', 'reporting'],
  ['negotiation', 'design'],
]
export function nextPractice(id: string, completed: string[]) {
  const group = groups.find((g) => g.includes(id))
  const options = (group || catalogue.map((c) => c.id)).filter((k) => k !== id)
  return (
    catalogue.find((c) => options.includes(c.id) && !completed.includes(c.id)) ||
    catalogue.find((c) => options.includes(c.id))
  )
}
