import { useUI } from '../../i18n/locale'
import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { api } from '../../lib/api'
import { useApp } from '../../app/context'
import { Record, Speak, Translated } from '../../components/Speech'

export function Reasoning({ reason, setReason, confidence, setConfidence, busy }) {
  const ui = useUI()

  const { live } = useApp()
  return (
    <div className="reason">
      <label>
        {ui('Why this decision?')}
        <textarea
          rows={3}
          maxLength={450}
          value={reason}
          disabled={busy}
          placeholder={ui('Which fact makes your plan work?')}
          onChange={(e) => setReason(e.target.value)}
        />
      </label>
      <div className="line between">
        {live && <Record disabled={busy} onText={(text) => setReason(text.slice(0, 450))} />}
        <small>{reason.length}/450</small>
      </div>
      <fieldset disabled={busy}>
        <legend>{ui('How confident are you?')}</legend>
        <div className="actions">
          {['Unsure', 'Fairly sure', 'Sure'].map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={confidence === value}
              onClick={() => setConfidence(value)}
            >
              {ui(value)}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

export function Coach({ item, active, result }) {
  const ui = useUI()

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
        <b>
          {ui('Your reasoning ·')} {ui(result.confidence)}
        </b>
      </div>
      <p>{result.reason}</p>
      {!result.ok && result.confidence === 'Sure' && (
        <p>
          {ui('Before committing next time, look for evidence that could overturn your first choice.')}
        </p>
      )}
      {live && !feedback && (
        <>
          <button className="btn light" disabled={busy} onClick={review}>
            {ui(busy ? 'Reviewing…' : 'Challenge my reasoning')}
          </button>
          <small>
            {' '}
            {ui('Sends this case and your explanation to Gemma 4 on Sarvam. Your score stays fixed.')}
          </small>
        </>
      )}
      {error && <p role="alert">{ui(error)}</p>}
      {feedback && (
        <div role="status">
          <h4>{ui('Coach’s note')}</h4>
          <p>
            <Translated text={feedback.observation} />
            <Speak text={feedback.observation} />
          </p>
          <h4>{ui('Before you replay')}</h4>
          <p>
            <Translated text={feedback.challenge} />
            <Speak text={feedback.challenge} />
          </p>
          <a className="btn light" href={'#teach/' + item.id + '/' + result.id}>
            {ui('Answer with a rule')}
          </a>
        </div>
      )}
    </div>
  )
}
