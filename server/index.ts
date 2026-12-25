import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { room } from './rooms.js'
import { sarvam } from './services/sarvam.js'

const prod = process.argv.includes('--production')
const server = http.createServer(handler)
const host = process.env.HOST || '127.0.0.1',
  port = Number(process.env.PORT || 5173)
const vite = prod
  ? null
  : await (
      await import('vite')
    ).createServer({ server: { middlewareMode: true, hmr: { server } }, appType: 'spa' })
async function handler(req: http.IncomingMessage, res: http.ServerResponse) {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname
  if (!path.startsWith('/api/')) {
    if (vite) return vite.middlewares(req, res)
    const file = resolve('dist', '.' + (path === '/' ? '/index.html' : path))
    try {
      if (!file.startsWith(resolve('dist') + '/')) throw Error()
      const buf = await readFile(file)
      res.setHeader(
        'Content-Type',
        {
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.html': 'text/html',
          '.svg': 'image/svg+xml',
          '.woff2': 'font/woff2',
          '.webp': 'image/webp',
        }[extname(file)] || 'application/octet-stream',
      )
      return res.end(buf)
    } catch {
      res.writeHead(404)
      return res.end()
    }
  }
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
server.listen(port, host, () => console.log('Aazmaa running at http://' + host + ':' + port))
