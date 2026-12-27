import { useUI } from '../../i18n/locale'
import { Roleplay } from '../voice/Roleplay'
import { fieldCases } from './fieldCases'
import { Reasoning, Coach } from './Reasoning'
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
import { api } from '../../lib/api'
import { Record, Speak, Translated } from '../../components/Speech'
import { useApp } from '../../app/context'
import { Back } from '../../components/Replay'
import { decide, other, matches } from '../../../shared/practice'
import { catalogue } from './catalogue'
import { downloadCase } from './download'
import { OwnResponse } from './OwnResponse'
import { nextPractice, fieldTestFor } from './transfer'
import { UsersRound, Phone, Mic, Newspaper, Handshake } from 'lucide-react'

const icons = [
  UsersRound,
  Phone,
  Mic,
  Newspaper,
  Handshake,
  Package,
  BookOpen,
  Camera,
  Hotel,
  ShoppingBasket,
  Palette,
]
export function PracticeGrid({ filter }) {
  const ui = useUI()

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
            {i < catalogue.length && (
              <div
                className="caseArt"
                aria-hidden="true"
                style={{
                  backgroundPosition:
                    [0.5, 50, 99.5][i % 3] + '% ' + [2.8, 32.8, 62, 92.4][Math.floor(i / 3)] + '%',
                }}
              />
            )}
            <div className="eyebrow">
              <Icon />
              {ui(item.field)}
            </div>
            <div className="line between">
              <h3>{ui(item.title)}</h3>
              <ArrowRight />
            </div>
            <p>{ui(item.opening)}</p>
            <small>
              {ui(i >= catalogue.length ? 'From your studio' : 'Practice case')}{' '}
              {ui('· Two variations')}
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
  const { practices, history, saveHistory, notify, live, lang, ui } = useApp()
  const item = [...catalogue, ...fieldCases, ...practices].find((c) => c.id === id)
  const fieldTest = fieldCases.includes(item)
  const [reason, setReason] = useState(''),
    [confidence, setConfidence] = useState('')
  const [spoken, setSpoken] = useState(null)
  const [options, revealOptions] = useState(false)
  const [localMatch, markLocal] = useState(false)
  const previous = history.find((h) => h.practice === id && h.fieldTest)
  const canCommit = !fieldTest || (!!reason.trim() && !!confidence)
  const [side, change] = useState(() => (fieldTest && previous ? other(previous.side) : pickSide())),
    [first] = useState(pickSide)
  const [q, type] = useState(''),
    [asked, record] = useState(''),
    [hint, reveal] = useState(false)
  const assisted = hint || localMatch || (fieldTest && options)
  const [busy, setBusy] = useState(false),
    [checking, setChecking] = useState(false),
    [feedback, respond] = useState('')
  const [result, show] = useState(null),
    [last, compare] = useState(null)
  if (!item)
    return (
      <>
        <Back />
        <h2>{ui('Case unavailable on this device')}</h2>
      </>
    )
  const active = item.alternatives[side]
  const challenge = fieldTestFor(id)
  const next = nextPractice(
    id,
    history.filter((h) => h.independent).map((h) => h.practice),
  )
  async function liveTurn(text, signal, previous) {
    const request = { text, previous, opening: item.opening, reference: item.question }
    if (!asked) {
      const { matches: found, repeat, request: restate } = await api('ai/match', request, signal)
      if (repeat || restate) return { line: item.opening }
      if (found)
        return {
          line: active.fact,
          apply: () => {
            record(text)
            respond('')
            type('')
          },
        }
      return {
        line: 'I need a more specific question. Could you ask that another way?',
        apply: () => {
          type(text)
          respond('I need a more specific question. Could you ask that another way?')
        },
      }
    }
    const { choice } = await api(
      'ai/decision',
      { text, actions: item.alternatives.map((a) => a.action) },
      signal,
    )
    if (choice === -1) {
      const topic = await api('ai/match', request, signal)
      if (topic.request) return { line: item.opening }
      if (topic.repeat || topic.matches) return { line: active.fact }
      return {
        line: 'I need a more specific question. Could you ask that another way?',
        apply: () => setSpoken({ text, choice }),
      }
    }
    return {
      line: 'I heard your plan. Please check the proposed action before you confirm.',
      apply: () => setSpoken({ text, choice }),
    }
  }
  async function ask(e) {
    e.preventDefault()
    const text = q.trim()
    if (!text || busy) return
    setBusy(true)
    setChecking(true)
    let found = matches(text, item.question) || matches(text, ui(item.question))
    let local = !live
    if (live)
      try {
        found = (await api('ai/match', { reference: item.question, text })).matches
      } catch {
        local = true
        notify('Using local word matching.')
      }
    if (found) {
      markLocal(local)
      record(text)
      respond('')
    } else respond('I need a more specific question. Try different words or reveal a hint.')
    setBusy(false)
    setChecking(false)
  }
  function choose(choice, reply) {
    if (!canCommit || busy || result) return
    const outcome = {
      ...decide(item, side, choice, !!asked, assisted),
      reply,
      id: Date.now(),
      question: asked,
      ...(fieldTest ? { fieldTest, reason: reason.trim(), confidence, side, options, localMatch } : {}),
    }
    show(outcome)
    saveHistory((old) =>
      [
        {
          ...outcome,
          practice: id,
          caseTitle: item.title,
          lesson: item.lesson,
          hints: hint,
          localMatch,
        },
        ...old,
      ].slice(0, 150),
    )
  }
  function reset(s) {
    setSpoken(null)
    compare({ ...result, side })
    change(s)
    show(null)
    type('')
    record('')
    reveal(false)
    respond('')
    setReason('')
    setConfidence('')
    revealOptions(false)
    markLocal(false)
  }
  return (
    <section className="practice">
      {fieldTest ? <Back to="paths" label="Skill paths" /> : <Back />}
      <div className="pageHeading">
        <div>
          <div className="eyebrow">
            {ui(item.field)} ·{' '}
            {ui(
              fieldTest
                ? 'Field test'
                : catalogue.includes(item)
                  ? 'Fictional practice case'
                  : 'Studio case',
            )}
          </div>
          <h1>{ui(item.title)}</h1>
        </div>
        {!fieldTest && (
          <button
            type="button"
            className="btn light"
            title={ui('Download this case and its answer key as a playable HTML file')}
            onClick={() => downloadCase(item, true, lang, ui, catalogue.includes(item))}
          >
            {ui('Download offline case')}
          </button>
        )}
      </div>
      <div className="split">
        <div className="panel">
          <div className="panelTitle">
            <BookOpen />
            {ui('The request')}
          </div>
          <Line text={item.opening} />
          {!result && (
            <Roleplay
              key={lang}
              brief={JSON.stringify([{ question: item.question, answer: active.fact }])}
              opening={asked ? active.fact : item.opening}
              onTurn={liveTurn}
              disabled={busy}
            />
          )}
          {asked ? (
            <>
              <div className="bubble mine">{asked}</div>
              <Line text={active.fact} />
            </>
          ) : result ? (
            <p className="note">{ui('You committed without checking the hidden condition.')}</p>
          ) : (
            <>
              <form className="inputBar" onSubmit={ask}>
                <Record onText={type} disabled={busy} />
                <input
                  aria-label={ui('Ask a question')}
                  placeholder={ui('What would you check?')}
                  disabled={busy}
                  value={q}
                  maxLength={450}
                  onChange={(e) => type(e.target.value)}
                />
                <button className="icon" aria-label={ui('Ask')} disabled={!q.trim() || busy}>
                  <Send />
                </button>
              </form>
              <p role="status">{ui(checking ? 'Checking your question…' : feedback)}</p>
              {hint ? (
                <>
                  <Line text={item.question} />
                  <button
                    className="btn light"
                    disabled={busy}
                    onClick={() => record(ui(item.question))}
                  >
                    {ui('Ask this question')}
                  </button>
                </>
              ) : (
                <button className="btn light" disabled={busy} onClick={() => reveal(true)}>
                  {ui('Reveal a hint')}
                </button>
              )}
              <p>
                <small>
                  {ui(
                    live
                      ? 'Sarvam checks what you asked against the author’s question.'
                      : 'Local word matching is guided practice. Ask in the displayed language or reveal a hint.',
                  )}
                </small>
              </p>
            </>
          )}
          {last && result && (
            <div className="note">
              <b>{ui(last.side === side ? 'Previous decision' : 'What changed')}</b>
              <p>
                {ui(item.alternatives[last.side].fact)} {ui('You chose “')}
                {ui(last.selected)}”.
              </p>
              <p>
                {ui(active.fact)} {ui('You chose “')}
                {ui(result.selected)}”.
              </p>
            </div>
          )}
        </div>
        <div className="panel">
          {!result ? (
            <>
              <div className="eyebrow">{ui('Your decision')}</div>
              <h2>{ui('What would you do?')}</h2>
              <p>{ui('Ask before committing, or decide with the information you have.')}</p>
              {fieldTest && (
                <>
                  <p className="note">
                    {ui(
                      live
                        ? 'Ask a question and respond in your own words for an unaided attempt. Revealing a hint or the actions makes this a guided run.'
                        : 'Local mode · Guided attempt. Ask a question, then reveal the actions.',
                    )}
                  </p>
                  <Reasoning
                    reason={reason}
                    setReason={setReason}
                    confidence={confidence}
                    setConfidence={setConfidence}
                    busy={busy}
                  />
                </>
              )}
              <OwnResponse
                item={item}
                busy={busy}
                setBusy={setBusy}
                choose={choose}
                canCommit={canCommit}
                spoken={spoken}
                blind={fieldTest && !options}
              />
              {fieldTest && !canCommit && (
                <p>
                  <small>{ui('Explain your decision and select your confidence to commit.')}</small>
                </p>
              )}
              {fieldTest && !options ? (
                <button className="btn light" disabled={busy} onClick={() => revealOptions(true)}>
                  {ui('Reveal actions · Guided')}
                </button>
              ) : (
                [first, other(first)].map((index) => (
                  <div className="decision" key={index}>
                    <Line text={item.alternatives[index].action} />
                    <button
                      className="btn light"
                      disabled={busy || !canCommit}
                      aria-label={ui('Choose') + ' ' + ui(item.alternatives[index].action)}
                      onClick={() => choose(index)}
                    >
                      {ui('Choose')} <ArrowRight />
                    </button>
                  </div>
                ))
              )}
            </>
          ) : (
            <>
              <div className="eyebrow">
                {ui(
                  result.independent
                    ? 'Independent decision'
                    : assisted
                      ? fieldTest || localMatch
                        ? 'Guided attempt'
                        : 'Hint used'
                      : 'Decision replay',
                )}
              </div>
              <h2>{ui(result.title)}</h2>
              {result.reply && (
                <p>
                  {ui('You said “')}
                  {result.reply}”.
                </p>
              )}
              {!asked && <Line text={active.fact} />}
              <div className="choiceOutcome">
                <strong>{ui(result.reply ? 'Matched action' : 'You chose')}</strong>
                <Line text={result.selected} />
                {result.outcome && <Line text={result.outcome} />}
              </div>
              {result.comparison && (
                <details className="choiceCompare" open={!result.correct}>
                  <summary>
                    {ui(result.correct ? 'What if I chose the other action?' : 'Recommended action')}
                  </summary>
                  <Line text={result.otherAction} />
                  <Line text={result.comparison} />
                  <small>{ui('Same facts · No change to your result')}</small>
                </details>
              )}
              <div className="tip">
                <Translated text={item.lesson} />
                {!fieldTest && !catalogue.includes(item) && (
                  <details>
                    <summary>{ui('What the author did')}</summary>
                    <Line text={item.alternatives[0].fact} />
                    <Line text={item.alternatives[0].action} />
                    <Line text={item.alternatives[0].consequence} />
                  </details>
                )}
              </div>
              {fieldTest && <Coach item={item} active={active} result={result} />}
              {challenge && result.independent && (
                <a className="rowBtn tryField" href={'#practice/' + challenge.id}>
                  {ui('Field test in')} {ui(challenge.field.toLowerCase())} <ArrowRight />
                </a>
              )}
              <div className="actions">
                {fieldTest && (
                  <a className="btn light" href="#paths">
                    {ui('Review skill paths')}
                  </a>
                )}
                <button className="btn light" onClick={() => reset(side)}>
                  <RotateCcw />
                  {ui('Replay')}
                </button>
                <button className="btn primary" onClick={() => reset(other(side))}>
                  {ui('Change one fact')} <ArrowRight />
                </button>
                <a className="btn light" href={'#teach/' + id + (fieldTest ? '/' + result.id : '')}>
                  {ui('Teach an apprentice')} <ArrowRight />
                </a>
                {next && (
                  <a className="btn light" href={'#practice/' + next.id}>
                    {ui('Try the skill in')} {ui(next.field.toLowerCase())} <ArrowRight />
                  </a>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
