import { apiOrigin } from '../../lib/api'
/* One call owns both capture and playback. A new utterance invalidates pending
   requests, queued sound and uncommitted replies from the previous turn. */
export function conversation({ lang, persona, onState, onText, onTurn, onError, opening, localize }) {
  const context = new AudioContext({ sampleRate: 16000 })
  let stream,
    source,
    mic,
    ws,
    timer,
    timeout,
    controller,
    stopped = false,
    muted = false,
    sequence = 0
  const playing = new Set()
  function interrupt() {
    sequence++
    controller?.abort()
    clearTimeout(timer)
    for (const node of playing) node.stop()
    playing.clear()
  }
  function stop() {
    if (stopped) return
    stopped = true
    interrupt()
    clearTimeout(timeout)
    ws?.close()
    stream?.getTracks().forEach((t) => t.stop())
    source?.disconnect()
    mic?.disconnect()
    context.close().catch(() => {})
  }
  function fail(message) {
    if (stopped) return
    stop()
    onError(message)
  }
  function mute(value) {
    muted = value
    stream?.getTracks().forEach((t) => (t.enabled = !value))
    if (value) interrupt()
    onState(value ? 'Muted' : 'Listening')
  }
  function play(bytes, when) {
    const samples = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2)
    const pcm = context.createBuffer(1, samples.length, 16000)
    const track = pcm.getChannelData(0)
    for (let i = 0; i < samples.length; i++) track[i] = samples[i] / 32768
    const player = context.createBufferSource()
    player.buffer = pcm
    player.connect(context.destination)
    playing.add(player)
    player.onended = () => {
      playing.delete(player)
      player.disconnect()
    }
    const start = Math.max(context.currentTime + 0.01, when)
    player.start(start)
    return start + pcm.duration
  }
  async function turn(text) {
    if (stopped || muted) return
    interrupt()
    const current = sequence
    const valid = () => current === sequence && !stopped
    controller = new AbortController()
    const { signal } = controller
    try {
      onState('Thinking…')
      if (text) onText('you', text)
      const reply = text ? await onTurn(text, signal) : { line: opening }
      if (!valid()) return
      reply.apply?.()
      const line = await localize(reply.line)
      if (!valid()) return
      onText('customer', line)
      const r = await fetch(apiOrigin + '/api/ai/stream', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: line, lang, persona }),
        signal,
      })
      if (r.status === 429) window.dispatchEvent(new Event('demo-limit'))
      if (!r.ok || !r.body) throw Error()
      const reader = r.body.getReader()
      let start = 0,
        carry
      while (valid()) {
        const { done, value } = await reader.read()
        if (!valid()) return
        if (done) break
        let bytes = value
        if (carry !== undefined) {
          bytes = new Uint8Array(value.length + 1)
          bytes[0] = carry
          bytes.set(value, 1)
        }
        carry = bytes.length % 2 ? bytes.at(-1) : undefined
        if (bytes.length < 2) continue
        if (!start) onState('Speaking')
        start = play(bytes.subarray(0, bytes.length - (bytes.length % 2)), start)
      }
      if (!start) throw Error()
      timer = setTimeout(
        () => {
          if (valid()) onState('Listening')
        },
        Math.max(0, (start - context.currentTime) * 1000),
      )
    } catch {
      if (valid()) fail('Voice stopped. You can continue by typing or try again.')
    }
  }
  async function start() {
    try {
      // Permission requests can stay pending indefinitely. A late grant
      // must release its tracks even if the learner already left the call.
      timeout = setTimeout(() => fail('Voice connection timed out.'), 20000)
      await context.resume()
      if (stopped) return
      await context.audioWorklet.addModule('/microphone.js')
      if (stopped) return
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      })
      if (stopped) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      stream.getTracks()[0].onended = () => fail('Microphone disconnected.')
      source = context.createMediaStreamSource(stream)
      mic = new AudioWorkletNode(context, 'microphone')
      clearTimeout(timeout)
      ws = new WebSocket(
        (apiOrigin || location.origin).replace(/^http/, 'ws') +
          '/api/voice/listen?lang=' +
          encodeURIComponent(lang),
      )
      timeout = setTimeout(() => fail('Voice connection timed out.'), 14000)
      ws.onerror = ws.onclose = () => fail('The voice session ended. You can reconnect.')
      ws.onmessage = (event) => {
        if (stopped) return
        const data = JSON.parse(event.data)
        if (data.type === 'ready') {
          clearTimeout(timeout)
          timeout = setTimeout(
            () => fail('Three minutes complete. Start another call to continue.'),
            178000,
          )
          mic.port.onmessage = ({ data }) => {
            if (!muted && ws.readyState === 1 && ws.bufferedAmount < 64000) ws.send(data)
          }
          source.connect(mic)
          mic.connect(context.destination)
          turn('')
        } else if (!muted && data.type === 'interrupt') {
          interrupt()
          onState('Listening')
        } else if (data.type === 'text') turn(data.text)
      }
    } catch (e) {
      fail(
        e.name === 'NotAllowedError'
          ? 'Allow microphone access to start the conversation.'
          : 'Microphone unavailable. Use HTTPS or localhost, or continue by typing.',
      )
    }
  }
  return { start, stop, mute }
}
