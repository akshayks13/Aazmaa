import { managedConversation } from './samvaad'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioLines, Mic, MicOff, PhoneOff } from 'lucide-react'
import { useApp } from '../../app/context'
import { translatedLine } from '../../lib/translation'
import { conversation } from './conversation'
import { useLocal } from '../../hooks/useLocal'

export function Roleplay({ opening, onTurn, disabled, brief }) {
  const { live, lang, ui, agent, setCalling, voiceAvailable } = useApp()
  const [status, setStatus] = useState('')
  const [problem, setProblem] = useState('')
  const [lines, setLines] = useState([])
  const [persona, select] = useLocal('voice', 'simran')
  const call = useRef(null)
  const transcript = useRef()
  const handle = useRef(onTurn)
  handle.current = onTurn
  const end = useCallback(() => {
    setCalling(false)
    call.current?.stop()
    call.current = null
    setStatus('')
  }, [setCalling])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) end()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', end)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', end)
      call.current?.stop()
      setCalling(false)
    }
  }, [setCalling, end])
  useEffect(() => {
    if (transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight
  }, [lines])
  if (!live) return null
  if (voiceAvailable === false)
    return (
      <p role="status">
        {ui('Live request limit reached. Continue in local practice or try again later.')}
      </p>
    )
  function start() {
    if (call.current) return
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
        setProblem('Microphone unavailable. Use HTTPS or localhost, or continue by typing.')
        return
      }
      setProblem('')
      setStatus('Connecting…')
      setLines([])
      setCalling(true)
      const managed = persona === 'samvaad' && agent
      const begin = managed ? managedConversation : conversation
      let previous = ''
      call.current = begin({
        lang,
        persona,
        opening: managed ? ui(opening) : opening,
        ids: agent,
        brief,
        onState: setStatus,
        onText: (who, text, revised = false) =>
          setLines((old) => [
            ...(revised && old.at(-1)?.who === who ? old.slice(0, -1) : old.slice(-9)),
            { who, text },
          ]),
        onTurn: (text, signal) => {
          const last = previous
          previous = text
          return handle.current(text, signal, last)
        },
        onError: (message) => {
          end()
          setProblem(message)
        },
        localize: async (text) => (ui(text) !== text ? ui(text) : translatedLine(text, lang)),
      })
      call.current.start()
    } catch {
      end()
      setProblem('Microphone unavailable. Use HTTPS or localhost, or continue by typing.')
    }
  }
  const muted = status === 'Muted'
  return (
    <aside className={'voiceCall' + (status ? ' connected' : '')}>
      <div className="line between">
        {status ? (
          <>
            <strong role="status">
              <AudioLines size={19} />
              {ui(status)}
            </strong>
            <button
              type="button"
              className="icon"
              aria-label={ui(muted ? 'Unmute' : 'Mute')}
              disabled={status === 'Connecting…'}
              onClick={() => call.current?.mute(!muted)}
            >
              {muted ? <MicOff /> : <Mic />}
            </button>
            <button type="button" className="btn light" onClick={end}>
              <PhoneOff size={17} />
              {ui('End call')}
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn primary" disabled={disabled} onClick={start}>
              <AudioLines size={19} />
              {ui('Talk live')}
            </button>
            <select
              aria-label={ui('Customer voice')}
              value={persona === 'samvaad' && !agent ? 'simran' : persona}
              onChange={(e) => {
                setProblem('')
                select(e.target.value)
              }}
            >
              {agent && <option value="samvaad">Samvaad</option>}
              <option value="simran">{ui('Simran')}</option>
              <option value="shubh">{ui('Shubh')}</option>
            </select>
          </>
        )}
      </div>
      {problem && <p role="alert">{ui(problem)}</p>}
      {status && (
        <div className="voiceLines" ref={transcript} aria-live="polite">
          {lines.map(({ who, text }, i) => (
            <p key={i}>
              <b>{ui(who === 'you' ? 'You' : 'Customer')}</b> · {text}
            </p>
          ))}
        </div>
      )}
      <small>
        {ui(
          status === 'Connecting…'
            ? 'Allow microphone access to start the conversation.'
            : status
              ? 'Speak naturally. Interrupt any time. Confirm decisions on screen.'
              : 'Live mic and case text go to Sarvam for up to 3 minutes. Use headphones.',
        )}
      </small>
    </aside>
  )
}
