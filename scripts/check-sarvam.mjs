// Explicit opt-in only. Never print credentials, upstream response bodies, or user data.
import { sarvam } from '../server/services/sarvam.js'
if (!process.env.SARVAM_API_KEY) throw Error('Set SARVAM_API_KEY in .env first')
async function verify(label, request, valid) {
  try {
    const result = await request()
    if (!valid(result)) throw Error('Unexpected output')
    console.log(label + ' passed')
    return result
  } catch (e) {
    const reason = e.message.match(/failed \(\d{3}\)/)?.[0] || e.cause?.code || e.name
    console.error(label + ' failed · ' + reason)
    process.exitCode = 1
  }
}
const speech = await verify(
  'Bulbul',
  () => sarvam('speech', { text: 'कितने डिब्बे गाड़ी में आएंगे?', lang: 'hi' }),
  (r) => r.audio?.length > 2000,
)
if (speech)
  await verify(
    'Saaras',
    () => sarvam('listen', { audio: speech.audio, type: 'audio/wav' }),
    (r) => r.text?.length > 3,
  )
await verify(
  'Sarvam Translate',
  () => sarvam('translate', { text: 'The van holds 6 boxes.', lang: 'kn' }),
  (r) => /[ಅ-೿]/.test(r.text) && r.text.includes('6'),
)
await verify(
  '105B matching',
  () =>
    sarvam('match', { text: 'गाड़ी में कितने बक्से रख सकते हैं?', reference: 'How many boxes fit in the van?' }),
  (r) => r.matches === true,
)
await verify(
  '105B authoring',
  () =>
    sarvam('practice', {
      text: 'I run a print shop. Before printing the posters I asked whether the date was fixed. It was uncertain so we left the date blank and added it later, avoiding a wasted print run. When it is final we print it directly to avoid extra work.',
    }),
  (r) => !!r.draft?.lesson && r.draft.alternatives.every((a) => a.ifMissed),
)

await verify(
  'Prism decision',
  () =>
    sarvam('decision', {
      text: 'I will get the larger truck.',
      actions: ['Send the van', 'Book the larger truck'],
    }),
  (r) => r.choice === 1,
)

for (const [label, rule, expected] of [
  ['shortcut', 'Always send the van.', [0, 0]],
  ['Hindi rule', 'अगर सभी छह डिब्बे वैन में आ जाएँ तो वैन भेजो, नहीं तो बड़ा ट्रक बुक करो।', [0, 1]],
  ['abstention', 'I am not sure.', [-1, -1]],
]) {
  await verify(
    'Prism ' + label,
    () =>
      Promise.all(
        ['All six wrapped cases fit in the van.', 'Only four wrapped cases fit in the van.'].map(
          (fact) =>
            sarvam('apprentice', { rule, fact, actions: ['Send the van', 'Book the larger truck'] }),
        ),
      ),
    (results) => results.every((result, i) => result.choice === expected[i]),
  )
}

const conversation = {
  opening: 'A museum needs six cases by 4 pm. The van can make only one trip.',
  reference: 'How many wrapped cases fit in the van?',
}
await verify(
  'Voice request clarification',
  () => sarvam('match', { ...conversation, text: 'When do you need them?' }),
  (r) => r.request && !r.matches,
)
await verify(
  'Voice follow-up',
  () =>
    sarvam('match', {
      ...conversation,
      previous: 'Tell me about your van.',
      text: 'And how many will fit after wrapping?',
    }),
  (r) => r.matches,
)
