import { useEffect, useRef, useState } from 'react'
import { MessagesSquare } from 'lucide-react'
import { useApp } from '../../app/context'
import { api } from '../../lib/api'
import { Speak } from '../../components/Speech'

export function Mentor({ trade, focus, solo = false }) {
  const { lang, ui } = useApp()
  const [discussion, show] = useState(null)
  const [status, setStatus] = useState('')
  const request = useRef()
  useEffect(() => () => request.current?.abort(), [])
  async function prepare() {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setStatus('loading')
    try {
      const result = await api(
        'ai/mentor',
        { lang, trade, focus },
        AbortSignal.any([controller.signal, AbortSignal.timeout(44000)]),
      )
      if (!controller.signal.aborted) {
        show(result)
        setStatus('')
      }
    } catch {
      if (!controller.signal.aborted) setStatus('error')
    } finally {
      request.current = null
    }
  }
  return (
    <section className="panel shiftMentor">
      <strong>{ui(solo ? 'Review with Sarvam Cowork' : 'Class discussion with Sarvam Cowork')}</strong>
      {discussion ? (
        <div role="status">
          {[
            [ui('Customer'), discussion.ask],
            [ui('Apprentice · spot the mistake'), discussion.mistake],
            [ui('Teacher'), discussion.probe],
          ].map(([name, text]) => (
            <p key={name}>
              <b>{name}</b> <Speak text={text} translated />
              <br />
              {text}
            </p>
          ))}
        </div>
      ) : (
        <>
          <p>
            {ui(
              'Only the trade, skill focus and language go to Sarvam. Your files and answers stay here.',
            )}
          </p>
          <button className="btn primary" onClick={prepare} disabled={status === 'loading'}>
            <MessagesSquare />
            {ui(
              status === 'loading'
                ? 'Preparing discussion…'
                : solo
                  ? 'Coach me on this decision'
                  : 'Start class discussion',
            )}
          </button>
          {status === 'error' && (
            <p role="alert">
              {ui(
                solo
                  ? 'Discussion unavailable. Your results are still here.'
                  : 'Discussion unavailable. Try again or use the teaching brief below.',
              )}
            </p>
          )}
        </>
      )}
    </section>
  )
}
