import { useUI } from '../../../i18n/locale'
import { LockKeyhole, Check, Plus, ArrowRight } from 'lucide-react'
import { clock, ready } from '../../../../shared/rules'
export function Baker({ value: v, set, submit, label, solo }) {
  const ui = useUI()

  return (
    <>
      <h4>{ui('Plan 120 cupcakes')}</h4>
      <p>
        {ui(
          'Each batch makes 30. Allow 40 minutes in the oven and 20 to cool. Select your oven slots.',
        )}
      </p>
      <div className="oven">
        {[0, 1, 2, 3, 4].map((b) => (
          <button
            key={b}
            disabled={b === 1}
            aria-pressed={v.batches.includes(b)}
            onClick={() =>
              set({
                ...v,
                batches: v.batches.includes(b) ? v.batches.filter((i) => i !== b) : [...v.batches, b],
              })
            }
          >
            <span>
              {b === 1 ? <LockKeyhole /> : v.batches.includes(b) ? <Check /> : <Plus />}
              {ui(clock(840 + 40 * b))}
            </span>
            <small>{ui(b === 1 ? 'Booked earlier' : 'Ready ' + clock(ready(b)))}</small>
          </button>
        ))}
      </div>
      <div className="line fields">
        <label>
          {ui('Pickup at 5 pm')}
          <select value={v.first} onChange={(e) => set({ ...v, first: +e.target.value })}>
            {[60, 90, 120].map((n) => (
              <option key={n} value={n}>
                {n} {ui('cupcakes')}
              </option>
            ))}
          </select>
        </label>
        {v.first < 120 && (
          <label>
            {ui('Last')} {ui(120 - v.first)} {ui('ready by')}
            <select value={v.second} onChange={(e) => set({ ...v, second: +e.target.value })}>
              {[1040, 1060, 1080].map((n) => (
                <option key={n} value={n}>
                  {ui(clock(n))}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="actions end">
        {solo && (
          <button className="btn light" onClick={() => submit({ ...v, decline: true })}>
            {ui('Decline order')}
          </button>
        )}
        <button className="btn primary" onClick={() => submit(v)}>
          {ui(label)} <ArrowRight />
        </button>
      </div>
    </>
  )
}
