import { useUI } from '../../../i18n/locale'
import React, { useRef, useState } from 'react'
import { ArrowRight, Scissors, Minus, Plus, Check, Undo2 } from 'lucide-react'
import { moves, longest } from '../../../../shared/rules'
export function Border({ cuts }) {
  const ui = useUI()

  let prev = 0
  return (
    <div className="borderBar">
      {[...cuts]
        .sort((a, b) => a - b)
        .map((x, i) => {
          const item = (
            <React.Fragment key={i}>
              <div style={{ width: x - prev + '%' }}>{ui(x - prev > 6 ? x - prev + ' cm' : '')}</div>
              <span style={{ width: '40%' }}>{ui('40 cm')}</span>
            </React.Fragment>
          )
          prev = x + 40
          return item
        })}
      <div style={{ width: 100 - prev + '%' }}>{ui(100 - prev > 6 ? 100 - prev + ' cm' : '')}</div>
    </div>
  )
}
function Fabric({ cuts, pos, onMove }) {
  const ui = useUI()

  const ref = useRef()
  function drag(e) {
    if (!onMove) return
    const r = ref.current.getBoundingClientRect()
    onMove(Math.round(((e.clientX - r.left) / r.width) * 100 - 20))
  }
  return (
    <div className="fabricArea">
      <div className="ruler">
        {Array.from({ length: 11 }, (_, i) => (
          <span key={i} style={{ left: 10 * i + '%' }}>
            {ui(i * 10)}
          </span>
        ))}
      </div>
      <div
        className="fabric"
        ref={ref}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e)
        }}
      >
        <span className="clothLabel">{ui('100 × 80 cm')}</span>
        <div className="goldBorder" />
        {cuts.map((x, i) => (
          <div key={x} className="cut" style={{ left: x + '%' }}>
            <Check /> {ui('Panel')} {i + 1}
          </div>
        ))}
        {onMove && (
          <div className="paper" style={{ left: pos + '%' }}>
            <span>
              {ui('Panel')} {ui(cuts.length + 1)}
            </span>
            <small>{ui('40 × 35 cm')}</small>
            <span>↔</span>
          </div>
        )}
      </div>
    </div>
  )
}
export function Tailor({ value: v, set, submit, label, solo }) {
  const ui = useUI()

  const [raw, change] = useState(10)
  const legal = moves(v.cuts)
  const pos = legal.reduce((p, x) => (Math.abs(x - raw) < Math.abs(p - raw) ? x : p), legal[0])
  const full = v.cuts.length === 2,
    stuck = legal.length === 0 && !full
  function cut() {
    const cuts = [...v.cuts, pos]
    set({ ...v, cuts })
    change(moves(cuts)[0] ?? 0)
  }
  return (
    <>
      <div className="line between">
        <h4>{ui('Place two bag panels')}</h4>
        <span className="tag">
          {v.cuts.length} {ui('of 2 cut')}
        </span>
      </div>
      <p>{ui('Slide the pattern along the gold edge. Each cut takes 40 cm of trim.')}</p>
      <Fabric cuts={v.cuts} pos={pos} onMove={full || stuck ? null : change} />
      {!full && !stuck ? (
        <>
          <div className="line between strip">
            <b>
              {ui('Left offset ·')} {ui(pos)} {ui('cm')}
            </b>
            <small>
              {ui('Ends at')} {pos + 40} {ui('cm')}
            </small>
          </div>
          <div className="line slide">
            <button
              aria-label={ui('Move left')}
              className="icon"
              disabled={pos === legal[0]}
              onClick={() => change(legal[legal.indexOf(pos) - 1])}
            >
              <Minus />
            </button>
            <input
              type="range"
              min="0"
              max="60"
              value={pos}
              aria-label={ui('Panel offset')}
              onChange={(e) => change(+e.target.value)}
            />
            <button
              aria-label={ui('Move right')}
              className="icon"
              disabled={pos === legal.at(-1)}
              onClick={() => change(legal[legal.indexOf(pos) + 1])}
            >
              <Plus />
            </button>
          </div>
        </>
      ) : (
        <p className="note">
          {ui(stuck ? 'No second panel fits. Longest unbroken edge: ' : 'Longest unbroken edge left: ')}
          <b>
            {ui(longest(v.cuts))} {ui('cm')}
          </b>
        </p>
      )}
      <div className="actions end">
        {solo && !v.cuts.length && (
          <button className="btn light" onClick={() => submit({ ...v, decline: true })}>
            {ui('Decline order')}
          </button>
        )}
        {v.cuts.length > 0 && (
          <button
            className="btn light"
            onClick={() => {
              change(v.cuts.at(-1))
              set({ ...v, cuts: v.cuts.slice(0, -1) })
            }}
          >
            <Undo2 />
            {ui('Undo cut')}
          </button>
        )}
        {full || stuck ? (
          <button className="btn primary" onClick={() => submit(v)}>
            {ui(stuck ? 'See what happened' : label)} <ArrowRight />
          </button>
        ) : (
          <button className="btn primary" onClick={cut}>
            <Scissors />
            {ui('Cut panel')} {ui(v.cuts.length + 1)}
          </button>
        )}
      </div>
    </>
  )
}
