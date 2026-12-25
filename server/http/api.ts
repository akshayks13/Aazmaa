import type { IncomingMessage, ServerResponse } from 'node:http'
import { room } from '../rooms.js'
import { sarvam } from '../services/sarvam.js'

// Bound accidental usage from repeated clicks during a demo. Public deployments still need accounts and quotas.
const windows = new Map<string, { until: number; count: number }>()
function limitCalls(address: string) {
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
    if (
      req.method !== 'POST' ||
      !req.headers['content-type']?.startsWith('application/json') ||
      (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)
    )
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
    if (!['room', 'ai', 'status'].includes(group)) throw Error('Unknown endpoint')
    if (group === 'ai') limitCalls(req.socket.remoteAddress ?? 'local')
    const body =
      group === 'status'
        ? { live: !!process.env.SARVAM_API_KEY }
        : group === 'room'
          ? room(action, data)
          : await sarvam(action, data)
    res.end(JSON.stringify(body))
  } catch (e) {
    res.statusCode = 400
    res.end(JSON.stringify({ error: e instanceof Error ? e.message.slice(0, 130) : 'Invalid request' }))
  }
}
