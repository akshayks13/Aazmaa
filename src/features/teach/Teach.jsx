import { fieldCases } from '../practice/fieldCases'
import { useState, useEffect, useRef } from 'react'
import { ArrowRight, CheckCircle2, CircleHelp, GitFork, PencilLine, XCircle } from 'lucide-react'
import { assessRule } from '../../../shared/teaching'
import { useApp } from '../../app/context'
import { api } from '../../lib/api'
import { Record, Speak, Translated } from '../../components/Speech'
import { Back } from '../../components/Replay'
import { catalogue } from '../practice/catalogue'
import { nextPractice, fieldTestFor } from '../practice/transfer'

function Line({ text }) {
  return (
    <p>
      <Translated text={text} /> <Speak text={text} />
    </p>
  )
}

export function Teach({ id, attemptId }) {
  const { practices, live, notify, lessons, saveLessons, history } = useApp()
  const item = [...catalogue, ...fieldCases, ...practices].find((c) => c.id === id)
  const attempt = history.find((h) => h.id === Number(attemptId) && h.fieldTest && h.practice === id)
  const previous = lessons.find((l) => l.caseId === id && (!attempt || l.attemptId === attempt.id))
  const [rule, edit] = useState(previous?.rule || '')
  const [selfCheck, map] = useState(false)
  const manual = !live || selfCheck
  const [answers, select] = useState(['', ''])
  const [busy, wait] = useState(false)
  const [report, show] = useState(null)
  const [order] = useState(() => (Math.random() < 0.5 ? [0, 1] : [1, 0]))
  const resultRef = useRef(null)
  useEffect(() => {
    if (report) resultRef.current?.scrollIntoView({ block: 'nearest' })
  }, [report])
  if (!item)
    return (
      <>
        <Back />
        <h2>Case unavailable on this device</h2>
      </>
    )
  const options = order.map((i) => item.alternatives[i].action)
  const challenge = fieldTestFor(id)
  const next = nextPractice(
    id,
    history.filter((h) => h.independent).map((h) => h.practice),
  )
  const ready = rule.trim() && !busy && (!manual || answers.every(Boolean))
  function revise(text) {
    edit(text.slice(0, 450))
    select(['', ''])
    show(null)
  }
  async function test(e) {
    e.preventDefault()
    if (!ready) return
    wait(true)
    try {
      const choices = manual
        ? answers.map(Number)
        : await Promise.all(
            item.alternatives.map(async ({ fact }) => {
              const { choice } = await api('ai/apprentice', {
                rule: rule.trim(),
                fact,
                actions: options,
              })
              return choice === -1 ? -1 : order[choice]
            }),
          )
      const assessment = assessRule(choices)
      const run = {
        id: Date.now(),
        caseId: id,
        title: item.title,
        rule: rule.trim(),
        choices,
        matched: assessment.matched,
        manual,
        ...(attempt && { attemptId: attempt.id }),
      }
      show({ ...run, ...assessment, before: previous })
      saveLessons((old) => [run, ...old].slice(0, 60))
    } catch {
      map(true)
      notify('Prism is unavailable. Choose how your rule applies below, or retry voice and text mode.')
    } finally {
      wait(false)
    }
  }
  return (
    <section className="teach">
      <Back />
      <div className="pageHeading">
        <div>
          <div className="eyebrow">
            <GitFork /> Teach an apprentice · {item.field}
          </div>
          <h1>One rule, two outcomes</h1>
        </div>
        <a className="btn light" href={'#practice/' + id}>
          Play this case <ArrowRight />
        </a>
      </div>
      <div className="teachLayout">
        <div className="panel teachBrief">
          <div className="eyebrow">The assignment</div>
          <h3>{item.title}</h3>
          <Line text={item.opening} />
          {attempt && (
            <aside className="exam">
              <h4>Your field decision</h4>
              <Line text={attempt.selected} />
              <p>{attempt.reason}</p>
              <h4>When would you switch?</h4>
              <Line
                text={attempt.coach?.challenge || 'What change would make you choose the other action?'}
              />
            </aside>
          )}
          <h4>Your apprentice can</h4>
          {options.map((action, i) => (
            <div key={i} className="teachOption">
              <b>{i ? 'B' : 'A'}</b>
              <Line text={action} />
            </div>
          ))}
        </div>
        <form className="panel ruleEditor" onSubmit={test}>
          <div className="line between">
            <h3>What would you teach?</h3>
            <PencilLine size={22} />
          </div>
          <p>
            Give one instruction that works even when the facts change. Say when to choose each action.
          </p>
          <label htmlFor="rule">Your rule</label>
          <textarea
            id="rule"
            placeholder="If … then … otherwise …"
            maxLength={450}
            rows={3}
            disabled={busy}
            value={rule}
            onChange={(e) => revise(e.target.value)}
          />
          <div className="line between">
            <div className="line">
              {live && <Record disabled={busy} onText={revise} />}
              {id === 'delivery' && (
                <button
                  className="exampleRule"
                  type="button"
                  disabled={busy}
                  onClick={() => revise('Always send the van.')}
                >
                  Try a flawed rule
                </button>
              )}
            </div>
            <small>{rule.length}/450</small>
          </div>
          {manual &&
            item.alternatives.map(({ fact }, i) => (
              <label key={i}>
                Situation {i + 1} · {fact}
                <select
                  aria-label={'Action for situation ' + (i + 1)}
                  disabled={busy}
                  value={answers[i]}
                  onChange={(e) => {
                    select(answers.map((a, j) => (j === i ? e.target.value : a)))
                    show(null)
                  }}
                >
                  <option value="">What does your rule say?</option>
                  {order.map((j) => (
                    <option key={j} value={j}>
                      {item.alternatives[j].action}
                    </option>
                  ))}
                  <option value="-1">It doesn't say</option>
                </select>
              </label>
            ))}
          <div className="actions">
            <button className="btn primary" disabled={!ready || !!report}>
              {busy ? 'Testing both situations…' : 'Test my rule'} <GitFork size={18} />
            </button>
            {live && (
              <button
                className="exampleRule"
                type="button"
                disabled={busy}
                onClick={() => {
                  map(!manual)
                  show(null)
                  select(['', ''])
                }}
              >
                {manual ? 'Use Sarvam Prism' : 'Map actions myself'}
              </button>
            )}
          </div>
          <small>
            {manual
              ? 'Self-check · You decide what your instruction means.'
              : 'Prism reads each situation separately. It sees your rule and the options. The answer key stays on your device.'}{' '}
            Attempts are saved in My journey.
          </small>
        </form>
      </div>
      {report && (
        <section className="ruleReport" role="status" ref={resultRef}>
          <div className="line between">
            <div className="eyebrow">
              {report.manual ? 'Self-check' : 'Sarvam Prism'} ·{' '}
              {report.unresolved ? 'Clarification needed' : 'Rule tested'}
            </div>
            <strong>{report.matched} of 2 matched</strong>
          </div>
          <h3>{report.guidance}</h3>
          {report.before && (
            <details>
              <summary>Previous rule · {report.before.matched} of 2 matched</summary>
              <p>{report.before.rule}</p>
            </details>
          )}
          <div className="outcomes">
            {report.choices.map((choice, i) => {
              const { fact, action, consequence, ifMissed } = item.alternatives[i]
              const ok = choice === i
              const Icon = ok ? CheckCircle2 : choice === -1 ? CircleHelp : XCircle
              return (
                <div key={i} className={'branch ' + (ok ? 'right' : 'review')}>
                  <div className="eyebrow">
                    <Icon /> Situation {i + 1} · {ok ? 'Matches' : choice === -1 ? 'Unclear' : 'Revise'}
                  </div>
                  <Line text={fact} />
                  <h4>{report.manual ? 'Your mapping' : 'Apprentice’s action'}</h4>
                  {choice === -1 ? (
                    <p>No clear direction</p>
                  ) : (
                    <Line text={item.alternatives[choice].action} />
                  )}
                  {!ok && (
                    <>
                      {choice !== -1 && ifMissed && <Line text={ifMissed} />}
                      <h4>Recommended action</h4>
                      <Line text={action} />
                    </>
                  )}
                  <Line text={consequence} />
                </div>
              )
            })}
          </div>
          <div className="actions">
            <button
              className="btn light"
              onClick={() => {
                show(null)
                document.getElementById('rule')?.focus()
              }}
            >
              Revise my rule
            </button>
            {challenge && report.matched === 2 ? (
              <a className="btn primary" href={'#practice/' + challenge.id}>
                Field test in {challenge.field.toLowerCase()} <ArrowRight />
              </a>
            ) : (
              next && (
                <a className="btn primary" href={'#practice/' + next.id}>
                  Try it in {next.field.toLowerCase()} <ArrowRight />
                </a>
              )
            )}
          </div>
        </section>
      )}
    </section>
  )
}
