import { useUI } from '../../../i18n/locale'
import { ArrowRight } from 'lucide-react'
import { money } from '../../../../shared/rules'
export function Printer({ value: v, set, submit, label }) {
  const ui = useUI()

  const cost = 2500 + (v.own ? 0 : 800)
  return (
    <>
      <h4>{ui('Quote for 200 invitations')}</h4>
      <p>{ui('Confirm the scope with the family, then propose a total price.')}</p>
      <div className="receipt">
        <div className="eyebrow">{ui('Print shop · Cost sheet')}</div>
        {[
          ['200 cards × ₹11', 2200],
          [v.own ? 'Envelopes from family' : '200 envelopes × ₹4', v.own ? 0 : 800],
          ['Delivery', 300],
          ['Order cost', cost],
        ].map(([item, n]) => (
          <div className="line between" key={item}>
            {ui(item)}
            <b>{money(n)}</b>
          </div>
        ))}
      </div>
      <label>
        {ui('Who provides the envelopes?')}
        <select value={String(v.own)} onChange={(e) => set({ ...v, own: e.target.value === 'true' })}>
          <option value="false">{ui('Our print shop')}</option>
          <option value="true">{ui('The family')}</option>
        </select>
      </label>
      <div className="line between strip">
        <b>{ui('Your quote')}</b>
        <strong>{money(v.quote)}</strong>
      </div>
      <input
        aria-label={ui('Your quote')}
        type="range"
        min="2400"
        max="4000"
        step="50"
        value={v.quote}
        onChange={(e) => set({ ...v, quote: +e.target.value })}
      />
      <div className="actions end">
        <button className="btn primary" onClick={() => submit(v)}>
          {ui(label)} <ArrowRight />
        </button>
      </div>
    </>
  )
}
