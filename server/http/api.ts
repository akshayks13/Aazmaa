import { prepareOrigin, DemoLimit, visitor } from './demo.ts'
import { access } from './access.ts'
import { agentSettings, signAgent } from '../services/samvaad.ts'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { synthesize } from '../services/voice.ts'
import { room } from '../rooms.js'
import { sarvam } from '../services/sarvam.js'

// Burst limit in addition to hosted invite quotas.
const windows = new Map<string, { until: number; count: number }>()
export function limitCalls(address: string) {
  const now = Date.now()
  const current = windows.get(address)
  if (!current || current.until <= now) {
    for (const [key, entry] of windows) if (entry.until <= now) windows.delete(key)
    windows.set(address, { until: now + 60_000, count: 1 })
  } else if (++current.count > 60) throw Error('Pause for a moment before requesting more AI calls.')
}
export async function handleApi(req: IncomingMessage, res: ServerResponse, path: string) {
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  try {
    if (!prepareOrigin(req, res)) {
      res.statusCode = 403
      return res.end(JSON.stringify({ error: 'Invalid request' }))
    }
    if (req.method === 'OPTIONS') {
      res.statusCode = 204
      return res.end()
    }
    if (req.method === 'GET' && path.startsWith('/api/samvaad/')) {
      if (req.headers['x-aazmaa-call'] !== 'start') throw Error('Invalid request')
      limitCalls(access.authorize(req, true))
      return res.end(JSON.stringify(await signAgent(path)))
    }
    if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json'))
      throw Error('Invalid request')
    let raw = ''
    req.setEncoding('utf8')
    for await (const part of req) {
      raw += part
      if (raw.length > 4500000) throw Error('Please use a shorter recording.')
    }
    const data = JSON.parse(raw)
    const [, , group, action] = path.split('/')
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Invalid request')
    if (path === '/api/visit') {
      limitCalls('visit-' + (req.socket.remoteAddress ?? 'local'))
      access.visit(req, res, data.code, data.logout === true)
      return res.end('{}')
    }
    if (!['room', 'ai', 'status'].includes(group)) throw Error('Unknown endpoint')
    if (group === 'room' && action !== 'state') limitCalls('room-' + visitor(req))
    if (group === 'ai') limitCalls(access.authorize(req))
    if (group === 'ai' && action === 'stream') {
      const controller = new AbortController()
      res.once('close', () => controller.abort())
      const stream = await synthesize(data, controller.signal)
      res.setHeader('Content-Type', 'audio/pcm')
      for await (const chunk of stream) res.write(chunk)
      return res.end()
    }
    const status = access.status(req)
    const body =
      group === 'status'
        ? {
            ...status,
            mentor: status.live && !!process.env.SARVAM_CLASSROOM_AGENT_ID?.trim(),
            agent: status.live && status.voice !== false ? agentSettings() : null,
          }
        : group === 'room'
          ? room(action, data)
          : await sarvam(action, data)
    res.end(JSON.stringify(body))
  } catch (e) {
    if (res.headersSent) return res.destroy()
    res.statusCode = e instanceof DemoLimit ? 429 : 400
    res.end(JSON.stringify({ error: e instanceof Error ? e.message.slice(0, 130) : 'Invalid request' }))
  }
}
