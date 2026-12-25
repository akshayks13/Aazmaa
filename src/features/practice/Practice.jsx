import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Camera,
  Hotel,
  Package,
  Palette,
  RotateCcw,
  Send,
  ShoppingBasket,
} from 'lucide-react'
import { api, Record, Speak, Translated, useApp } from '../../components/ui'
import { Back } from '../../components/Replay'
import { decide, other, matches } from '../../../shared/practice'
import { catalogue } from './catalogue'

const icons = [Package, BookOpen, Camera, Hotel, ShoppingBasket, Palette]
export function PracticeGrid({ filter }) {
  const { practices } = useApp()
  return (
    <>
      {[...catalogue, ...practices].map((item, i) => {
        const Icon = icons[i] || BookOpen
        if (filter !== 'All' && filter !== item.field) return null
        return (
          <a
            key={item.id}
            className={'card practiceCard theme' + (i % 3)}
            href={'#practice/' + item.id}
          >
            <div className="eyebrow">
              <Icon />
              {item.field}
            </div>
            <div className="line between">
              <h3>{item.title}</h3>
              <ArrowRight />
            </div>
            <p>{item.opening}</p>
            <small>
              {i >= catalogue.length ? 'From your studio' : 'Practice case'} · Two variations
            </small>
          </a>
        )
      })}
    </>
  )
}
function Line({ text }) {
  return (
    <p>
      <Translated text={text} />
      <Speak text={text} />
    </p>
  )
}
const pickSide = () => (Math.random() < 0.5 ? 0 : 1)

export function Practice({ id }) {
  const { practices, saveHistory, notify, live } = useApp()
  const item = [...catalogue, ...practices].find((c) => c.id === id)
  const [side, change] = useState(pickSide),
    [first] = useState(pickSide)
  const [q, type] = useState(''),
    [asked, record] = useState(''),
    [hint, reveal] = useState(false)
  const [busy, setBusy] = useState(false),
    [feedback, respond] = useState('')
  const [result, show] = useState(null),
    [last, compare] = useState(null)
  if (!item)
    return (
      <>
        <Back />
        <h2>Case unavailable on this device</h2>
      </>
    )
  const active = item.alternatives[side]
  async function ask(e) {
    e.preventDefault()
    const text = q.trim()
    if (!text || busy) return
    setBusy(true)
    let found = matches(text, item.question)
    if (live)
      try {
        found = (await api('ai/match', { reference: item.question, text })).matches
      } catch {
        notify('Using local word matching.')
      }
    if (found) {
      record(text)
      respond('')
    } else respond('I need a more specific question. Try different words or reveal a hint.')
    setBusy(false)
  }
  function choose(choice) {
    const outcome = decide(item, side, choice, !!asked, hint)
    show(outcome)
    saveHistory((old) =>
      [
        {
          ...outcome,
          id: Date.now(),
          practice: id,
          caseTitle: item.title,
          lesson: item.lesson,
          question: asked,
          hints: hint,
        },
        ...old,
      ].slice(0, 150),
    )
  }
  function reset(s) {
    compare({ ...result, side })
    change(s)
    show(null)
    type('')
    record('')
    reveal(false)
    respond('')
  }
  return (
    <section className="practice">
      <Back />
      <div className="pageHeading">
        <div>
          <div className="eyebrow">
            {item.field} · {catalogue.includes(item) ? 'Fictional practice case' : 'Studio case'}
          </div>
          <h1>{item.title}</h1>
        </div>
      </div>
      <div className="split">
        <div className="panel">
          <div className="panelTitle">
            <BookOpen />
            The request
          </div>
          <Line text={item.opening} />
          {asked ? (
            <>
              <div className="bubble mine">{asked}</div>
              <Line text={active.fact} />
            </>
          ) : result ? (
            <p className="note">You committed without checking the hidden condition.</p>
          ) : (
            <>
              <form className="inputBar" onSubmit={ask}>
                <Record onText={type} disabled={busy} />
                <input
                  aria-label="Ask a question"
                  placeholder="What would you check?"
                  value={q}
                  maxLength={450}
                  onChange={(e) => type(e.target.value)}
                />
                <button className="icon" aria-label="Ask" disabled={!q.trim() || busy}>
                  <Send />
                </button>
              </form>
              <p role="status">{busy ? 'Checking your question…' : feedback}</p>
              {hint ? (
                <>
                  <Line text={item.question} />
                  <button className="btn light" disabled={busy} onClick={() => record(item.question)}>
                    Ask this question
                  </button>
                </>
              ) : (
                <button className="btn light" disabled={busy} onClick={() => reveal(true)}>
                  Reveal a hint
                </button>
              )}
              <p>
                <small>
                  {live
                    ? 'Sarvam checks what you asked against the author’s question.'
                    : 'Local practice matches keywords in the author’s language.'}
                </small>
              </p>
            </>
          )}
          {last && result && (
            <div className="note">
              <b>{last.side === side ? 'Previous decision' : 'What changed'}</b>
              <p>
                {item.alternatives[last.side].fact} You chose “{last.selected}”.
              </p>
              <p>
                {active.fact} You chose “{result.selected}”.
              </p>
            </div>
          )}
        </div>
        <div className="panel">
          {!result ? (
            <>
              <div className="eyebrow">Your decision</div>
              <h2>What would you do?</h2>
              <p>Ask before committing, or decide with the information you have.</p>
              {[first, other(first)].map((index) => (
                <div className="decision" key={index}>
                  <Line text={item.alternatives[index].action} />
                  <button
                    className="btn light"
                    disabled={busy}
                    aria-label={'Choose ' + item.alternatives[index].action}
                    onClick={() => choose(index)}
                  >
                    Choose <ArrowRight />
                  </button>
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="eyebrow">
                {result.independent ? 'Independent decision' : hint ? 'Hint used' : 'Decision replay'}
              </div>
              <h2>{result.title}</h2>
              <p>You chose “{result.selected}”.</p>
              <Line text={result.detail} />
              <p>
                <b>Recommended action</b> · {result.recommended}
              </p>
              <div className="tip">
                <Translated text={item.lesson} />
              </div>
              <div className="actions">
                <button className="btn light" onClick={() => reset(side)}>
                  <RotateCcw />
                  Replay
                </button>
                <button className="btn primary" onClick={() => reset(other(side))}>
                  Change one fact <ArrowRight />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
