import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { api } from '../../lib/api'
import { useApp } from '../../app/context'
import { Record, Speak, Translated } from '../../components/Speech'

export function Reasoning({ reason, setReason, confidence, setConfidence, busy }) {
  const { live } = useApp()
  return (
    <div className="reason">
      <label>
        Why this decision?
        <textarea
          rows={3}
          maxLength={450}
          value={reason}
          disabled={busy}
          placeholder="Which fact makes your plan work?"
          onChange={(e) => setReason(e.target.value)}
        />
      </label>
      <div className="line between">
        {live && <Record disabled={busy} onText={(text) => setReason(text.slice(0, 450))} />}
        <small>{reason.length}/450</small>
      </div>
      <fieldset disabled={busy}>
        <legend>How confident are you?</legend>
        <div className="actions">
          {['Unsure', 'Fairly sure', 'Sure'].map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={confidence === value}
              onClick={() => setConfidence(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

export function Coach({ item, active, result }) {
  const { live, saveHistory } = useApp()
  const [feedback, show] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, report] = useState('')
  async function review() {
    if (busy) return
    setBusy(true)
    report('')
    try {
      const data = await api('ai/coach', {
        request: item.opening,
        fact: active.fact,
        decision: result.selected,
        explanation: result.reason,
        outcome: result.outcome,
        asked: !!result.question,
      })
      show(data)
      saveHistory((old) => old.map((h) => (h.id === result.id ? { ...h, coach: data } : h)))
    } catch (e) {
      report(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="exam">
      <div className="line">
        <MessageCircle />
        <b>Your reasoning · {result.confidence}</b>
      </div>
      <p>{result.reason}</p>
      {!result.ok && result.confidence === 'Sure' && (
        <p>Before committing next time, look for evidence that could overturn your first choice.</p>
      )}
      {live && !feedback && (
        <>
          <button className="btn light" disabled={busy} onClick={review}>
            {busy ? 'Reviewing…' : 'Challenge my reasoning'}
          </button>
          <small>
            {' '}
            Sends this case and your explanation to Gemma 4 on Sarvam. Your score stays fixed.
          </small>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {feedback && (
        <div role="status">
          <h4>Coach’s note</h4>
          <p>
            <Translated text={feedback.observation} />
            <Speak text={feedback.observation} />
          </p>
          <h4>Before you replay</h4>
          <p>
            <Translated text={feedback.challenge} />
            <Speak text={feedback.challenge} />
          </p>
          <a className="btn light" href={'#teach/' + item.id + '/' + result.id}>
            Answer with a rule
          </a>
        </div>
      )}
    </div>
  )
}
