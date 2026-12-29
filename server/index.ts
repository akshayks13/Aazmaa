import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { attachVoice } from './services/voice.ts'
import { handleApi, limitCalls } from './http/api.ts'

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
  const requestUrl = URL.parse(req.url ?? '/', 'http://localhost')
  if (!requestUrl) {
    res.writeHead(400)
    return res.end()
  }
  const path = requestUrl.pathname
  if (path === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    return res.end(JSON.stringify({ ok: true, version: process.env.RENDER_GIT_COMMIT?.slice(0, 12) }))
  }
  if (path === '/shift-pack.html') {
    try {
      const html = await readFile('docs/Shift.html')
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
      return res.end(html)
    } catch {
      res.writeHead(404)
      return res.end()
    }
  }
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
          '.jpg': 'image/jpeg',
          '.png': 'image/png',
          '.ico': 'image/x-icon',
          '.pdf': 'application/pdf',
          '.wav': 'audio/wav',
        }[extname(file)] || 'application/octet-stream',
      )
      return res.end(buf)
    } catch {
      res.writeHead(404)
      return res.end()
    }
  }
  return handleApi(req, res, path)
}
attachVoice(server, limitCalls)
server.listen(port, host, () => console.log('Aazmaa running at http://' + host + ':' + port))
