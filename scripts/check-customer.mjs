// Opt-in live check. Use a clean browser and synthetic input only. No raw session
// URLs, SDK console logs, account IDs, recordings or transcripts are printed.
import { chromium } from '@playwright/test'
const managed = !process.argv.includes('--direct')
const port = Number(process.env.PORT || 5173)
const base = 'http://127.0.0.1:' + port
const label = managed ? 'Samvaad' : 'Direct'
let step = 'read local server configuration'
let browser
try {
  const post = async (path, data) => {
    const res = await fetch(base + '/api/' + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
      redirect: 'error',
      signal: AbortSignal.timeout(25000),
    })
    if (!res.ok) throw Error()
    return res.json()
  }
  const { live, agent } = await post('status', {})
  if (!live || (managed && !agent)) {
    step = live
      ? 'load the agent key and committed agent IDs from the server environment'
      : 'load the Sarvam key on the server'
    throw Error()
  }
  step = 'start the test browser'
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--use-fake-device-for-media-stream'],
  })
  const page = await browser.newPage()
  page.setDefaultTimeout(20000)
  await page.addInitScript(() => {
    // Count only non-silent audio scheduled by the customer playback context.
    // Input clips use a separate context and never reach the speakers.
    let inputContext
    window.heardCustomer = false
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      start.apply(this, args)
      if (
        this.context !== inputContext &&
        this.buffer?.getChannelData(0).some((n) => Math.abs(n) > 0.01)
      )
        window.heardCustomer = true
    }
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        const context = new AudioContext()
        inputContext = context
        const input = context.createMediaStreamDestination()
        window.testStream = input.stream
        window.say = async (wav) => {
          window.heardCustomer = false
          await context.resume()
          const clip = context.createBufferSource()
          clip.buffer = await context.decodeAudioData(
            Uint8Array.from(atob(wav), (c) => c.charCodeAt(0)).buffer,
          )
          clip.connect(input)
          clip.start(context.currentTime + 0.45)
        }
        return input.stream
      },
    })
  })
  step = 'synthesize fictional learner speech'
  const synth = async (text) => (await post('ai/speech', { text, lang: 'en' })).audio
  const question = await synth('How many of the cases can fit in the van after wrapping?')
  const plan = await synth('I will book the larger truck.')
  step = 'select the requested voice'
  await page.goto(base + '/#practice/delivery')
  await page.getByLabel('Customer voice').selectOption(managed ? 'samvaad' : 'simran')
  const end = page.getByRole('button', { name: 'End call' })
  const status = page.locator('.voiceCall [role=status]')
  const listening = () => status.filter({ hasText: 'Listening' }).waitFor()
  step = 'establish the voice session'
  const signed = managed
    ? page.waitForResponse((r) => r.url().startsWith(base + '/api/samvaad/')).catch(() => null)
    : null
  await page.getByRole('button', { name: 'Talk live' }).click()
  if (managed && !(await signed)?.ok()) throw Error()
  step = 'play the opening request'
  await page.waitForFunction(() => window.heardCustomer)
  await listening()
  step = 'recognise a question and reveal the case fact'
  await page.evaluate((clip) => window.say(clip), question)
  await page.locator('.voiceLines b').filter({ hasText: 'You' }).first().waitFor()
  step = 'match the recognised question to the authored fact'
  await page.locator('.bubble.mine').waitFor()
  const fact = await page
    .getByText(/^(Only four|All six) wrapped cases fit in the van\./)
    .first()
    .innerText()
  step = 'verify a spoken customer answer consistent with the selected case'
  const quantity = fact.startsWith('Only') ? /\b(four|4)\b/i : /\b(six|6)\b/i
  await page.waitForFunction((pattern) => {
    const lines = [...document.querySelectorAll('.voiceLines p')]
    const i = lines.findIndex((p) => p.querySelector('b')?.textContent === 'You')
    return (
      i >= 0 &&
      lines
        .slice(i + 1)
        .some(
          (p) =>
            p.querySelector('b')?.textContent === 'Customer' &&
            new RegExp(pattern, 'i').test(p.textContent),
        )
    )
  }, quantity.source)
  await page.waitForFunction(() => window.heardCustomer)
  await listening()
  step = 'interpret a spoken proposal without scoring it prematurely'
  await page.evaluate((clip) => window.say(clip), plan)
  const confirm = page.getByRole('button', { name: 'Confirm response' })
  await confirm.waitFor()
  if (await page.locator('.choiceOutcome').count()) throw Error()
  step = 'release the microphone'
  await end.click()
  await page.waitForFunction(() =>
    window.testStream.getAudioTracks().every((track) => track.readyState === 'ended'),
  )
  step = 'confirm the interpreted action'
  await confirm.click()
  await page.locator('.choiceOutcome').filter({ hasText: 'Book the larger truck' }).waitFor()
  console.log(
    label + ' passed the audio, case fact, proposal, microphone release and confirmation checks.',
  )
} catch {
  console.error(label + ' failed to ' + step + '.')
  process.exitCode = 1
} finally {
  await browser?.close()
}
