import { useMemo, useState } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import { useApp } from '../../app/context'
import { labels, names, units } from './catalogue'
import { classExample } from './lesson'
import { Transfer } from './Transfer'
import { Mentor } from './Mentor'
import { saveBlob } from './files'

export function ClassLesson({ job, stats }) {
  const { ui, mentor, lang } = useApp()
  const [round, change] = useState(0)
  const [transfer, submit] = useState()
  const { focus, matched, missed, budget, capacity } = stats
  const { record, orders } = useMemo(() => classExample(job, focus, round), [job, focus, round])
  const question = ui(
    {
      budget:
        'When should you ask for new terms? Compare the cheapest plan with the budget for each order.',
      capacity:
        'Both orders fit the budget. How does one more booking change the number of batches to prepay?',
      explain: 'Explain the decision to an apprentice. Which booking changes the answer, and why?',
    }[focus],
  )
  const comparison = ui('Successful first attempts that missed at least one new order')
  const counts = [
    [ui('Wrong choice between booking and renegotiating'), budget],
    [ui('Wrong number of prepaid batches'), capacity],
  ]
  function brief() {
    // Only generated example fields enter the brief. Never include the source job,
    // attempt IDs, individual responses or an instructor's free text.
    const lines = [
      ui(
        'Write a short classroom dialogue in this language. Ask for both decisions before explaining the answers. Keep the numbers unchanged.',
      ),
      question,
      ...counts.map(([name, count]) => name + ' · ' + count),
      '',
      ui(names[orders[0].job.trade]),
      ui(
        'Find the cheapest way to keep each promise after losing one slot. How many partner batches should you prepay? Rush bookings cost double. Ask for new terms only if no plan fits.',
      ),
    ]
    for (const [i, { job: sample }] of orders.entries()) {
      lines.push('', ui('Order') + ' ' + (i ? 'B' : 'A'))
      for (const [key, name] of Object.entries(labels))
        lines.push(ui(key === 'quantity' ? units[sample.trade] : name) + ' · ' + sample[key])
    }
    lines.push('', ui('Teacher answer key'))
    for (const [i, { expected, cheapest }] of orders.entries())
      lines.push(
        [
          i ? 'B' : 'A',
          expected === -1 ? ui('Request new terms') : ui('Partner batches') + ' · ' + expected,
          ui('Lowest cost') + ' · ₹' + cheapest.cost,
        ].join(' · '),
      )
    saveBlob(lines.join('\n'), 'text/plain;charset=utf-8', 'aazmaa-lesson.txt')
  }
  return (
    <div className="shiftCallout">
      <strong>{ui('What to practise next')}</strong>
      {matched > 0 && (
        <p>
          {comparison} · {missed} / {matched}
        </p>
      )}
      {budget + capacity > 0 && (
        <>
          <small>{ui('Mistakes across all completed pairs, counted per order')}</small>
          {counts.map(([name, value]) => (
            <div key={name}>
              {name} · <b>{value}</b>
            </div>
          ))}
        </>
      )}
      <p>{question}</p>
      {mentor && (
        <Mentor key={lang + orders[0].job.trade + focus} trade={orders[0].job.trade} focus={focus} />
      )}
      <Transfer guided key={round} record={{ ...record, transfer }} submit={submit} />
      <div className="actions">
        {transfer && (
          <button
            className="btn light"
            onClick={() => {
              submit(undefined)
              change(round + 1)
            }}
          >
            <RefreshCw />
            {ui('New orders')}
          </button>
        )}
        <button className="btn light" onClick={brief}>
          <Download />
          {ui('Download teaching brief')}
        </button>
      </div>
      <small>
        {ui(
          'The download contains a sample, its answer key and mistake counts. It stays on this device.',
        )}
      </small>
    </div>
  )
}
