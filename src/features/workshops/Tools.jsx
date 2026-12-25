import React, { useState, useRef, useEffect } from 'react'
import {
  Scissors,
  Minus,
  Plus,
  ArrowRight,
  LockKeyhole,
  Check,
  Send,
  MessageCircle,
  Undo2,
} from 'lucide-react'
import { customer } from './dialogue'
import { moves, longest, ready, clock, money } from '../../../shared/rules'
import { useApp, api, Speak, Record, kit, Translated } from '../../components/ui'

export function Chat({ job, scenario, turns, add, independent, hints, onHint }) {
  const { live, lang, notify } = useApp(),
    c = customer(job, lang, scenario)
  const [text, set] = useState(''),
    [busy, wait] = useState(false)
  const box = useRef()
  useEffect(() => {
    box.current.scrollTop = box.current.scrollHeight
  }, [turns, lang])
  async function ask(e, i) {
    e?.preventDefault()
    const q = i == null ? text.trim() : c.questions[i]
    if (!q || busy) return
    wait(true)
    const suggested = i != null
    if (!suggested) {
      i = c.lookup(q)
      if (live)
        try {
          i = (await api('ai/intent', { job, text: q })).index
        } catch {
          notify('Using local question matching.')
        }
    }
    add({ q, i, suggested })
    set('')
    wait(false)
  }
  return (
    <div className="panel chat">
      <img className="demoArt" alt="" src={'/workshop-' + (job + 1) + '.webp'} />
      <div className="panelTitle">
        <MessageCircle /> Customer brief
      </div>
      <div className="messages" ref={box} aria-live="polite">
        <div className="who">
          <span className="dot" />
          {kit[job].client} · Simulated customer
        </div>
        <div className="bubble">
          {scenario.opening ? <Translated text={c.opening} /> : c.opening}
          <Speak text={c.opening} />
        </div>
        {turns.map(({ q, i }, j) => (
          <React.Fragment key={j}>
            <div className="bubble mine">{q}</div>
            <div className="bubble">
              {c.answer(i)}
              <Speak text={c.answer(i)} />
            </div>
          </React.Fragment>
        ))}
        {busy && <p>Listening…</p>}
      </div>
      <div className="suggest">
        {independent && !hints ? (
          <button onClick={onHint}>Show question hints</button>
        ) : (
          c.questions.map(
            (q, i) =>
              !turns.some((t) => t.i === i) && (
                <button key={q} disabled={busy} onClick={() => ask(null, i)}>
                  {q}
                </button>
              ),
          )
        )}
      </div>
      <form className="inputBar" onSubmit={ask}>
        <Record onText={set} />
        <input
          value={text}
          onChange={(e) => set(e.target.value)}
          maxLength={380}
          placeholder="Ask the customer…"
          aria-label="Question"
        />
        <button aria-label="Send question" className="icon" disabled={!text.trim() || busy}>
          <Send />
        </button>
      </form>
      <small>
        {live
          ? 'Voice transcribed by Saaras · Review before sending'
          : independent
            ? 'Scripted practice · Type your question or reveal hints'
            : 'Scripted practice · Tap a question or type'}
      </small>
    </div>
  )
}

export function Border({ cuts }) {
  let prev = 0
  return (
    <div className="borderBar">
      {[...cuts]
        .sort((a, b) => a - b)
        .map((x, i) => {
          const item = (
            <React.Fragment key={i}>
              <div style={{ width: x - prev + '%' }}>{x - prev > 6 ? x - prev + ' cm' : ''}</div>
              <span style={{ width: '40%' }}>40 cm</span>
            </React.Fragment>
          )
          prev = x + 40
          return item
        })}
      <div style={{ width: 100 - prev + '%' }}>{100 - prev > 6 ? 100 - prev + ' cm' : ''}</div>
    </div>
  )
}
function Fabric({ cuts, pos, onMove }) {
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
            {i * 10}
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
        <span className="clothLabel">100 × 80 cm</span>
        <div className="goldBorder" />
        {cuts.map((x, i) => (
          <div key={x} className="cut" style={{ left: x + '%' }}>
            <Check /> Panel {i + 1}
          </div>
        ))}
        {onMove && (
          <div className="paper" style={{ left: pos + '%' }}>
            <span>Panel {cuts.length + 1}</span>
            <small>40 × 35 cm</small>
            <span>↔</span>
          </div>
        )}
      </div>
    </div>
  )
}
function Tailor({ value: v, set, submit, label, solo }) {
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
        <h4>Place two bag panels</h4>
        <span className="tag">{v.cuts.length} of 2 cut</span>
      </div>
      <p>Slide the pattern along the gold edge. Each cut takes 40 cm of trim.</p>
      <Fabric cuts={v.cuts} pos={pos} onMove={full || stuck ? null : change} />
      {!full && !stuck ? (
        <>
          <div className="line between strip">
            <b>Left offset · {pos} cm</b>
            <small>Ends at {pos + 40} cm</small>
          </div>
          <div className="line slide">
            <button
              aria-label="Move left"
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
              aria-label="Panel offset"
              onChange={(e) => change(+e.target.value)}
            />
            <button
              aria-label="Move right"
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
          {stuck ? 'No second panel fits. Longest unbroken edge: ' : 'Longest unbroken edge left: '}
          <b>{longest(v.cuts)} cm</b>
        </p>
      )}
      <div className="actions end">
        {solo && !v.cuts.length && (
          <button className="btn light" onClick={() => submit({ ...v, decline: true })}>
            Decline order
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
            Undo cut
          </button>
        )}
        {full || stuck ? (
          <button className="btn primary" onClick={() => submit(v)}>
            {stuck ? 'See what happened' : label} <ArrowRight />
          </button>
        ) : (
          <button className="btn primary" onClick={cut}>
            <Scissors />
            Cut panel {v.cuts.length + 1}
          </button>
        )}
      </div>
    </>
  )
}

function Printer({ value: v, set, submit, label }) {
  const cost = 2500 + (v.own ? 0 : 800)
  return (
    <>
      <h4>Quote for 200 invitations</h4>
      <p>Confirm the scope with the family, then propose a total price.</p>
      <div className="receipt">
        <div className="eyebrow">Print shop · Cost sheet</div>
        {[
          ['200 cards × ₹11', 2200],
          [v.own ? 'Envelopes from family' : '200 envelopes × ₹4', v.own ? 0 : 800],
          ['Delivery', 300],
          ['Order cost', cost],
        ].map(([item, n]) => (
          <div className="line between" key={item}>
            {item}
            <b>{money(n)}</b>
          </div>
        ))}
      </div>
      <label>
        Who provides the envelopes?
        <select value={String(v.own)} onChange={(e) => set({ ...v, own: e.target.value === 'true' })}>
          <option value="false">Our print shop</option>
          <option value="true">The family</option>
        </select>
      </label>
      <div className="line between strip">
        <b>Your quote</b>
        <strong>{money(v.quote)}</strong>
      </div>
      <input
        aria-label="Your quote"
        type="range"
        min="2400"
        max="4000"
        step="50"
        value={v.quote}
        onChange={(e) => set({ ...v, quote: +e.target.value })}
      />
      <div className="actions end">
        <button className="btn primary" onClick={() => submit(v)}>
          {label} <ArrowRight />
        </button>
      </div>
    </>
  )
}
function Baker({ value: v, set, submit, label, solo }) {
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
export function Desk({ job, ...props }) {
  const Tool = [Tailor, Printer, Baker][job],
    I = kit[job].icon
  return (
    <div className="panel desk">
      <div className="panelTitle">
        <I />
        {kit[job].tool}
      </div>
      <Tool {...props} />
    </div>
  )
}
