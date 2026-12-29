import { useEffect, useRef, useState } from 'react'
import { Headphones } from 'lucide-react'
import { useApp, langNames } from '../../app/context'
import { inspect } from '../../../shared/shift'

export function VoiceNote({ job }) {
  const { lang, ui, recordings } = useApp()
  const [choice, choose] = useState(null)
  const player = useRef(null)
  const track = lang === 'hi' || lang === 'kn' ? lang : 'en'
  useEffect(() => {
    const element = player.current
    return () => element?.pause()
  }, [track])
  const rush = inspect(job, { partner: 1, late: 0 }, 0).cost
  return (
    <details
      className="rushNote"
      onToggle={(event) => {
        if (!event.currentTarget.open) player.current?.pause()
      }}
    >
      <summary>
        <Headphones size={17} />
        {ui('Spot the mistake · Voice note')}
      </summary>
      <small>
        {ui('Message from a teammate')} · {langNames[track]}
      </small>
      <audio
        ref={player}
        controls
        preload="none"
        key={track}
        aria-label={ui('Message from a teammate')}
        src={recordings?.[track] ?? '/lessons/rush/' + track + '.wav'}
      />
      <p>
        “
        {ui(
          "I promised the customer we'd finish on time. Why pay another shop now? We can always book them later for the same price.",
        )}
        ”
      </p>
      <strong>{ui('What is your teammate assuming?')}</strong>
      <div className="actions">
        {[ui('The customer will wait'), ui('The rush price stays the same')].map((label, i) => (
          <button key={i} className="btn light" aria-pressed={choice === i} onClick={() => choose(i)}>
            {label}
          </button>
        ))}
      </div>
      {choice !== null && (
        <div className="shiftCallout" role="status">
          <strong>
            {ui(choice === 1 ? 'Correct' : 'Listen again. The promise was to finish on time.')}
          </strong>
          <p>{ui('Waiting doubles the price of each extra partner batch.')}</p>
          <strong>
            {ui('Book in advance')} · ₹{job.fee} → {ui('Rush booking')} · ₹{rush}
          </strong>
        </div>
      )}
    </details>
  )
}
