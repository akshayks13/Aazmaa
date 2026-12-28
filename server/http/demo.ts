import type { IncomingMessage, ServerResponse } from 'node:http'
import { isIP } from 'node:net'

export function publicOrigin(env: NodeJS.ProcessEnv) {
  const value = env.AAZMAA_PUBLIC_ORIGIN
  if (!value) return ''
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.origin !== value) throw Error('Invalid public origin')
  return value
}

export function prepareOrigin(req: IncomingMessage, res: ServerResponse, env = process.env) {
  const origin = req.headers.origin
  const allowed = publicOrigin(env)
  if (!allowed) return !origin || new URL(origin).host === req.headers.host
  if (origin !== allowed) return false
  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Origin', allowed)
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Aazmaa-Call, X-API-Key')
  res.setHeader('Access-Control-Max-Age', '600')
  return true
}

// The network bucket is best effort behind a proxy. The shared ceiling applies
// regardless of forwarded headers, cookies, new tabs, or changes of address.
export function visitor(req: IncomingMessage, env = process.env) {
  if (env.RENDER) {
    for (const raw of [req.headers['cf-connecting-ip'], req.headers['x-forwarded-for']]) {
      const ip = typeof raw === 'string' && raw.split(',').at(-1)?.trim()
      if (ip && isIP(ip)) return ip
    }
  }
  return req.socket.remoteAddress || 'local'
}

export class DemoLimit extends Error {
  constructor() {
    super('Live request limit reached. Continue in local practice or try again later.')
  }
}
export function demoQuota() {
  const hour = 3600000
  const buckets = new Map<string, { requests: number; calls: number; until: number }>()
  function bucket(key: string, now: number, duration: number) {
    const entry = buckets.get(key)
    if (entry && now < entry.until) return entry
    const next = { requests: 0, calls: 0, until: now + duration }
    buckets.set(key, next)
    return next
  }
  function available(key: string, voice = false, charge = false, now = Date.now()) {
    for (const [k, b] of buckets) if (b.until <= now) buckets.delete(k)
    const global = buckets.get('all')
    const user = buckets.get(key)
    if (
      (global && (global.requests >= 300 || (voice && global.calls >= 20))) ||
      (user && (user.requests >= 60 || (voice && user.calls >= 4)))
    )
      return false
    if (charge) {
      for (const b of [bucket('all', now, 24 * hour), bucket(key, now, hour)]) {
        b.requests++
        if (voice) b.calls++
      }
    }
    return true
  }
  return available
}
