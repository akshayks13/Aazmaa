import { useUI } from '../../i18n/locale'
import { useState, useEffect } from 'react'
import { Send } from 'lucide-react'
import { useApp } from '../../app/context'
import { Record, Translated } from '../../components/Speech'
import { api } from '../../lib/api'
export function OwnResponse({ item, busy, setBusy, choose, canCommit = true, blind = false, spoken }) {
  const ui = useUI()

  const { live, notify } = useApp()
  const [answer, setAnswer] = useState('')
  const [pending, setPending] = useState(null)
  function type(text) {
    setAnswer(text)
    setPending(null)
  }
  useEffect(() => {
    if (spoken) {
      setAnswer(spoken.text)
      setPending(spoken.choice === -1 ? null : spoken)
    }
  }, [spoken])
  if (!live) return null
  async function submit(e) {
    e.preventDefault()
    if (busy || !answer.trim()) return
    setBusy(true)
    try {
      const { choice } = await api('ai/decision', {
        text: answer,
        actions: item.alternatives.map((a) => a.action),
      })
      if (choice === -1)
        return notify(
          'Your response does not clearly match either option. Rephrase or choose one below.',
        )
      setPending({ choice, text: answer.trim() })
    } catch (e) {
      notify(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <form onSubmit={submit} className="inputBar">
        <Record onText={type} disabled={busy} />
        <input
          aria-label={ui('Your response')}
          placeholder={ui('Respond in your own words…')}
          maxLength={450}
          value={answer}
          disabled={busy}
          onChange={(e) => type(e.target.value)}
        />
        <button className="icon" aria-label={ui('Check response')} disabled={!answer.trim() || busy}>
          <Send />
        </button>
      </form>
      {pending ? (
        <div className="note" role="status">
          <strong>{ui('Is this what you meant?')}</strong>
          <p>
            <Translated text={item.alternatives[pending.choice].action} />
          </p>
          <div className="actions">
            <button className="btn light" disabled={busy} onClick={() => setPending(null)}>
              {ui('Revise')}
            </button>
            <button
              className="btn primary"
              disabled={busy || !canCommit}
              onClick={() => choose(pending.choice, pending.text)}
            >
              {ui('Confirm response')}
            </button>
          </div>
        </div>
      ) : (
        <p>
          <small>
            {ui(
              blind
                ? 'Check how Sarvam understood your response before committing.'
                : 'Check how Sarvam understood your reply before committing, or choose an action below.',
            )}
          </small>
        </p>
      )}
    </>
  )
}
