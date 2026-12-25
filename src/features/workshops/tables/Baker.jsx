import { LockKeyhole, Check, Plus, ArrowRight } from 'lucide-react'
import { clock, ready } from '../../../../shared/rules'
export function Baker({ value: v, set, submit, label, solo }) {
  return (
    <>
      <h4>Plan 120 cupcakes</h4>
      <p>Each batch makes 30. Allow 40 minutes in the oven and 20 to cool. Select your oven slots.</p>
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
              {clock(840 + 40 * b)}
            </span>
            <small>{b === 1 ? 'Booked earlier' : 'Ready ' + clock(ready(b))}</small>
          </button>
        ))}
      </div>
      <div className="line fields">
        <label>
          Pickup at 5 pm
          <select value={v.first} onChange={(e) => set({ ...v, first: +e.target.value })}>
            {[60, 90, 120].map((n) => (
              <option key={n} value={n}>
                {n} cupcakes
              </option>
            ))}
          </select>
        </label>
        {v.first < 120 && (
          <label>
            Last {120 - v.first} ready by
            <select value={v.second} onChange={(e) => set({ ...v, second: +e.target.value })}>
              {[1040, 1060, 1080].map((n) => (
                <option key={n} value={n}>
                  {clock(n)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="actions end">
        {solo && (
          <button className="btn light" onClick={() => submit({ ...v, decline: true })}>
            Decline order
          </button>
        )}
        <button className="btn primary" onClick={() => submit(v)}>
          {label} <ArrowRight />
        </button>
      </div>
    </>
  )
}
