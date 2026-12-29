import { useState } from 'react'
import { ArrowRight, RotateCcw, Printer, Check, CalendarClock } from 'lucide-react'
import { useApp } from '../../app/context'
import { alternatives, outcome, feasible, batches, checkTransfer } from '../../../shared/shift'
import { Record, Speak, Translated } from '../../components/Speech'
import { api } from '../../lib/api'

import { Transfer } from './Transfer'
import { Mentor } from './Mentor'
import { lessonFocus } from './lesson'
import { saveBlob } from './files'
import { BudgetMeter } from './BudgetMeter'
export function ShiftHistory({ runs }) {
  const { ui } = useApp()
  if (!runs.length) return null
  return (
    <details className="panel teachingLog">
      <summary>
        {ui('Shift receipts')} · {runs.length}
      </summary>
      {runs.map((r) => (
        <a className="rowBtn" key={r.id} href={'#shift/report/' + r.id}>
          <span>
            {ui(r.job.title)} · {new Date(r.date).toLocaleDateString()}
          </span>
          <small>
            {ui(outcome(r).kept ? 'Promise kept' : r.decline ? 'Request new terms' : 'Review needed')}
            {r.transfer && (
              <>
                {' '}
                · {ui('Without hints')} {checkTransfer(r).score}/2
              </>
            )}
          </small>
          <ArrowRight />
        </a>
      ))}
    </details>
  )
}

export function Receipt({ record, retry, revisit, previous, submit }) {
  const { ui, live, offline, mentor, lang } = useApp()
  const { job, first, decline, checked } = record
  const { opening, recovery, kept, correctRefusal, options, cost } = outcome(record)
  const assessment = mentor && record.transfer ? checkTransfer(record) : null
  const [loss, change] = useState(1)
  const [reason, explain] = useState('')
  const [feedback, show] = useState(null)
  const [busy, wait] = useState(false)
  const [error, report] = useState('')
  const possible = loss === 1 ? options : feasible(job, first.partner, loss)
  const best = possible[0]
  const fastest = possible.find((p) => p.late === 0)
  const earlier = alternatives(job, loss).find(
    (p) => p.prepaid !== first.partner && (!best || p.cost < best.cost || (!fastest && !p.late)),
  )
  function returnSlip() {
    const { id, job, first, plan, checked, decline, transfer } = record
    saveBlob(
      JSON.stringify({ id, job, first, plan, checked, decline, transfer }),
      'application/json',
      'shift-' + id.slice(0, 8) + '.json',
    )
  }
  const verdict = kept
    ? 'Promise kept'
    : correctRefusal
      ? 'Right to renegotiate'
      : decline
        ? 'A recovery was possible'
        : 'The plan missed a constraint'
  const detail = kept
    ? 'Every batch fits the revised schedule and budget.'
    : correctRefusal
      ? 'No combination fits with your partner bookings locked.'
      : decline
        ? 'An available plan could still meet the original terms.'
        : 'Check each shortfall before you promise another pickup.'
  const old = previous && outcome(previous)
  const comparisonScale = Math.max(old?.cost || 0, cost, job.budget, 1)
  function breakdown(p) {
    return (
      <div className="shiftNumbers">
        {[
          [p.own, 'In house'],
          [p.partner, 'Partner'],
          [p.late, 'Later'],
          ['₹' + p.cost, 'Partner cost'],
        ].map(([n, label]) => (
          <div key={label}>
            <b>{n}</b>
            <small>{ui(label)}</small>
          </div>
        ))}
      </div>
    )
  }
  async function coach() {
    wait(true)
    report('')
    try {
      show(
        await api('ai/coach', {
          request: JSON.stringify(job),
          fact:
            'One slot lost after first promise. Rush fee is double. Available slots now: ' +
            recovery.available,
          asked: checked,
          decision: JSON.stringify({ first, decline, plan: decline ? null : record.plan }),
          explanation: reason,
          outcome:
            verdict +
            '. ' +
            detail +
            ' ' +
            JSON.stringify({ cost, openingFits: opening.ok, validRecoveries: options.length }),
        }),
      )
    } catch (e) {
      report(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <>
      <div className="shiftColumns">
        <section className="panel">
          <span className="eyebrow">
            {ui('Shift receipt')} · {ui(job.title)}
          </span>
          <h2>{ui(verdict)}</h2>
          <p>{ui(detail)}</p>
          <h4>
            {ui('First promise')} · {ui(opening.ok ? 'The plan fits' : 'Review needed')}
          </h4>
          {breakdown(opening)}
          {!checked && <p>{ui('Earlier bookings were not checked before the first promise.')}</p>}
          <h4>{ui('After losing one slot')}</h4>
          {decline ? (
            <p>
              {ui('Request new terms')} · {ui('Partner cost')} ₹{cost}
            </p>
          ) : (
            breakdown(recovery)
          )}
          <div className="shiftCost">
            <strong>{ui('Partner cost')}</strong>
            <b>
              ₹{cost} / ₹{job.budget}
            </b>
          </div>
          <BudgetMeter cost={cost} budget={job.budget} />
          <p>
            {ui('Batches needed')} · {batches(job)} · {ui('Available before pickup')} ·{' '}
            {recovery.available}
          </p>
          {!decline && !kept && (
            <div className="shiftChecks">
              {recovery.missing > 0 && (
                <span>
                  {ui('Slots short')} · {recovery.missing}
                </span>
              )}
              {recovery.delay > 0 && (
                <span>
                  {ui('Too many later batches')} · {recovery.delay}
                </span>
              )}
              {recovery.excess > 0 && (
                <span>
                  {ui('Over budget')} · ₹{recovery.excess}
                </span>
              )}
            </div>
          )}
          {old && (
            <div className="shiftCallout">
              <strong>
                {ui('Previous attempt')} ·{' '}
                {ui(
                  old.kept ? 'Promise kept' : previous.decline ? 'Request new terms' : 'Review needed',
                )}
              </strong>
              <p>
                {ui('Partner cost')} ₹{old.cost} → ₹{cost}
              </p>
              <div className="shiftBudgetComparison">
                <small>₹{old.cost}</small>
                <BudgetMeter cost={old.cost} budget={job.budget} scale={comparisonScale} />
              </div>
              <div className="shiftBudgetComparison">
                <small>
                  ₹{cost} · {ui(verdict)}
                </small>
                <BudgetMeter cost={cost} budget={job.budget} scale={comparisonScale} />
              </div>
            </div>
          )}
          <div className="actions">
            {retry && (
              <button className="btn gold" onClick={retry}>
                <RotateCcw />
                {ui('Replay')}
              </button>
            )}
            {revisit && (
              <a className="btn gold" href={'#shift/' + record.key}>
                {ui('Replay')} <ArrowRight />
              </a>
            )}
            <button className="btn light" onClick={() => window.print()}>
              <Printer />
              {ui('Print receipt')}
            </button>
            <button className="btn primary" onClick={returnSlip}>
              {ui('Download decisions')}
            </button>
            {!offline && (
              <a href="#shift/create" className="btn light">
                {ui('Build a shift')}
              </a>
            )}
          </div>
        </section>
        <section className="panel">
          <span className="eyebrow">
            <CalendarClock />
            {ui('Change one fact')}
          </span>
          <h2>{ui('What could still work?')}</h2>
          <label className="shiftRange">
            <span>
              {ui('Slots lost')}
              <b>{loss}</b>
            </span>
            <input
              type="range"
              aria-label={ui('Slots lost')}
              value={loss}
              onChange={(e) => change(Number(e.target.value))}
              min={0}
              max={job.slots - job.reserved}
            />
          </label>
          <p>
            {ui(
              'Keep the first partner booking fixed. Changing this slider leaves your receipt unchanged.',
            )}
          </p>
          <div aria-live="polite" className="shiftCallout">
            <strong>
              {ui('Valid recovery plans')} · {possible.length}
            </strong>
            {best ? (
              <>
                <h4>{ui('Lowest cost')}</h4>
                {breakdown(best)}
                {fastest && fastest !== best && (
                  <>
                    <h4>{ui('No later pickup')}</h4>
                    {breakdown(fastest)}
                  </>
                )}
              </>
            ) : (
              <p>{ui('No combination fits with your partner bookings locked.')}</p>
            )}
          </div>
          {earlier && (
            <div className="shiftCallout shiftWarning">
              <strong>{ui('Rewind the first promise')}</strong>
              <p>
                {ui('Book these partner batches in advance')} · {earlier.prepaid}
              </p>
              {breakdown(earlier)}
            </div>
          )}
          {possible.length > 1 && (
            <details>
              <summary>{ui('Compare all plans')}</summary>
              <div className="shiftTable">
                <table>
                  <thead>
                    <tr>
                      {['In house', 'Partner', 'Later', 'Partner cost'].map((k) => (
                        <th key={k}>{ui(k)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {possible.map((p) => (
                      <tr key={p.partner + '-' + p.late}>
                        <td>{p.own}</td>
                        <td>{p.partner}</td>
                        <td>{p.late}</td>
                        <td>₹{p.cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </section>
      </div>
      <Transfer record={record} submit={submit} />
      {assessment && (
        <Mentor
          solo
          key={record.id + lang}
          trade={assessment.rows[0].job.trade}
          focus={lessonFocus([{ assessment, kept, correctRefusal }]).focus}
        />
      )}
      {record.transfer && (
        <div className="actions">
          <button className="btn primary" onClick={returnSlip}>
            {ui('Save both results')}
          </button>
        </div>
      )}
      {live && (
        <section className="panel shiftCoach">
          <h3>{ui('Challenge my reasoning')}</h3>
          <p>
            {ui(
              'Explain the original recovery. Only the order, decisions and explanation go to the coach.',
            )}
          </p>
          <label>
            {ui('Why this decision?')}
            <textarea
              maxLength={450}
              rows={2}
              disabled={busy}
              value={reason}
              onChange={(e) => {
                explain(e.target.value)
                show(null)
              }}
            />
          </label>
          <div className="actions">
            <Record
              disabled={busy}
              onText={(s) => {
                explain(s.slice(0, 450))
                show(null)
              }}
            />
            <button className="btn primary" disabled={busy || !reason.trim()} onClick={coach}>
              {ui(busy ? 'Reviewing…' : 'Challenge my reasoning')}
            </button>
          </div>
          {error && <p role="alert">{ui(error)}</p>}
          {feedback && (
            <div className="shiftCallout" role="status">
              <strong>
                <Check size={16} /> {ui('Coach’s note')}
              </strong>
              {[feedback.observation, feedback.challenge].map((text, i) => (
                <p key={i}>
                  <Translated text={text} />
                  <Speak text={text} />
                </p>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  )
}
