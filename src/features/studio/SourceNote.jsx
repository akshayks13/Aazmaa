import { useUI } from '../../i18n/locale'
import { useState } from 'react'
import { FileScan, LoaderCircle, NotebookPen } from 'lucide-react'
import { useApp, langNames } from '../../app/context'
import { api } from '../../lib/api'

function encode(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(Error('File could not be opened.'))
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.readAsDataURL(file)
  })
}
export function SourceNote({ busy, story, append }) {
  const ui = useUI()

  const { lang } = useApp()
  const [file, pick] = useState(null)
  const [pending, wait] = useState(false)
  const [draft, edit] = useState('')
  const [source, read] = useState(null)
  const [error, report] = useState('')
  const [language, setLanguage] = useState(lang)
  const [version, reset] = useState(0)
  const voice = file?.type.startsWith('audio/')
  function change(next) {
    report('')
    read(null)
    edit('')
    if (next && (next.size > 3000000 || !next.size)) {
      pick(null)
      report('Choose a nonempty file up to 3 MB.')
    } else pick(next)
  }
  async function sample() {
    try {
      const response = await fetch('/practice-order.pdf')
      if (!response.ok) throw Error()
      reset((v) => v + 1)
      setLanguage('en')
      change(new File([await response.blob()], 'practice-order.pdf', { type: 'application/pdf' }))
    } catch {
      report('Sample unavailable. Try uploading your own redacted note.')
    }
  }
  async function extract() {
    if (!file || pending) return
    wait(true)
    report('')
    read(null)
    edit('')
    try {
      const result = await api(voice ? 'ai/dictate' : 'ai/scan', {
        type: file.type,
        data: await encode(file),
        lang: language,
      })
      read(result)
      edit(result.text)
    } catch (e) {
      report(e.message)
    } finally {
      wait(false)
    }
  }
  const length = [story.trim(), draft.trim()].filter(Boolean).join('\n').length
  return (
    <details className="sourceNote">
      <summary>
        <FileScan size={17} /> {ui('Start from a document or voice note')}
      </summary>
      <p>
        {ui(
          'Use a redacted order, receipt or field note. Your selected file goes to Sarvam only when you choose to read it. Use material you have permission to share.',
        )}
      </p>
      <label>
        {ui('One page or a voice note')}
        <input
          type="file"
          key={version}
          accept=".pdf,image/jpeg,image/png,audio/mpeg,audio/wav,audio/mp4,audio/webm,audio/ogg,.m4a,.aac"
          disabled={pending || busy}
          onChange={(e) => change(e.target.files?.[0])}
        />
      </label>
      <small>{ui('Single-page PDF, PNG, JPEG or audio up to 30 seconds · 3 MB max')}</small>
      <div className="actions">
        <button type="button" disabled={pending || busy} className="exampleRule" onClick={sample}>
          {ui('Use sample print order')}
        </button>
        <a href="/practice-order.pdf" target="_blank" rel="noreferrer">
          {ui('View sample ↗')}
        </a>
      </div>
      {file && (
        <>
          <p>
            <b>{file.name}</b>
          </p>
          {!voice && (
            <label>
              {ui('Language on the page')}
              <select
                disabled={pending || busy}
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value)
                  change(file)
                }}
              >
                {Object.entries(langNames).map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!source && (
            <button type="button" className="btn light" disabled={pending || busy} onClick={extract}>
              {pending ? (
                <>
                  <LoaderCircle className="spin" />
                  {ui('Reading source…')}
                </>
              ) : voice ? (
                ui('Transcribe with Dictate')
              ) : (
                ui('Read with Document AI')
              )}
            </button>
          )}
        </>
      )}
      {error && <p role="alert">{ui(error)}</p>}
      {source && (
        <>
          <details>
            <summary>{ui(voice ? 'Raw transcript' : 'Original extracted text')}</summary>
            <p className="sourceText">{source.raw || source.text}</p>
          </details>
          {source.degraded && (
            <p>{ui('Dictate returned the raw transcript. Check the wording yourself.')}</p>
          )}
          <label>
            {ui('Review the source')}
            <textarea rows={6} value={draft} onChange={(e) => edit(e.target.value)} />
          </label>
          <small>
            {ui('Check dates and quantities against the original. Remove personal details.')}{' '}
            {ui(length.toLocaleString())} {ui('/ 2,800 characters with your story.')}
          </small>
          <div className="actions">
            <button
              type="button"
              className="btn light"
              disabled={busy || !draft.trim() || length > 2800}
              onClick={() => {
                append(draft.trim())
                change(null)
                reset((v) => v + 1)
              }}
            >
              <NotebookPen />
              {ui('Add to story')}
            </button>
          </div>
        </>
      )}
    </details>
  )
}
