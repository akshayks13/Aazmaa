import { useState } from 'react'
import { Send } from 'lucide-react'
import { useApp } from '../../app/context'
import { Record, Translated } from '../../components/Speech'
import { api } from '../../lib/api'
export function OwnResponse({ item, busy, setBusy, choose, canCommit = true, blind = false }) {
  const { live, notify } = useApp()
  const [answer, setAnswer] = useState('')
  const [pending, setPending] = useState(null)
  function type(text) {
    setAnswer(text)
    setPending(null)
  }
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
          aria-label="Your response"
          placeholder="Respond in your own words…"
          maxLength={450}
          value={answer}
          disabled={busy}
          onChange={(e) => type(e.target.value)}
        />
        <button className="icon" aria-label="Check response" disabled={!answer.trim() || busy}>
          <Send />
        </button>
      </form>
      {pending ? (
        <div className="note" role="status">
          <strong>Is this what you meant?</strong>
          <p>
            <Translated text={item.alternatives[pending.choice].action} />
          </p>
          <div className="actions">
            <button className="btn light" disabled={busy} onClick={() => setPending(null)}>
              Revise
            </button>
            <button
              className="btn primary"
              disabled={busy || !canCommit}
              onClick={() => choose(pending.choice, pending.text)}
            >
              Confirm response
            </button>
          </div>
        </div>
      ) : (
        <p>
          <small>
            {blind
              ? 'Check how Sarvam understood your response before committing.'
              : 'Check how Sarvam understood your reply before committing, or choose an action below.'}
          </small>
        </p>
      )}
    </>
  )
}
