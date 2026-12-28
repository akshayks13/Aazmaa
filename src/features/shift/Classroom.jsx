import { useState } from 'react'
import { Download, UsersRound } from 'lucide-react'
import { useApp } from '../../app/context'
import { reviewSlip, shiftSchema } from '../../../shared/shift'
import { saveBlob } from './files'

export function Classroom({ job }) {
  const { ui, lang } = useApp()
  const [rows, show] = useState([])
  const [invalid, reject] = useState(0)
  const [busy, wait] = useState(false)
  const [error, report] = useState(false)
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
    wait(true)
    const seen = new Set(rows.map((row) => row.slip.id))
    const append = []
    for (const file of files.slice(0, 100)) {
      try {
        if (file.size > 4096) continue
        const row = reviewSlip(job, JSON.parse(await file.text()))
        if (seen.has(row.slip.id)) continue
        seen.add(row.slip.id)
        append.push(row)
      } catch {
        /* Invalid and mismatched files count as skipped. */
      }
    }
    reject(files.length - append.length)
    show([...rows, ...append])
    wait(false)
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
        <button className="btn gold" disabled={busy} onClick={download}>
          <Download />
          {ui('Download offline case')}
        </button>
        {error && <span role="alert">{ui('Sample unavailable. Try again.')}</span>}
      </div>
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
          <div className="shiftCallout">
            <div className="shiftNumbers">
              {[
                [rows.length, 'Attempts'],
                [rows.filter((r) => r.slip.checked).length, 'Checked bookings'],
                [rows.filter((r) => r.kept).length, 'Promise kept'],
                [rows.filter((r) => r.correctRefusal).length, 'Right to renegotiate'],
              ].map(([n, label]) => (
                <div key={label}>
                  <b>{n}</b>
                  <small>{ui(label)}</small>
                </div>
              ))}
            </div>
          </div>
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
                  ].map((x) => (
                    <th key={x}>{ui(x)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ slip, opening, kept, correctRefusal, cost }, i) => (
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
