// Opt in with a server key. Only synthetic speech is sent.
import { recognition, synthesize, speechFrame } from '../server/services/voice.ts'
import { readFileSync } from 'node:fs'
import { langNames } from '../shared/languages.ts'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
if (!process.env.SARVAM_API_KEY) throw Error('Missing key')
const question = 'How many cases fit in the van with the protective wrapping?'
const languages = process.argv.includes('--all') ? Object.keys(langNames) : ['en']
for (const lang of languages) {
  const sentence =
    lang === 'en' ? question : JSON.parse(readFileSync('src/i18n/messages/' + lang + '.json'))[question]
  for (const persona of ['simran', 'shubh']) {
    const body = await synthesize({ text: sentence, lang, persona }, new AbortController().signal)
    const samples = Buffer.from(await new Response(body).arrayBuffer())
    console.log(lang, persona, 'PCM bytes', samples.length, samples.subarray(0, 4).toString('hex'))
    if (samples.length < 4000) throw Error('Empty audio')
    if (persona !== 'simran') continue
    const socket = recognition(lang)
    let speech = false,
      text = ''
    socket.on('message', (raw) => {
      const { type, data } = JSON.parse(raw.toString())
      if (type === 'events' && data.signal_type === 'START_SPEECH') speech = true
      if (type === 'error') console.warn('stream rejected:', data.message?.slice(0, 120))
      if (type === 'data') text += data.transcript
    })
    try {
      await once(socket, 'open')
      const pcm = Buffer.concat([Buffer.alloc(9600), samples, Buffer.alloc(48000)])
      for (let i = 0; i < pcm.length; i += 3200) {
        socket.send(speechFrame(pcm.subarray(i, i + 3200)))
        await delay(100)
      }
      await delay(1300)
      console.log('Detected speech', speech, 'Transcript', text)
      if (!speech || !text.trim() || (lang === 'en' && !/van|cases/i.test(text))) process.exitCode = 1
    } finally {
      socket.close()
    }
  }
}
