import { useState } from 'react'
import { Download, UsersRound } from 'lucide-react'
import { useApp } from '../../app/context'
import { reviewSlip, shiftSchema } from '../../../shared/shift'
import { saveBlob } from './files'
import { lessonFocus } from './lesson'
import { ClassLesson } from './ClassLesson'

export function Classroom({ job }) {
  const { ui, lang } = useApp()
  const [rows, show] = useState([])
  const [invalid, reject] = useState(0)
  const [busy, wait] = useState(false)
  const [error, report] = useState(false)
  const [sample, openSample] = useState(false)
  async function download() {
    report(false)
    wait(true)
    try {
      const response = await fetch('/shift-pack.html')
      if (!response.ok) throw Error()
      const html = await response.text()
      const token = '__AZ_SHIFT_DATA__'
      if (!html.includes(token)) throw Error()
      const data = encodeURIComponent(JSON.stringify({ job: shiftSchema.parse(job), lang }))
      saveBlob(html.replace(token, data), 'text/html', 'aazmaa-shift.html')
    } catch {
      report(true)
    } finally {
      wait(false)
    }
  }
  async function grade(e) {
    const files = Array.from(e.target.files)
    e.target.value = ''
    if (!files.length) return
    openSample(false)
    wait(true)
    const seen = new Map(rows.map((row) => [row.slip.id, row]))
    let accepted = 0
    for (const file of files.slice(0, 100)) {
      try {
        if (file.size > 4096) continue
        const row = reviewSlip(job, JSON.parse(await file.text()))
        const prior = seen.get(row.slip.id)
        if (prior) {
          // Accept a follow-up for the original actions once. Never overwrite a score.
          if (
            prior.assessment ||
            !row.assessment ||
            JSON.stringify(prior.slip) !== JSON.stringify({ ...row.slip, transfer: undefined })
          )
            continue
        }
        seen.set(row.slip.id, row)
        accepted++
      } catch {
        /* Invalid and mismatched files count as skipped. */
      }
    }
    reject(files.length - accepted)
    show([...seen.values()])
    wait(false)
  }
  const tested = rows.filter((r) => r.assessment)
  const stats = lessonFocus(tested)
  const counts = [
    [rows.length, 'Attempts'],
    [rows.filter((r) => r.slip.checked).length, 'Checked bookings'],
    [rows.filter((r) => r.kept).length, 'Promise kept'],
    [rows.filter((r) => r.correctRefusal).length, 'Right to renegotiate'],
  ]
  function downloadReport() {
    // Only aggregate counts and authored labels. No case titles, IDs, answers or text.
    const metrics = [
      ...counts,
      [tested.length, 'New trade, same skill'],
      [tested.filter((r) => r.assessment.score === 2).length, 'Both orders correct without hints'],
      [stats.matched, 'Successful first attempts'],
      [stats.missed, 'Successful first attempts that missed at least one new order'],
      [stats.budget, 'Wrong choice between booking and renegotiating'],
      [stats.capacity, 'Wrong number of prepaid batches'],
    ]
    const lines = metrics.map(([count, label]) => `"${ui(label).replaceAll('"', '""')}",${count}`)
    saveBlob(
      '\uFEFF' + lines.join('\r\n') + '\r\n',
      'text/csv;charset=utf-8',
      'aazmaa-classroom-report.csv',
    )
  }
  return (
    <details className="panel shiftClass">
      <summary>
        <UsersRound size={17} /> {ui('Classroom review')}
      </summary>
      <p>
        {ui(
          'Share one offline exercise. Learners return their decisions as files. Open up to 100 at a time to check them here. No names or recordings are needed.',
        )}
      </p>
      <div className="actions">
        {!rows.length && (
          <button
            className="btn light"
            disabled={busy}
            aria-expanded={sample}
            onClick={() => openSample(!sample)}
          >
            {ui('Try a sample lesson')}
          </button>
        )}
        <button className="btn gold" disabled={busy} onClick={download}>
          <Download />
          {ui('Download offline case')}
        </button>
        {error && <span role="alert">{ui('Sample unavailable. Try again.')}</span>}
      </div>
      {sample && !rows.length && (
        <>
          <p>{ui('Example class only. Try the discussion without importing any results.')}</p>
          <ClassLesson
            job={job}
            stats={{ focus: 'budget', matched: 0, missed: 0, capacity: 0, budget: 0 }}
          />
        </>
      )}
      <label>
        {ui('Open returned decisions')}
        <input disabled={busy} type="file" multiple accept=".json" onChange={grade} />
      </label>
      <small>
        {ui('For practice only. Files can be edited. Results stay on this screen until you leave.')}
      </small>
      {invalid > 0 && (
        <p role="status">
          {ui('Skipped duplicates, invalid files or other orders')} · {invalid}
        </p>
      )}
      {rows.length > 0 && (
        <>
          <button className="btn light" onClick={downloadReport}>
            <Download /> {ui('Download classroom report')}
          </button>
          <div className="shiftCallout">
            <div className="shiftNumbers">
              {counts.map(([n, label]) => (
                <div key={label}>
                  <b>{n}</b>
                  <small>{ui(label)}</small>
                </div>
              ))}
            </div>
          </div>
          {tested.length > 0 && (
            <div className="shiftCallout">
              <strong>
                {ui('New trade, same skill')} · {tested.length} / {rows.length}
              </strong>
              <p>
                {ui('Both orders correct without hints')} ·{' '}
                {tested.filter((r) => r.assessment.score === 2).length} / {tested.length}
              </p>
              <small>
                {ui('Only completed pairs count. A dash means the learner skipped the check.')}
              </small>
            </div>
          )}
          {tested.length > 0 && <ClassLesson key={tested.length} job={job} stats={stats} />}
          <div className="shiftTable">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  {[
                    'Checked bookings',
                    'First promise',
                    'Partner batches',
                    'Later batches',
                    'Partner cost',
                    'Shift receipt',
                    'Without hints',
                  ].map((x) => (
                    <th key={x}>{ui(x)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ slip, opening, kept, correctRefusal, cost, assessment }, i) => (
                  <tr key={slip.id}>
                    <td>{i + 1}</td>
                    <td>{ui(slip.checked ? 'Yes' : 'No')}</td>
                    <td>{ui(opening.ok ? 'The plan fits' : 'Review needed')}</td>
                    <td>
                      {opening.partner} → {slip.decline ? '—' : slip.plan.partner}
                    </td>
                    <td>
                      {opening.late} → {slip.decline ? '—' : slip.plan.late}
                    </td>
                    <td>₹{cost}</td>
                    <td>
                      {ui(
                        kept
                          ? 'Promise kept'
                          : correctRefusal
                            ? 'Right to renegotiate'
                            : 'Review needed',
                      )}
                    </td>
                    <td>{assessment ? assessment.score + '/2' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            className="btn light"
            onClick={() => {
              show([])
              reject(0)
            }}
          >
            {ui('Clear review')}
          </button>
        </>
      )}
    </details>
  )
}
