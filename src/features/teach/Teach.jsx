import { useUI } from '../../i18n/locale'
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
  const ui = useUI()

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
        <h2>{ui('Case unavailable on this device')}</h2>
      </>
    )
  const options = order.map((i) => item.alternatives[i].action)
  const challenge = fieldTestFor(id)
  const next = nextPractice(
    id,
    history.filter((h) => h.independent || (!live && h.ok)).map((h) => h.practice),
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
            <GitFork /> {ui('Teach an apprentice ·')} {ui(item.field)}
          </div>
          <h1>{ui('One rule, two outcomes')}</h1>
        </div>
        <a className="btn light" href={'#practice/' + id}>
          {ui('Play this case')} <ArrowRight />
        </a>
      </div>
      <div className="teachLayout">
        <div className="panel teachBrief">
          <div className="eyebrow">{ui('The assignment')}</div>
          <h3>{ui(item.title)}</h3>
          <Line text={item.opening} />
          {attempt && (
            <aside className="exam">
              <h4>{ui('Your field decision')}</h4>
              <Line text={attempt.selected} />
              <p>{attempt.reason}</p>
              <h4>{ui('When would you switch?')}</h4>
              <Line
                text={attempt.coach?.challenge || 'What change would make you choose the other action?'}
              />
            </aside>
          )}
          <h4>{ui('Your apprentice can')}</h4>
          {options.map((action, i) => (
            <div key={i} className="teachOption">
              <b>{ui(i ? 'B' : 'A')}</b>
              <Line text={action} />
            </div>
          ))}
        </div>
        <form className="panel ruleEditor" onSubmit={test}>
          <div className="line between">
            <h3>{ui('What would you teach?')}</h3>
            <PencilLine size={22} />
          </div>
          <p>
            {ui(
              'Give one instruction that works even when the facts change. Say when to choose each action.',
            )}
          </p>
          <label htmlFor="rule">{ui('Your rule')}</label>
          <textarea
            id="rule"
            placeholder={ui('If … then … otherwise …')}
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
                  {ui('Try a flawed rule')}
                </button>
              )}
            </div>
            <small>{rule.length}/450</small>
          </div>
          {manual &&
            item.alternatives.map(({ fact }, i) => (
              <label key={i}>
                {ui('Situation')} {i + 1} · {ui(fact)}
                <select
                  aria-label={ui('Action for situation ' + (i + 1))}
                  disabled={busy}
                  value={answers[i]}
                  onChange={(e) => {
                    select(answers.map((a, j) => (j === i ? e.target.value : a)))
                    show(null)
                  }}
                >
                  <option value="">{ui('What does your rule say?')}</option>
                  {order.map((j) => (
                    <option key={j} value={j}>
                      {ui(item.alternatives[j].action)}
                    </option>
                  ))}
                  <option value="-1">{ui("It doesn't say")}</option>
                </select>
              </label>
            ))}
          <div className="actions">
            <button className="btn primary" disabled={!ready || !!report}>
              {ui(busy ? 'Testing both situations…' : 'Test my rule')} <GitFork size={18} />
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
                {ui(manual ? 'Use Sarvam Prism' : 'Map actions myself')}
              </button>
            )}
          </div>
          <small>
            {ui(
              manual
                ? 'Self-check · You decide what your instruction means.'
                : 'Prism reads each situation separately. It sees your rule and the options. The answer key stays on your device.',
            )}{' '}
            {ui('Attempts are saved in My journey.')}
          </small>
        </form>
      </div>
      {report && (
        <section className="ruleReport" role="status" ref={resultRef}>
          <div className="line between">
            <div className="eyebrow">
              {ui(report.manual ? 'Self-check' : 'Sarvam Prism')} ·{' '}
              {ui(report.unresolved ? 'Clarification needed' : 'Rule tested')}
            </div>
            <strong>
              {ui(report.matched)} {ui('of 2 matched')}
            </strong>
          </div>
          <h3>{ui(report.guidance)}</h3>
          {report.before && (
            <details>
              <summary>
                {ui('Previous rule ·')} {ui(report.before.matched)} {ui('of 2 matched')}
              </summary>
              <p>{ui(report.before.rule)}</p>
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
                    <Icon /> {ui('Situation')} {i + 1} ·{' '}
                    {ui(ok ? 'Matches' : choice === -1 ? 'Unclear' : 'Revise')}
                  </div>
                  <Line text={fact} />
                  <h4>{ui(report.manual ? 'Your mapping' : 'Apprentice’s action')}</h4>
                  {choice === -1 ? (
                    <p>{ui('No clear direction')}</p>
                  ) : (
                    <Line text={item.alternatives[choice].action} />
                  )}
                  {!ok && (
                    <>
                      {choice !== -1 && ifMissed && <Line text={ifMissed} />}
                      <h4>{ui('Recommended action')}</h4>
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
              {ui('Revise my rule')}
            </button>
            {challenge?.id === 'radio' && (
              <a className="btn light" href="#lab">
                {ui('One rule, four jobs')} <ArrowRight />
              </a>
            )}
            {challenge && report.matched === 2 ? (
              <a className="btn primary" href={'#practice/' + challenge.id}>
                {ui('Field test in')} {ui(challenge.field.toLowerCase())} <ArrowRight />
              </a>
            ) : (
              next && (
                <a className="btn primary" href={'#practice/' + next.id}>
                  {ui('Try it in')} {ui(next.field.toLowerCase())} <ArrowRight />
                </a>
              )
            )}
          </div>
        </section>
      )}
    </section>
  )
}
