import { useState } from 'react'
import {
  ArrowRight,
  Download,
  Plus,
  Check,
  RefreshCcw,
  AlertTriangle,
  CalendarClock,
  History,
  Trash2,
} from 'lucide-react'
import { useApp } from '../../app/context'
import { Back } from '../../components/Replay'
import { Speak } from '../../components/Speech'
import { useLocal } from '../../hooks/useLocal'
import { trades, inspect, batches, shiftSchema } from '../../../shared/shift'
import { names, units, templates, lost, labels } from './catalogue'
import { Builder } from './Builder'
import { Receipt } from './Receipt'
import { BudgetMeter } from './BudgetMeter'
import './shift.css'

import { Classroom } from './Classroom'
import { VoiceNote } from './VoiceNote'
import { saveBlob } from './files'

export default function Shift({ id, variant }) {
  const { ui, go, notify } = useApp()
  const [library, save] = useLocal('shifts', [])
  const [runs, remember] = useLocal('shiftRuns', [])
  const custom = library.find((c) => c.id === id)
  const selected = id || 'bakery'
  const job =
    custom?.job || (trades.includes(selected) ? { ...templates[selected], trade: selected } : null)
  function publish(job) {
    const key = crypto.randomUUID()
    const next = [{ job, id: key }, ...library]
    try {
      localStorage.setItem('az:shifts', JSON.stringify(next))
    } catch {
      return notify('This browser is out of storage. Export and remove an older case.')
    }
    save(next)
    go('shift/' + key)
  }
  if (id === 'create')
    return (
      <section className="shift">
        <Back to="shift" label="Run a shift" />
        <Builder publish={publish} />
      </section>
    )
  if (id === 'report') {
    const record = runs.find((r) => r.id === variant)
    return (
      <section className="shift">
        <Back to="progress" label="My journey" />
        {record ? (
          <Receipt
            record={record}
            submit={(answers) =>
              remember(runs.map((r) => (r.id === record.id ? { ...r, transfer: answers } : r)))
            }
            revisit={trades.includes(record.key) || library.some((c) => c.id === record.key)}
          />
        ) : (
          <p>{ui('Case unavailable on this device')}</p>
        )}
      </section>
    )
  }
  return (
    <section className="shift">
      <div className="shiftNav">
        <Back />
        <a href="#shift/create" className="btn primary">
          <Plus />
          {ui('Build a shift')}
        </a>
      </div>
      <div className="shiftMenu">
        {trades.map((t) => (
          <a key={t} aria-current={selected === t ? 'page' : undefined} href={'#shift/' + t}>
            {ui(names[t])}
          </a>
        ))}
        {library.map((c) => (
          <a key={c.id} aria-current={id === c.id ? 'page' : undefined} href={'#shift/' + c.id}>
            {c.job.title}
          </a>
        ))}
      </div>
      {job ? (
        <>
          <Play job={job} key={selected} jobKey={selected} runs={runs} remember={remember} />
          <Classroom job={job} key={selected} />
          <div className="shiftNav">
            <button
              className="btn light"
              onClick={() =>
                saveBlob(
                  JSON.stringify(shiftSchema.parse(job), null, 2),
                  'application/json',
                  'aazmaa-shift.json',
                )
              }
            >
              <Download />
              {ui('Export shift')}
            </button>
            <a href="#progress" className="btn light">
              <History />
              {ui('My journey')}
            </a>
            {custom && (
              <button
                className="btn light"
                onClick={() => {
                  if (window.confirm(ui('Remove this shift? Saved results stay in My journey.'))) {
                    save(library.filter((c) => c !== custom))
                    localStorage.removeItem('az:shift-' + id)
                    go('shift')
                  }
                }}
              >
                <Trash2 />
                {ui('Remove')}
              </button>
            )}
          </div>
        </>
      ) : (
        <p>{ui('Case unavailable on this device')}</p>
      )}
    </section>
  )
}

const start = { plan: { partner: 0, late: 0 }, checked: false }
export function Play({ job, jobKey, runs, remember, artwork }) {
  const { ui, offline } = useApp()
  const [state, write] = useLocal('shift-' + jobKey, start)
  const [result, finish] = useState(null)
  const { plan, first, checked } = state
  const known = !!first || checked
  const total = batches(job)
  const current = inspect(job, plan, first?.partner)
  const own = known ? current.available : job.slots
  const limit = first?.partner || 0
  const before = runs.find((r) => r.key === jobKey)
  function focus() {
    window.scrollTo(0, 0)
  }
  function commit(decline = false) {
    if (!first) {
      write({ ...state, first: plan })
      focus()
      return
    }
    const record = { ...state, job, key: jobKey, decline, id: crypto.randomUUID(), date: Date.now() }
    remember([record, ...runs].slice(0, 30))
    finish(record)
    write(start)
    focus()
  }
  if (result)
    return (
      <Receipt
        record={result}
        submit={(answers) => {
          const next = { ...result, transfer: answers }
          finish(next)
          remember(runs.map((r) => (r.id === result.id ? next : r)))
        }}
        previous={runs.find((r) => r.key === jobKey && r.id !== result.id)}
        retry={() => {
          finish(null)
          focus()
        }}
      />
    )
  function control(field, min, max) {
    return (
      <label className="shiftRange">
        <span>
          {ui(field === 'partner' ? 'Partner batches' : 'Later batches')}
          <b>{plan[field]}</b>
        </span>
        <input
          aria-label={ui(field === 'partner' ? 'Partner batches' : 'Later batches')}
          type="range"
          min={min}
          max={max}
          disabled={min === max}
          value={plan[field]}
          onChange={(e) => write({ ...state, plan: { ...plan, [field]: Number(e.target.value) } })}
        />
        <small>
          {min} – {max}
        </small>
      </label>
    )
  }
  return (
    <>
      <div className="shiftColumns">
        <div>
          <div className="shiftArt">
            <img src={artwork || '/art/' + job.trade + '.webp'} alt="" />
            <div>
              <span className="eyebrow">
                {ui('Run a shift')} · {first ? '02' : '01'} / 02
              </span>
              <h1>{ui(job.title)}</h1>
            </div>
          </div>
          <div className="panel shiftFacts">
            <div className="shiftNumbers">
              {[
                [units[job.trade], job.quantity],
                [labels.size, job.size],
                ['Batches needed', total],
              ].map(([name, n]) => (
                <div key={name}>
                  <b>{n}</b>
                  <small>{ui(name)}</small>
                </div>
              ))}
            </div>
            <p>
              {ui(
                'Each batch uses one slot, even if it is only partly full. Protect earlier bookings and stay within budget.',
              )}
            </p>
            <dl>
              {['slots', 'reserved', 'later', 'fee', 'budget'].map((k) => (
                <div key={k}>
                  <dt>{ui(labels[k])}</dt>
                  <dd>{k === 'reserved' && !known ? '?' : job[k]}</dd>
                </div>
              ))}
            </dl>
            {!known && (
              <button className="btn light" onClick={() => write({ ...state, checked: true })}>
                <CalendarClock />
                {ui('Check earlier bookings')}
              </button>
            )}
            {known && (
              <div className="line">
                <span>
                  {ui('Available before pickup')} · <b>{current.available}</b>
                </span>
                <Speak text={ui('Available before pickup') + ' ' + current.available} translated />
              </div>
            )}
            {!first && <VoiceNote job={job} />}
          </div>
        </div>
        <div className="panel shiftDesk">
          <div className="eyebrow">
            {first ? <AlertTriangle /> : <CalendarClock />}
            {ui(first ? 'Change of plan' : 'Your first promise')}
          </div>
          <h2>{ui(first ? 'Save the order' : 'Plan the batches')}</h2>
          {first ? (
            <div className="shiftCallout shiftWarning" role="status">
              <b>{ui(lost[job.trade])}</b> <Speak text={lost[job.trade]} />
              <p>
                {ui('Partner bookings are locked. Each new partner batch now costs double.')} · ₹
                {job.fee * 2}
              </p>
              <small>
                {ui('First promise')} · {ui('Partner batches')} {limit} · {ui('Later batches')}{' '}
                {first.late}
              </small>
            </div>
          ) : (
            <p>
              {ui(
                'Move batches to a partner or a later pickup. The rest stay with you. Partner bookings cannot be cancelled.',
              )}
            </p>
          )}
          <div className="shiftTrack" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <i
                key={i}
                className={
                  i < current.own
                    ? i >= own
                      ? 'short'
                      : 'own'
                    : i < current.own + plan.partner
                      ? 'partner'
                      : 'later'
                }
              >
                {i + 1}
              </i>
            ))}
          </div>
          <div className="shiftLegend">
            <span>
              {ui('In house')} · {current.own}
            </span>
            <span>
              {ui('Partner')} · {plan.partner}
            </span>
            <span>
              {ui('Later')} · {plan.late}
            </span>
          </div>
          {control('partner', limit, total - plan.late)}
          {control('late', 0, total - plan.partner)}
          <div className="shiftCost">
            <strong>{ui('Partner cost')}</strong>
            <b>
              ₹{current.cost} / ₹{job.budget}
            </b>
          </div>
          <BudgetMeter cost={current.cost} budget={job.budget} />
          <div className="shiftChecks" aria-live="polite">
            {!known && <span>{ui('Earlier bookings are unverified.')}</span>}
            {current.own > own && (
              <span>
                {ui('Slots short')} · {current.own - own}
              </span>
            )}
            {current.excess > 0 && (
              <span>
                {ui('Over budget')} · ₹{current.excess}
              </span>
            )}
            {current.delay > 0 && (
              <span>
                {ui('Too many later batches')} · {current.delay}
              </span>
            )}
            {known && current.ok && (
              <strong>
                <Check size={17} /> {ui('The plan fits')}
              </strong>
            )}
          </div>
          <div className="actions">
            <button
              className="btn gold"
              disabled={
                !first &&
                (known
                  ? !current.ok
                  : current.excess > 0 || current.delay > 0 || current.own > job.slots)
              }
              onClick={() => commit()}
            >
              {ui(first ? 'Submit recovery' : 'Commit plan')} <ArrowRight />
            </button>
            {first && (
              <button className="btn light" onClick={() => commit(true)}>
                {ui('Request new terms')}
              </button>
            )}
            {(first || checked || plan.partner > 0 || plan.late > 0) && (
              <button className="btn light" onClick={() => write(start)}>
                <RefreshCcw />
                {ui('Restart')}
              </button>
            )}
          </div>
          {first && (
            <small>{ui('Request new terms only if no plan can keep the original agreement.')}</small>
          )}
        </div>
      </div>
      {before && !offline && (
        <a className="rowBtn" href={'#shift/report/' + before.id}>
          {ui('Last shift receipt')} <ArrowRight />
        </a>
      )}
    </>
  )
}
