import { publicOrigin } from '../http/demo.ts'
import { access } from '../http/access.ts'
import { WebSocket, WebSocketServer } from 'ws'
import type { Server } from 'node:http'
import { languageCode } from '../../shared/languages.ts'

const headers = () => ({ 'api-subscription-key': process.env.SARVAM_API_KEY || '' })
export function recognition(lang: string) {
  const query = new URLSearchParams({
    model: 'saaras:v4',
    mode: 'codemix',
    language_code: languageCode(lang),
    input_audio_codec: 'pcm_s16le',
    sample_rate: '16000',
    vad_signals: 'true',
    negative_frames_count: '12',
    negative_frames_window: '16',
  })
  return new WebSocket('wss://api.sarvam.ai/speech-to-text/ws?' + query, {
    headers: headers(),
    handshakeTimeout: 9000,
  })
}
export function speechFrame(audio: Buffer) {
  return JSON.stringify({
    audio: { data: audio.toString('base64'), sample_rate: '16000', encoding: 'audio/wav' },
  })
}
export async function synthesize(
  data: { text: string; lang: string; persona: string },
  signal: AbortSignal,
) {
  if (
    !process.env.SARVAM_API_KEY ||
    typeof data.text !== 'string' ||
    !data.text.trim() ||
    data.text.length > 1200
  )
    throw Error('Voice unavailable.')
  const r = await fetch('https://api.sarvam.ai/text-to-speech/stream', {
    method: 'POST',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: data.text,
      model: 'bulbul:v4-flash',
      speaker: data.persona === 'simran' ? 'simran_en_customer' : 'shubh_enhi_ads',
      language_code: languageCode(data.lang),
      speech_sample_rate: 16000,
      output_audio_codec: 'linear16',
    }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(22000)]),
    redirect: 'error',
  })
  if (!r.ok || !r.body) throw Error('Voice unavailable.')
  return r.body
}

// One-way microphone relay. No arbitrary upstream URLs, commands or credentials from the client.
export function attachVoice(server: Server, limit: (address: string) => void) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 6400, perMessageDeflate: false })
  server.on('upgrade', (req, socket, head) => {
    if (!req.url?.startsWith('/api/voice/')) return
    try {
      const url = new URL(req.url, 'http://localhost')
      const lang = url.searchParams.get('lang') || 'en'
      languageCode(lang)
      const origin = publicOrigin(process.env)
      if (
        !req.headers.origin ||
        (origin
          ? req.headers.origin !== origin
          : new URL(req.headers.origin).host !== req.headers.host) ||
        !process.env.SARVAM_API_KEY ||
        url.pathname !== '/api/voice/listen' ||
        wss.clients.size >= 4
      )
        throw Error()
      limit(access.authorize(req, true))
      wss.handleUpgrade(req, socket, head, (client) => {
        const upstream = recognition(lang)
        const end = () => {
          clearTimeout(timeout)
          if (upstream.readyState <= 1) upstream.terminate()
          client.close()
        }
        const timeout = setTimeout(end, 180000)
        upstream.on('error', end)
        upstream.on('close', end)
        client.on('error', end)
        client.on('close', end)
        upstream.on('open', () => client.send(JSON.stringify({ type: 'ready' })))
        const start = Date.now()
        let bytes = 0
        client.on('message', (buf, binary) => {
          if (!binary || !Buffer.isBuffer(buf) || buf.length % 2 || upstream.readyState !== 1)
            return end()
          bytes += buf.length
          if (bytes > (Date.now() - start + 2000) * 34 || upstream.bufferedAmount > 128000) return end()
          upstream.send(speechFrame(buf))
        })
        upstream.on('message', (raw) => {
          try {
            const { type, data } = JSON.parse(raw.toString())
            if (type === 'error') return end()
            if (type === 'events' && data.signal_type === 'START_SPEECH')
              client.send('{"type":"interrupt"}')
            if (type === 'data' && data.transcript?.trim())
              client.send(JSON.stringify({ type: 'text', text: data.transcript.trim().slice(0, 450) }))
          } catch {
            end()
          }
        })
      })
    } catch {
      socket.destroy()
    }
  })
}
