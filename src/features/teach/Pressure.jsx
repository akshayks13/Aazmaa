import { useRef, useState, useEffect } from 'react'
import {
  ArrowRight,
  Check,
  Truck,
  Radio,
  Croissant,
  Printer,
  CircleHelp,
  X,
  RotateCcw,
} from 'lucide-react'
import { useApp } from '../../app/context'
import { api } from '../../lib/api'
import { useLocal } from '../../hooks/useLocal'
import { Record, Speak } from '../../components/Speech'
import { Back } from '../../components/Replay'
import { actions, jobs, newOrders, apprenticeInput, interpret, margin, markOrders } from './orders'

const icons = [Truck, Radio, Croissant, Printer]
export default function Pressure() {
  const { ui, live } = useApp()
  const [runs, save] = useLocal('pressure', [])
  const [orders, deal] = useState(() => newOrders())
  const [rule, edit] = useState('')
  const [answers, set] = useState([-1, -1, -1, -1])
  const [stage, go] = useState('rule')
  const [report, show] = useState(null)
  const [error, fail] = useState(false)
  const [previous, compare] = useState(null)
  const pending = useRef()
  const section = useRef()
  useEffect(() => () => pending.current?.abort(), [])
  useEffect(() => {
    if (stage !== 'rule') section.current?.scrollIntoView({ block: 'start' })
  }, [stage])
  const busy = stage === 'busy'
  const done = stage === 'result'
  const count = answers.filter((a) => a !== -1).length
  function revise(fresh) {
    compare(fresh ? null : report)
    if (fresh) {
      deal(newOrders())
      set([-1, -1, -1, -1])
    }
    show(null)
    fail(false)
    go('rule')
    window.scrollTo(0, 0)
  }
  async function evaluate(withPrism) {
    if (busy || count !== 4) return
    const controller = new AbortController()
    pending.current = controller
    go('busy')
    fail(false)
    const timeout = setTimeout(() => controller.abort(), 25000)
    try {
      const choices = withPrism
        ? await Promise.all(
            orders.map(async (o) => {
              const { choice } = await api(
                'ai/apprentice',
                apprenticeInput(o, rule.trim()),
                controller.signal,
              )
              return interpret(o, choice)
            }),
          )
        : null
      const own = markOrders(orders, answers)
      const apprentice = choices ? markOrders(orders, choices) : null
      const result = {
        own,
        choices,
        apprentice,
        score: own.filter(Boolean).length,
        matched: apprentice?.filter(Boolean).length ?? null,
      }
      show(result)
      save((old) =>
        [
          {
            at: Date.now(),
            score: result.score,
            matched: result.matched,
            retry: !!previous,
            unclear: choices?.filter((c) => c === -1).length || 0,
          },
          ...old,
        ].slice(0, 20),
      )
      go('result')
    } catch {
      controller.abort()
      fail(true)
      go('orders')
    } finally {
      clearTimeout(timeout)
    }
  }
  function verdict(choice, correct) {
    const Icon = choice === -1 ? CircleHelp : correct ? Check : X
    return (
      <span className={correct ? 'fit' : 'miss'}>
        <Icon size={18} />
        {ui(choice === -1 ? 'Unclear' : actions[choice])}
      </span>
    )
  }
  return (
    <section className="pressure" ref={section}>
      <Back />
      <div className="pageHeading">
        <div>
          <div className="eyebrow">
            {ui('Check capacity')} · {ui('Rule lab')}
          </div>
          <h1>{ui('One rule, four jobs')}</h1>
        </div>
        <a href="#paths" className="btn light">
          {ui('Skill paths')} <ArrowRight />
        </a>
      </div>
      {stage === 'rule' ? (
        <div className="labIntro">
          <div className="labBrief">
            <div className="line">
              {icons.map((Icon, i) => (
                <span key={i}>
                  <Icon />
                </span>
              ))}
            </div>
            <h2>{ui('What would you teach?')}</h2>
            <p>
              {ui(
                'Four teams share a problem. Some space is already reserved. When can they accept a new order without cancelling an earlier promise?',
              )}
            </p>
            <div className="labOptions">
              {actions.map((s, i) => (
                <div key={s}>
                  <b>{i ? 'B' : 'A'}</b>
                  {ui(s)}
                </div>
              ))}
            </div>
          </div>
          <div className="panel ruleEditor">
            <label htmlFor="labRule">{ui('Your rule')}</label>
            <textarea
              id="labRule"
              value={rule}
              maxLength={450}
              rows={4}
              placeholder={ui('If … then … otherwise …')}
              onChange={(e) => edit(e.target.value)}
            />
            <div className="line between">
              {live && <Record onText={(s) => edit(s.slice(0, 450))} />}
              <button className="exampleRule" onClick={() => edit(ui('Always accept the order.'))}>
                {ui('Try a flawed rule')}
              </button>
            </div>
            <div className="actions">
              <button className="btn primary" disabled={!rule.trim()} onClick={() => go('orders')}>
                {ui(previous ? 'Retry these jobs' : 'Reveal four orders')} <ArrowRight />
              </button>
            </div>
            <small>
              {ui(
                live
                  ? 'Decide first. Prism then reads your rule for each job without seeing your answers.'
                  : 'Local practice checks your decisions only. Your rule stays on this device.',
              )}
            </small>
          </div>
        </div>
      ) : (
        <>
          <div className="labScore" aria-live="polite">
            <div>
              <div className="eyebrow">{ui('Your rule')}</div>
              <p>{rule}</p>
            </div>
            <div>
              <small>{ui(done ? 'Your decisions' : 'Orders checked')}</small>
              <b>{done ? report.score : count} / 4</b>
            </div>
            {done && report.choices && (
              <div>
                <small>{ui('Apprentice')}</small>
                <b>{report.matched} / 4</b>
              </div>
            )}
          </div>
          {done && (
            <p className="labTip" role="status">
              {previous?.matched != null && report.matched != null && (
                <strong>
                  {ui('Previous rule ·')} {previous.matched}/4 → {report.matched}/4.{' '}
                </strong>
              )}
              {ui(
                'Subtract existing reservations first. An order that exactly fills the remaining space still fits.',
              )}
              {report.choices?.includes(-1) &&
                ' ' + ui('Unclear choices count as unresolved. Check the wording and try again.')}
            </p>
          )}
          <div className="labGrid">
            {orders.map((o, i) => {
              const Icon = icons[o.job],
                job = jobs[o.job],
                spare = margin(o)
              const fields = [
                ['Total capacity', o.limit],
                ['Already reserved', o.reserved],
                ['New order', o.requested],
              ]
              const reading = fields
                .map(([label, n]) => ui(label) + ' ' + n + ' ' + ui(job.unit))
                .join('. ')
              return (
                <article className="panel" key={i}>
                  <div className="line between">
                    <h3>
                      <Icon /> {ui(job.name)}
                    </h3>
                    <Speak text={reading} translated />
                  </div>
                  <div className="labMetrics">
                    {fields.map(([s, n]) => (
                      <div key={s}>
                        <small>{ui(s)}</small>
                        <b>
                          {n} <span>{ui(job.unit)}</span>
                        </b>
                      </div>
                    ))}
                  </div>
                  {done ? (
                    <div className="labResult">
                      <div className="labBar" aria-hidden="true">
                        <i style={{ width: (100 * o.reserved) / o.limit + '%' }} />
                        <i
                          style={{
                            width: (100 * Math.min(o.limit - o.reserved, o.requested)) / o.limit + '%',
                          }}
                        />
                      </div>
                      <strong>
                        {o.limit} − {o.reserved} − {o.requested} = {spare} ·{' '}
                        {ui(spare < 0 ? 'Shortfall' : spare === 0 ? 'Exact fit' : 'Space left')}
                      </strong>
                      <div>
                        {ui('You')}
                        {verdict(answers[i], report.own[i])}
                      </div>
                      {report.choices && (
                        <div>
                          {ui('Apprentice')}
                          {verdict(report.choices[i], report.apprentice[i])}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="labPick" role="group" aria-label={ui(job.name)}>
                      {actions.map((a, j) => (
                        <button
                          key={j}
                          disabled={busy}
                          aria-pressed={answers[i] === j}
                          onClick={() => set(answers.map((x, k) => (k === i ? j : x)))}
                        >
                          {answers[i] === j && <Check size={17} />}
                          {ui(a)}
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
          {error && (
            <p role="alert">
              {ui('Prism could not check the rule. Retry or check your decisions locally.')}
            </p>
          )}
          <div className="actions labActions">
            {done ? (
              <>
                <button className="btn primary" onClick={() => revise(false)}>
                  <RotateCcw />
                  {ui('Revise my rule')}
                </button>
                <button className="btn light" onClick={() => revise(true)}>
                  {ui('New orders')}
                </button>
                <a className="btn light" href="#practice/radio">
                  {ui('Field test in')} {ui('community radio')} <ArrowRight />
                </a>
              </>
            ) : (
              <>
                <button
                  className="btn primary"
                  disabled={busy || count !== 4}
                  onClick={() => evaluate(live)}
                >
                  {ui(busy ? 'Thinking…' : live ? 'Compare with my apprentice' : 'Check my decisions')}{' '}
                  <ArrowRight />
                </button>
                {error && (
                  <button className="btn light" onClick={() => evaluate(false)}>
                    {ui('Check my decisions')}
                  </button>
                )}
              </>
            )}
          </div>
        </>
      )}
      {!!runs.length && (
        <details className="labHistory">
          <summary>
            {ui('Practice history')} · {runs.length}
          </summary>
          {runs.map((r) => (
            <p key={r.at}>
              {new Date(r.at).toLocaleString()} · {ui(r.retry ? 'Retry these jobs' : 'New orders')} ·{' '}
              {ui('You')} {r.score}/4{' '}
              {r.matched != null && ' · ' + ui('Apprentice') + ' ' + r.matched + '/4'}{' '}
              {r.unclear > 0 && ' · ' + ui('Unclear') + ' ' + r.unclear}
            </p>
          ))}
        </details>
      )}
    </section>
  )
}
