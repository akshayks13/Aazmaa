import { useState } from 'react'
import { ArrowRight, FileUp, NotebookPen } from 'lucide-react'
import { useApp } from '../../app/context'
import { api } from '../../lib/api'
import { Record, Speak } from '../../components/Speech'
import { SourceNote } from '../studio/SourceNote'
import { batches, feasible, metrics, ranges, shiftSchema, trades } from '../../../shared/shift'
import { templates, labels, prompts, names, sample } from './catalogue'

export function Builder({ publish }) {
  const { ui, live } = useApp()
  const [story, write] = useState('')
  const [draft, set] = useState({ trade: 'design', title: '' })
  const [evidence, show] = useState({})
  const [checked, review] = useState(false)
  const [busy, wait] = useState(false)
  const [error, report] = useState('')
  function change(value) {
    set(value)
    review(false)
    report('')
  }
  function edit(text) {
    write(text.slice(0, 2800))
    review(false)
    show({})
    report('')
  }
  function preset(trade) {
    change({ trade, ...templates[trade] })
    show({})
    write('')
  }
  const missing = metrics.find((k) => draft[k] == null)
  const parsed = shiftSchema.safeParse(draft)
  async function read() {
    wait(true)
    report('')
    try {
      const { evidence: facts } = await api('ai/shift', { text: story })
      // Never backfill unverified values from a previous order or the sample.
      change({
        trade: draft.trade,
        title: draft.title,
        ...Object.fromEntries(Object.entries(facts).map(([k, f]) => [k, f.value])),
      })
      show(facts)
    } catch (e) {
      report(e.message)
    } finally {
      wait(false)
    }
  }
  async function load(event) {
    const input = event.target.files[0]
    event.target.value = ''
    if (!input) return
    try {
      if (input.size > 4096) throw Error()
      change(shiftSchema.parse(JSON.parse(await input.text())))
      edit('')
    } catch {
      report('Choose a shift JSON file exported by Aazmaa.')
    }
  }
  return (
    <div className="shiftColumns">
      <section className="panel">
        <span className="eyebrow">
          <NotebookPen />
          {ui('Creator studio')}
        </span>
        <h2>{ui('Build a shift')}</h2>
        <p>
          {ui(
            'Turn a real order into a simulation. Use digits for quantities and remove personal details.',
          )}
        </p>
        <div className="actions">
          {trades.map((t) => (
            <button
              type="button"
              key={t}
              className="btn light"
              disabled={busy}
              onClick={() => preset(t)}
            >
              {ui(names[t])}
            </button>
          ))}
        </div>
        <small>{ui('Choose a sample to edit or enter your own numbers.')}</small>
        {live && (
          <>
            <SourceNote
              story={story}
              busy={busy}
              append={(s) => edit([story, s].filter(Boolean).join('\n'))}
            />
            <label>
              {ui('What happened?')}
              <textarea
                rows={5}
                value={story}
                onChange={(e) => edit(e.target.value)}
                disabled={busy}
                maxLength={2800}
              />
            </label>
            <div className="actions">
              <Record disabled={busy} onText={(s) => edit([story, s].filter(Boolean).join('\n'))} />
              <button
                type="button"
                className="btn light"
                disabled={busy}
                onClick={() => {
                  edit(ui(sample))
                  change({ trade: 'bakery', title: templates.bakery.title })
                }}
              >
                {ui('Use sample story')}
              </button>
              <button
                type="button"
                className="btn primary"
                disabled={!story.trim() || busy}
                onClick={read}
              >
                {ui(busy ? 'Thinking…' : 'Extract with Sarvam')}
              </button>
            </div>
            <small>
              {ui('Extraction replaces the numbers below. Check each quote against your story.')}
            </small>
          </>
        )}
        {missing && (
          <div className="shiftCallout">
            <strong>{ui('Next question')}</strong>
            <p>
              {ui(prompts[missing])} <Speak text={prompts[missing]} />
            </p>
            {live && (
              <small>
                {ui('Add the answer to your story and extract again, or fill the field yourself.')}
              </small>
            )}
          </div>
        )}
        <label>
          <FileUp size={16} /> {ui('Import shift')}
          <input type="file" accept=".json" disabled={busy} onChange={load} />
        </label>
        {error && <p role="alert">{ui(error)}</p>}
      </section>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault()
          if (parsed.success && checked && !busy) publish(parsed.data)
        }}
      >
        <h3>{ui('Check the order')}</h3>
        <div className="shiftFields">
          <label>
            {ui('Workshop')}
            <select
              disabled={busy}
              value={draft.trade}
              onChange={(e) => change({ ...draft, trade: e.target.value })}
            >
              {[...trades, 'design'].map((t) => (
                <option key={t} value={t}>
                  {ui(names[t])}
                </option>
              ))}
            </select>
          </label>
          <label>
            {ui('Case title')}
            <input
              required
              maxLength={64}
              disabled={busy}
              value={draft.title}
              onChange={(e) => change({ ...draft, title: e.target.value })}
            />
          </label>
          {metrics.map((k) => (
            <label key={k}>
              {ui(labels[k])}
              <input
                aria-label={ui(labels[k])}
                disabled={busy}
                required
                type="number"
                min={ranges[k][0]}
                max={ranges[k][1]}
                value={draft[k] ?? ''}
                onChange={(e) =>
                  change({ ...draft, [k]: e.target.value === '' ? undefined : e.target.valueAsNumber })
                }
              />
              {evidence[k] && <small>“{evidence[k].quote}”</small>}
            </label>
          ))}
        </div>
        <div className="shiftCallout" role="status">
          {parsed.success ? (
            <>
              <strong>
                {batches(draft)} {ui('Batches needed')} · {feasible(draft).length} {ui('Opening plans')}
              </strong>
              <p>
                {feasible(draft).length
                  ? ui('After the first promise, one slot disappears. Rush bookings cost double.')
                  : ui('No feasible opening. Reduce the order or add capacity.')}
              </p>
            </>
          ) : (
            <p>
              {ui(
                'Add a title and whole numbers. Leave at least one slot free and keep the order within 24 batches.',
              )}
            </p>
          )}
        </div>
        <label className="consent">
          <input
            type="checkbox"
            checked={checked}
            disabled={!parsed.success || busy}
            onChange={(e) => review(e.target.checked)}
          />
          {ui('I checked the title and quantities. Save these fields without the source story.')}
        </label>
        <button
          className="btn gold"
          disabled={busy || !checked || !parsed.success || !feasible(draft).length}
        >
          {ui('Save and play')} <ArrowRight />
        </button>
      </form>
    </div>
  )
}
