import { ArrowLeft } from 'lucide-react'
import { receipt, money } from '../../shared/rules'
export function Back({ to = 'home', label = 'All workshops' }) {
  return (
    <a className="back" href={'#' + to}>
      <ArrowLeft />
      {label}
    </a>
  )
}
export function Bill({ v, previous }) {
  const result = receipt(v)
  const before = previous && receipt(previous)
  return (
    <div className="receipt">
      <div className="eyebrow">Wedding receipt · Budget ₹3,700</div>
      {[
        ['Printing', v.quote],
        ['Substitute trim', result.trim],
        ['Extra pickup', result.ride],
        ['Family spends', result.total],
      ].map(([t, n]) => (
        <div className="line between" key={t}>
          {t}
          <b>{money(n)}</b>
        </div>
      ))}
      <p>
        {!result.cloth.complete
          ? 'The bag is incomplete.'
          : !result.print.ok
            ? 'Check the printing terms.'
            : !result.bake.ok
              ? 'The pickup schedule needs revision.'
              : result.total > 3700
                ? money(result.total - 3700) + ' over budget'
                : (result.trim ? 'Substitute trim accepted. ' : 'Original trim saved. ') +
                  money(3700 - result.total) +
                  ' to spare.'}
      </p>
      {before && (
        <>
          <h4>What changed</h4>
          <p>
            Previous bill {money(before.total)} ·{' '}
            {before.total === result.total
              ? 'Same spend'
              : money(Math.abs(before.total - result.total)) +
                (before.total > result.total ? ' saved' : ' extra')}
          </p>
          {previous.own !== v.own && (
            <p>
              {v.own ? 'The family supplied the envelopes.' : 'The printer supplied the envelopes.'}
            </p>
          )}
          {before.print.margin !== result.print.margin && (
            <p>
              Printer’s margin {money(before.print.margin)} → {money(result.print.margin)}
            </p>
          )}
          {before.trim !== result.trim && (
            <p>
              {result.trim
                ? 'The family accepted substitute trim.'
                : 'A new cut saved the original strip.'}
            </p>
          )}
          {before.ride !== result.ride && (
            <p>
              Extra transport {money(before.ride)} → {money(result.ride)}
            </p>
          )}
          {before.bake.ok !== result.bake.ok && (
            <p>{result.bake.ok ? 'The new pickups work.' : 'The new pickups miss the deadline.'}</p>
          )}
        </>
      )}
    </div>
  )
}

export function Checkpoint({ attempt: h }) {
  const key = [[1], h.v.own ? [3, 2] : [0, 2], [0, 1]][h.job]
  const fact = ['the extra strip', 'the printing terms', 'the serving deadline'][h.job]
  const asked = h.turns.filter((t) => key.includes(t.i))
  const early = asked.find((t) => !t.cuts)
  return (
    <p className="note">
      {early
        ? 'You checked ' + fact + ' before committing.'
        : asked.length
          ? 'You checked ' + fact + ' after cutting.'
          : 'No recorded question about ' + fact + '.'}
      {early && ' “' + early.q + '”'}
      {h.hints
        ? ' · Hints revealed'
        : early?.suggested
          ? ' · Suggested question'
          : early
            ? ' · Own question'
            : ''}
    </p>
  )
}
