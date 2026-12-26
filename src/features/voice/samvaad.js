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
    closed = false,
    muted = false,
    turn = Promise.resolve()
  const controller = new AbortController()
  function stop() {
    closed = true
    clearTimeout(timer)
    controller.abort()
    agent?.stop().catch(() => {})
  }
  function fail() {
    if (closed) return
    stop()
    onError('The voice session ended. You can reconnect.')
  }
  async function start() {
    try {
      const { ConversationAgent, InteractionType, BrowserAudioInterface } =
        await import('@sarvam/voice-agents-sdk/browser')
      if (closed) return
      agent = new ConversationAgent({
        apiKey: '',
        baseUrl: '/api/samvaad/',
        customHeaders: { 'X-Aazmaa-Call': 'start' },
        audioInterface: new BrowserAudioInterface(),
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
          if (!muted && ['listening', 'speaking'].includes(state))
            onState(state === 'listening' ? 'Listening' : 'Speaking')
        },
        transcriptCallback: async ({ role, content }) => {
          if (closed || !content?.trim()) return
          onText(role === 'user' ? 'you' : 'customer', content)
          if (role !== 'user' || muted) return
          turn = turn
            .then(async () => {
              if (closed) return
              const reply = await onTurn(content.trim().slice(0, 450), controller.signal)
              if (!closed) reply.apply?.()
            })
            .catch(fail)
        },
      })
      timer = setTimeout(fail, 180000)
      await agent.start()
      if (closed) return stop()
      if (!(await agent.waitForConnect(12))) return fail()
      if (closed) return stop()
      onState('Listening')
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
      if (value) agent.mute()
      else agent.unmute()
      onState(value ? 'Muted' : 'Listening')
    },
  }
}
