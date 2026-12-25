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
