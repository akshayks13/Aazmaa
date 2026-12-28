import { z } from 'zod'
import { trades } from '../../shared/shift.ts'
import { langNames, languageCode, sourceLanguage } from '../../shared/languages.ts'

const input = z
  .object({
    lang: z.enum(Object.keys(langNames) as [string, ...string[]]),
    trade: z.enum(trades),
    focus: z.enum(['budget', 'capacity', 'explain']),
  })
  .strict()
const scenario = {
  bakery: 'Bake buns for pickup. Oven slots are limited. Another bakery can bake extra buns for a fee.',
  printing:
    'Print posters for pickup. Press slots are limited. Another printer can print extra posters for a fee.',
  delivery:
    'Deliver boxes by van. Trips are limited. Another driver can deliver extra boxes for a fee.',
  tailoring:
    'Sew shirts for pickup. Sewing slots are limited. Another tailor can sew extra shirts for a fee.',
}
const line = z
  .string()
  .trim()
  .min(4)
  .max(360)
  .refine(
    (s) =>
      !/[\p{N}\p{Sc}<>\r\n]|https?:|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand)\b/iu.test(
        s,
      ),
  )
const discussion = z.object({ ask: line, mistake: line, probe: line }).strict()
type Discussion = z.infer<typeof discussion>
type Topic = z.infer<typeof input>
type Translate = (text: string, target: string) => Promise<string>
const base = 'https://chat.sarvamclaw.sarvam.ai'

export function readDiscussion(stream: string) {
  let text = ''
  let finished = false
  for (const raw of stream.split(/\r?\n/)) {
    if (!raw.startsWith('data:')) continue
    const part = raw.slice(5).trim()
    if (!part || part === '[DONE]') continue
    const event = JSON.parse(part)
    if (event.type === 'error') throw Error()
    if (event.type === 'text-delta' && typeof event.delta === 'string') text += event.delta
    if (event.type === 'finish' && event.finishReason === 'stop') finished = true
  }
  if (!finished) throw Error()
  const value = JSON.parse(
    text
      .trim()
      .replace(/^\x60{3}(?:json)?\s*/i, '')
      .replace(/\s*\x60{3}$/, ''),
  )
  return discussion.parse(value)
}

async function draft({ trade, focus }: Topic) {
  const agentId = process.env.SARVAM_CLASSROOM_AGENT_ID?.trim()
  const key = process.env.SARVAM_API_KEY
  if (!agentId || !key) throw Error()
  const signal = AbortSignal.timeout(22000)
  async function post(path: string, body: unknown) {
    const r = await fetch(base + path, {
      method: 'POST',
      signal,
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + key,
        'X-Panja-Origin': 'managed_agents',
      },
      body: JSON.stringify(body),
    })
    if (!r.ok) throw Error()
    return r
  }
  const session = await post('/v1/conversations', { agentId })
  const id = z
    .string()
    .min(1)
    .parse((await session.json()).id)
  const goal = {
    budget:
      'Budget lesson. Wrong plan: wait until the last minute to outsource the extra work. Ask how the rush fee compares with the budget.',
    capacity:
      'Assume every slot is still free. Ask which slots remain after earlier bookings and the disruption.',
    explain:
      'Assume the same promise works for both orders. Ask the apprentice to justify how changed bookings affect the promise.',
  }[focus]
  const text = JSON.stringify({ trade: scenario[trade], goal })
  const result = await post('/v1/responses', {
    id,
    agentId,
    message: { id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text }] },
  })
  return readDiscussion(await result.text())
}

// Only 12 possible source topics. Share in-flight work, never learner content.
export function mentorService(generate = draft) {
  const cache = new Map<string, Promise<Discussion>>()
  function once(k: string, run: () => Promise<Discussion>) {
    const existing = cache.get(k)
    if (existing) return existing
    const task = run().catch((e) => {
      cache.delete(k)
      throw e
    })
    cache.set(k, task)
    return task
  }
  return async (request: unknown, translate: Translate) => {
    try {
      const topic = input.parse(request)
      const k = topic.trade + '/' + topic.focus
      const source = await once(k, () => generate(topic))
      if (topic.lang === 'en') return source
      return await once(k + '/' + topic.lang, async () => {
        const target = languageCode(topic.lang)
        const [ask, mistake, probe] = await Promise.all(
          [source.ask, source.mistake, source.probe].map((t) => translate(t, target)),
        )
        const result = discussion.parse({ ask, mistake, probe })
        if (Object.values(result).some((t) => sourceLanguage(t, topic.lang) !== topic.lang))
          throw Error()
        return result
      })
    } catch {
      throw Error('Discussion unavailable. Try again or use the teaching brief below.')
    }
  }
}
export const mentor = mentorService()
