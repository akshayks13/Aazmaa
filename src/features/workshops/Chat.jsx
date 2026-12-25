import React, { useState, useRef, useEffect } from 'react'
import { Send, MessageCircle } from 'lucide-react'
import { customer } from './dialogue'
import { useApp } from '../../app/context'
import { api } from '../../lib/api'
import { Record, Speak, Translated } from '../../components/Speech'
import { kit } from './catalogue'
export function Chat({ job, scenario, turns, add, independent, hints, onHint }) {
  const { live, lang, notify } = useApp(),
    c = customer(job, lang, scenario)
  const [text, set] = useState(''),
    [busy, wait] = useState(false)
  const box = useRef()
  useEffect(() => {
    box.current.scrollTop = box.current.scrollHeight
  }, [turns, lang])
  async function ask(e, i) {
    e?.preventDefault()
    const q = i == null ? text.trim() : c.questions[i]
    if (!q || busy) return
    wait(true)
    const suggested = i != null
    if (!suggested) {
      i = c.lookup(q)
      if (live)
        try {
          i = (await api('ai/intent', { job, text: q })).index
        } catch {
          notify('Using local question matching.')
        }
    }
    add({ q, i, suggested })
    set('')
    wait(false)
  }
  return (
    <div className="panel chat">
      <img className="demoArt" alt="" src={'/workshop-' + (job + 1) + '.webp'} />
      <div className="panelTitle">
        <MessageCircle /> Customer brief
      </div>
      <div className="messages" ref={box} aria-live="polite">
        <div className="who">
          <span className="dot" />
          {kit[job].client} · Simulated customer
        </div>
        <div className="bubble">
          {scenario.opening ? <Translated text={c.opening} /> : c.opening}
          <Speak text={c.opening} />
        </div>
        {turns.map(({ q, i }, j) => (
          <React.Fragment key={j}>
            <div className="bubble mine">{q}</div>
            <div className="bubble">
              {c.answer(i)}
              <Speak text={c.answer(i)} />
            </div>
          </React.Fragment>
        ))}
        {busy && <p>Listening…</p>}
      </div>
      <div className="suggest">
        {independent && !hints ? (
          <button onClick={onHint}>Show question hints</button>
        ) : (
          c.questions.map(
            (q, i) =>
              !turns.some((t) => t.i === i) && (
                <button key={q} disabled={busy} onClick={() => ask(null, i)}>
                  {q}
                </button>
              ),
          )
        )}
      </div>
      <form className="inputBar" onSubmit={ask}>
        <Record onText={set} />
        <input
          value={text}
          onChange={(e) => set(e.target.value)}
          maxLength={380}
          placeholder="Ask the customer…"
          aria-label="Question"
        />
        <button aria-label="Send question" className="icon" disabled={!text.trim() || busy}>
          <Send />
        </button>
      </form>
      <small>
        {live
          ? 'Voice transcribed by Saaras · Review before sending'
          : independent
            ? 'Scripted practice · Type your question or reveal hints'
            : 'Scripted practice · Tap a question or type'}
      </small>
    </div>
  )
}
