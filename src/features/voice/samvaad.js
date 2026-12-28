import { apiOrigin } from '../../lib/api'
const languages = {
  en: 'English',
  kn: 'Kannada',
  hi: 'Hindi',
  ta: 'Tamil',
  te: 'Telugu',
  ml: 'Malayalam',
  mr: 'Marathi',
  od: 'Odia',
  gu: 'Gujarati',
  bn: 'Bengali',
  pa: 'Punjabi',
}

// The hosted customer can speak, but only our own case engine can accept a
// question, show a proposed decision or compute a result.
export function managedConversation({ ids, lang, opening, brief, onText, onTurn, onState, onError }) {
  let agent,
    timer,
    connectedTimeout,
    quiet,
    pendingSpeech,
    latestText,
    ready = false,
    speaking = false,
    closed = false,
    muted = false,
    turn = Promise.resolve()
  const controller = new AbortController()
  function settleSpeech() {
    if (pendingSpeech === undefined) return
    clearTimeout(pendingSpeech)
    pendingSpeech = undefined
    const text = latestText
    turn = turn
      .then(async () => {
        if (closed || muted) return
        const reply = await onTurn(text, controller.signal)
        if (!closed && !muted) reply.apply?.()
      })
      .catch(() => fail())
  }
  function stop() {
    closed = true
    clearTimeout(timer)
    clearTimeout(pendingSpeech)
    clearTimeout(connectedTimeout)
    clearTimeout(quiet)
    controller.abort()
    agent?.stop().catch(() => {})
  }
  function fail(message = 'The voice session ended. You can reconnect.') {
    if (closed) return
    stop()
    onError(message)
  }
  async function start() {
    try {
      const { ConversationAgent, InteractionType, BrowserAudioInterface } =
        await import('@sarvam/voice-agents-sdk/browser')
      if (closed) return
      // The SDK reports levels when it queues audio. A burst of chunks may
      // play for seconds after arrival, even without a "completed" event.
      function listen() {
        speaking = false
        clearTimeout(quiet)
        if (!closed && !muted && ready) onState('Listening')
      }
      class CustomerAudio extends BrowserAudioInterface {
        queuedUntil = 0
        async start(callback) {
          if (closed) return
          try {
            await super.start(callback)
          } catch (error) {
            fail(
              error.name === 'NotAllowedError'
                ? 'Allow microphone access to start the conversation.'
                : 'Microphone unavailable. Use HTTPS or localhost, or continue by typing.',
            )
          } finally {
            if (closed) await super.stop()
          }
        }
        output(bytes, sampleRate = 16000) {
          // Mono PCM16 contains two bytes per sample.
          this.queuedUntil =
            Math.max(performance.now(), this.queuedUntil) + (bytes.byteLength * 1000) / (2 * sampleRate)
          return super.output(bytes, sampleRate)
        }
        interrupt() {
          super.interrupt()
          this.queuedUntil = 0
          listen()
        }
      }
      const audio = new CustomerAudio()
      audio.setOutputLevelCallback(({ peak }) => {
        if (closed || peak < 0.01) return
        if (!speaking && ready && !muted) onState('Speaking')
        speaking = true
        clearTimeout(quiet)
        quiet = setTimeout(listen, Math.max(0, audio.queuedUntil - performance.now()) + 1000)
      })
      agent = new ConversationAgent({
        apiKey: '',
        baseUrl: apiOrigin + '/api/samvaad/',
        customHeaders: { 'X-Aazmaa-Call': 'start' },
        audioInterface: audio,
        config: {
          ...ids,
          interaction_type: InteractionType.CALL,
          user_identifier_type: 'custom',
          user_identifier: crypto.randomUUID(),
          input_sample_rate: 16000,
          output_sample_rate: 16000,
          initial_language_name: languages[lang],
          initial_bot_message: opening,
          agent_variables: { request: opening, brief },
        },
        endCallback: async () => fail(),
        stateCallback: (state) => {
          if (closed) return
          if (state === 'error') return fail()
          if (state === 'connected' && !ready) {
            clearTimeout(connectedTimeout)
            ready = true
            onText('customer', opening)
            onState(speaking ? 'Speaking' : 'Listening')
          }
          if (state === 'listening' && !speaking) listen()
        },
        transcriptCallback: async ({ role, content }) => {
          if (closed || !content?.trim()) return
          if (role !== 'user') {
            settleSpeech()
            if (content.trim() !== opening.trim()) onText('customer', content)
            return
          }
          if (muted) return
          // The service can revise a partial phrase several times during
          // one utterance. Match once the customer answers, with a quiet
          // timeout for turns that have no customer transcript.
          latestText = content.trim().slice(0, 450)
          onText('you', latestText, pendingSpeech !== undefined)
          clearTimeout(pendingSpeech)
          pendingSpeech = setTimeout(settleSpeech, 1500)
        },
      })
      timer = setTimeout(() => fail('Three minutes complete. Start another call to continue.'), 180000)
      // A connecting socket can satisfy SDK waitForConnect before the server
      // acknowledges the session. Only the connected event enables the mic UI.
      connectedTimeout = setTimeout(() => fail('Voice connection timed out.'), 20000)
      await agent.start()
      if (closed) stop()
    } catch {
      fail()
    }
  }
  return {
    stop,
    start,
    mute(value) {
      if (!agent || closed) return
      muted = value
      if (value) {
        clearTimeout(pendingSpeech)
        pendingSpeech = undefined
        agent.mute()
      } else agent.unmute()
      onState(value ? 'Muted' : speaking ? 'Speaking' : 'Listening')
    },
  }
}
