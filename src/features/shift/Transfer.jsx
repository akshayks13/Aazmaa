import { useState } from 'react'
import { ArrowRight, CheckCircle2, ArrowLeftRight } from 'lucide-react'
import { batches, checkTransfer, transferPair } from '../../../shared/shift'
import { useApp } from '../../app/context'
import { labels, names, units, lost } from './catalogue'
import { Speak } from '../../components/Speech'

export function Transfer({ record, submit, guided = false }) {
  const { ui } = useApp()
  const [answers, choose] = useState(['', ''])
  const [open, expand] = useState(false)
  const jobs = transferPair(record)
  const result = checkTransfer(record)
  const trade = jobs[0].trade
  if (!result && !submit) return null
  const instructions =
    'Find the cheapest way to keep each promise after losing one slot. How many partner batches should you prepay? Rush bookings cost double. Ask for new terms only if no plan fits.'
  function label(value) {
    return value === -1 ? ui('Request new terms') : ui('Partner batches') + ' · ' + value
  }
  return (
    <section className="panel shiftTransfer">
      <span className="eyebrow">
        <ArrowLeftRight size={16} />
        {ui('New trade, same skill')} · {ui(names[trade])}
      </span>
      <h3>{ui('Can you spot when the answer changes?')}</h3>
      {!open && !result ? (
        <>
          <p>
            {ui(
              guided
                ? 'Practise together. This round does not change the class results.'
                : 'Try two orders without hints. Both answers are saved together on this receipt.',
            )}
          </p>
          <button className="btn primary" onClick={() => expand(true)}>
            {ui('Try two new orders')} <ArrowRight />
          </button>
        </>
      ) : (
        <>
          <p>
            {ui(instructions)} <Speak text={instructions} />
          </p>
          <div className="shiftCallout">
            <strong>{ui(lost[trade])}</strong>
            <p>{ui('Only earlier bookings change between orders.')}</p>
          </div>
          <div className="shiftColumns">
            {jobs.map((job, i) => {
              const row = result?.rows[i]
              const key = i ? 'B' : 'A'
              return (
                <div className="transferCard" key={key}>
                  <strong>
                    {ui('Order')} {key}
                  </strong>
                  <dl>
                    {Object.keys(labels).map((k) => (
                      <div key={k} className={k === 'reserved' ? 'changedFact' : undefined}>
                        <dt>{ui(k === 'quantity' ? units[trade] : labels[k])}</dt>
                        <dd>{job[k]}</dd>
                      </div>
                    ))}
                  </dl>
                  {!row ? (
                    <label>
                      {ui('Book in advance')} · {key}
                      <select
                        value={answers[i]}
                        onChange={(e) => choose(answers.map((v, n) => (i === n ? e.target.value : v)))}
                      >
                        <option value="" disabled>
                          {ui('Choose a plan')}
                        </option>
                        {Array.from({ length: batches(job) + 1 }, (_, n) => (
                          <option key={n} value={n}>
                            {label(n)}
                          </option>
                        ))}
                        <option value="-1">{label(-1)}</option>
                      </select>
                    </label>
                  ) : (
                    <>
                      <p>
                        {ui('Your decision')} · {label(row.choice)}
                      </p>
                      {row.comparison && (
                        <div className="transferCosts">
                          {row.comparison.openingShort > 0 && (
                            <span>
                              {ui('First promise')} · {ui('Slots short')} ·{' '}
                              {row.comparison.openingShort}
                            </span>
                          )}
                          <span>
                            {ui('Book in advance')} · ₹{row.comparison.advance}
                          </span>
                          <span>
                            {ui('Rush booking')} · ₹{row.comparison.rush}
                          </span>
                          <strong>
                            {ui('After losing one slot')} · ₹{row.comparison.cost}
                          </strong>
                          {row.comparison.excess > 0 && (
                            <span>
                              {ui('Over budget')} · ₹{row.comparison.excess}
                            </span>
                          )}
                        </div>
                      )}
                      <div
                        className={
                          row.correct ? 'shiftCallout' : ['shiftCallout', 'shiftWarning'].join(' ')
                        }
                      >
                        <strong>
                          {ui(row.correct ? 'Correct' : 'Review needed')} · {label(row.expected)}
                        </strong>
                        <p>
                          {ui('Batches needed')} · {batches(job)}
                          <br />
                          {ui('After losing one slot')} · {row.cheapest.own} {ui('In house')} +{' '}
                          {row.cheapest.late} {ui('Later')} + {row.cheapest.partner} {ui('Partner')}
                        </p>
                        <strong>
                          {ui('Lowest cost')} · {row.cheapest.partner} × ₹{job.fee} = ₹
                          {row.cheapest.cost}
                        </strong>
                        {row.expected === -1 && (
                          <p>
                            {ui('Over budget')} · ₹{row.cheapest.cost - job.budget}
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
          {result ? (
            <div role="status" className="line">
              <CheckCircle2 />{' '}
              <strong>
                {ui(guided ? 'Guided practice' : 'Without hints')} · {result.score} / 2
              </strong>
            </div>
          ) : (
            <button
              className="btn gold"
              disabled={answers.includes('')}
              onClick={() => submit(answers.map(Number))}
            >
              {ui('Check both orders')} <ArrowRight />
            </button>
          )}
        </>
      )}
    </section>
  )
}
