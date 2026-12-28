import { demoQuota, DemoLimit, publicOrigin, visitor } from './demo.ts'
import { randomBytes } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'

const hour = 3600_000
const cookie = 'az_visit'

// One service instance. Each invite owns its quota across browsers and sign-ins.
// Sessions and counters disappear on restart. Keep provider spending limits enabled.
export function createAccess(env: NodeJS.ProcessEnv) {
  const origin = publicOrigin(env)
  const available = demoQuota()
  const codes = [
    ...new Set(
      (env.AAZMAA_INVITES || '')
        .split(',')
        .map((s) => s.trim())
        .filter((s) => /^[\w-]{20,128}$/.test(s)),
    ),
  ]
  const protectedMode =
    !!env.AAZMAA_INVITES ||
    !!env.RENDER ||
    !['localhost', '127.0.0.1', '::1'].includes(env.HOST || '127.0.0.1')
  const sessions = new Map<string, { index: number; until: number }>()
  const budgets = new Map<number, { count: number; until: number }>()
  function token(req: IncomingMessage) {
    return (
      req.headers.cookie
        ?.split(';')
        .map((s) => s.trim())
        .find((s) => s.startsWith(cookie + '='))
        ?.slice(cookie.length + 1) || ''
    )
  }
  function current(req: IncomingMessage) {
    const session = sessions.get(token(req))
    if (session && session.until > Date.now()) return session.index
    return -1
  }
  function status(req: IncomingMessage) {
    const enabled = !!env.SARVAM_API_KEY?.trim()
    if (origin) {
      const network = visitor(req, env)
      const live = enabled && req.headers.origin === origin && available(network)
      return {
        live,
        invited: false,
        voice: live && available(network, true),
        limited: enabled && !live,
      }
    }
    const invited = protectedMode && enabled && codes.length > 0
    const live = enabled && (!protectedMode || current(req) !== -1)
    return { live, invited }
  }
  function visit(req: IncomingMessage, res: ServerResponse, code: unknown, logout: boolean) {
    if (!status(req).invited) throw new Error('Live access unavailable.')
    const secure =
      env.RENDER || !/^localhost(:\d+)?$|^127\.0\.0\.1(:\d+)?$/.test(req.headers.host || '')
    const attrs = '; HttpOnly; SameSite=Strict; Path=/api/' + (secure ? '; Secure' : '')
    if (logout) {
      sessions.delete(token(req))
      res.setHeader('Set-Cookie', cookie + '=; Max-Age=0' + attrs)
      return
    }
    const index = typeof code === 'string' ? codes.indexOf(code.trim()) : -1
    if (index === -1) throw new Error('Check your invite code and try again.')
    const now = Date.now()
    sessions.delete(token(req))
    for (const [key, s] of sessions) if (s.until <= now) sessions.delete(key)
    if (sessions.size >= 256) throw new Error('Live access unavailable.')
    const id = randomBytes(32).toString('hex')
    sessions.set(id, { index, until: now + hour })
    res.setHeader('Set-Cookie', cookie + '=' + id + '; Max-Age=3600' + attrs)
  }
  function authorize(req: IncomingMessage, voice = false) {
    if (origin) {
      if (req.headers.origin !== origin || !env.SARVAM_API_KEY?.trim())
        throw new Error('Live access unavailable.')
      const network = visitor(req, env)
      if (!available(network, voice, true)) throw new DemoLimit()
      return network
    }
    if (!protectedMode) return req.socket.remoteAddress || 'local'
    const index = current(req)
    if (index === -1 || !status(req).live) throw new Error('Enter a valid invite code for live access.')
    const now = Date.now()
    let budget = budgets.get(index)
    if (!budget || budget.until <= now) {
      budget = { count: 0, until: now + hour }
      budgets.set(index, budget)
    }
    if (++budget.count > 120)
      throw new Error('Live request limit reached. Continue in local practice or try again later.')
    return 'invite-' + index
  }
  return { status, visit, authorize }
}
export const access = createAccess(process.env)
