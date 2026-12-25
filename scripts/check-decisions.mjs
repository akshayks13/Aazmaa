// Opt-in. Check both sides and abstention for each exercise. Uses Sarvam credits.
import { fieldCases } from '../src/features/practice/fieldCases.ts'
import { sarvam } from '../server/services/sarvam.js'
if (!process.env.SARVAM_API_KEY) throw Error('Set SARVAM_API_KEY first.')
const examples = {
  radio: ['I will air every item right now.', 'Leave the last announcement for the next hour.'],
  choir: ['Give them a clearer view of the conductor.', 'I will help them count through the rests.'],
  exhibit: ['I will print their preferred name.', 'Keep the artist anonymous.'],
  costume: ['I will send a ready-made costume on Friday.', 'Let us fit it on Saturday.'],
}
for (const c of fieldCases) {
  const actions = c.alternatives.map((a) => a.action)
  for (const [i, text] of [...examples[c.id], 'I have no idea.'].entries()) {
    const { choice } = await sarvam('decision', { actions, text })
    const expected = [0, 1, -1][i]
    if (choice !== expected) process.exitCode = 1
    console.log(c.id, 'expected', expected, 'received', choice)
  }
}

// A direction can depend on a threshold. Check both orderings without revealing
// which announcement plan belongs to a given rehearsal.
const radio = fieldCases.find((c) => c.id === 'radio')
const rule =
  'If all three announcements take 60 seconds or less, broadcast them all now. Otherwise hold the last item for the next break.'
for (const reversed of [false, true]) {
  const actions = radio.alternatives.map((a) => a.action)
  if (reversed) actions.reverse()
  for (const { fact, action } of radio.alternatives) {
    const { choice } = await sarvam('apprentice', { actions, rule, fact })
    const expected = actions.indexOf(action)
    if (choice !== expected) process.exitCode = 1
    console.log('Radio rule expected', expected, 'received', choice)
  }
}
