import { useUI } from '../../i18n/locale'
import { verifiedStrip } from '../../../shared/strip'
import { useState } from 'react'
import { PenLine, Trash2, ArrowRight } from 'lucide-react'
import { canFinish, moves } from '../../../shared/rules'
import { useApp } from '../../app/context'
import { api } from '../../lib/api'
import { Record } from '../../components/Speech'
export function Studio() {
  const ui = useUI()

  const { live, notify, cases, saveCases, go } = useApp()
  const [draft, edit] = useState({ title: '', opening: '', lesson: '', trim: 20, story: '' })
  const [busy, wait] = useState(false),
    [question, ask] = useState('What would make you change your mind about the first cut?')
  const [reviewed, review] = useState(false)
  const field = (k, v) => {
    review(false)
    edit((old) => ({ ...old, [k]: v }))
  }
  async function extract() {
    wait(true)
    review(false)
    try {
      const c = await api('ai/draft', { text: draft.story })
      edit((old) => ({
        ...old,
        title: c.title || '',
        opening: c.opening || '',
        lesson: c.lesson || '',
        trim: verifiedStrip(old.story, c.trim),
      }))
      ask(c.question || 'Check the strip length against the original story.')
    } catch (e) {
      notify(e.message)
    } finally {
      wait(false)
    }
  }
  const missing = draft.trim == null
  const possible = missing ? [] : moves([]).filter((i) => canFinish([i], +draft.trim))
  function publish(e) {
    e.preventDefault()
    if (missing || !reviewed || busy) return
    if (!draft.title.trim() || !draft.lesson.trim() || !draft.opening.trim())
      return notify('Fill in the three case fields.')
    const id = Date.now().toString()
    const c = { ...draft, trim: +draft.trim, id }
    try {
      localStorage.setItem('az:cases', JSON.stringify([c, ...cases]))
    } catch {
      return notify('Local storage is full. Remove the recording or an old case first.')
    }
    saveCases((old) => [c, ...old])
    go('work/0/' + id)
  }
  return (
    <section className="studio">
      <div className="eyebrow">
        <PenLine />
        {ui('Creator studio')}
      </div>
      <h1>{ui('Teach from experience')}</h1>
      <p>
        {ui(
          'Turn a story into a private Katra challenge. Change one rule and test which cuts still work.',
        )}
      </p>
      <form className="split" onSubmit={publish}>
        <div className="panel">
          <h3>{ui('1. Tell the story')}</h3>
          <p>
            {ui(
              'Think of a time you had to save a border for another use. What did the customer ask? What did you notice?',
            )}
          </p>
          <textarea
            rows="5"
            disabled={busy}
            value={draft.story}
            placeholder={ui('Describe a job in your own language…')}
            onChange={(e) => field('story', e.target.value)}
          />
          <div className="actions">
            <Record disabled={busy} onText={(text) => field('story', draft.story + ' ' + text)} />
            {live ? (
              <button
                type="button"
                disabled={busy || !draft.story}
                className="btn light"
                onClick={extract}
              >
                {ui(busy ? 'Drafting…' : 'Draft with Sarvam')}
              </button>
            ) : (
              <small>{ui('Local mode · Fill the case below manually.')}</small>
            )}
          </div>
          <p className="note">{ui(question)}</p>
          <h3>{ui('2. Set the constraint')}</h3>
          <p>{ui('Two 40 cm panels. One 100 cm border. How much unbroken trim must remain?')}</p>
          <label>
            {ui('Extra strip ·')} {ui(missing ? 'Set the length' : draft.trim + ' cm')}
            <input
              type="range"
              min={5}
              max={35}
              value={draft.trim ?? 20}
              onChange={(e) => field('trim', +e.target.value)}
            />
          </label>
          {missing ? (
            <div role="alert">
              {ui('We couldn’t verify the strip length. Check the story and move the slider, or')}
              <button type="button" className="btn light" onClick={() => field('trim', 20)}>
                {ui('Use 20 cm')}
              </button>
            </div>
          ) : (
            <p className="note" role="status">
              {ui(
                possible.length
                  ? possible.length +
                      ' of 61 first cuts can work. Example offset: ' +
                      possible[0] +
                      ' cm.'
                  : 'The job needs ' +
                      (80 + Number(draft.trim)) +
                      ' cm. This exercise will test whether learners decline before cutting.',
              )}
            </p>
          )}
        </div>
        <div className="panel">
          <h3>{ui('3. Review the case')}</h3>
          <label>
            {ui('Title')}
            <input
              required
              value={draft.title}
              maxLength={64}
              onChange={(e) => field('title', e.target.value)}
              placeholder={ui('The keepsake bag')}
            />
          </label>
          <label>
            {ui('Customer’s opening request')}
            <textarea
              required
              rows={3}
              maxLength={450}
              value={draft.opening}
              onChange={(e) => field('opening', e.target.value)}
              placeholder={ui('Make a bag with this sari. Keep the border.')}
            />
          </label>
          <label>
            {ui('Explanation after the decision')}
            <textarea
              required
              rows={4}
              value={draft.lesson}
              maxLength={950}
              onChange={(e) => field('lesson', e.target.value)}
              placeholder={ui('Before cutting, I always…')}
            />
          </label>
          <label>
            {ui('Optional recording of the explanation')}
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => {
                const file = e.target.files[0]
                if (!file) return
                if (!file.type.startsWith('audio/') || file.size > 800000) {
                  e.target.value = ''
                  return notify('Choose an audio file smaller than 800 KB.')
                }
                const reader = new FileReader()
                reader.onload = () => field('audio', reader.result)
                reader.readAsDataURL(file)
              }}
            />
          </label>
          {draft.audio && (
            <>
              <audio src={draft.audio} controls />
              <button type="button" onClick={() => field('audio', null)}>
                {ui('Remove recording')}
              </button>
            </>
          )}
          <label className="consent">
            <input
              type="checkbox"
              checked={reviewed}
              onChange={(e) => review(e.target.checked)}
              disabled={busy || missing}
              required
            />
            {ui('I reviewed this story, the two bordered faces and the extra')}{' '}
            {ui(missing ? '' : draft.trim + ' cm ')}
            {ui('strip. I have permission to use this material.')}
          </label>
          <button
            className="btn primary"
            disabled={busy || missing || !reviewed || draft.trim < 5 || draft.trim > 35}
          >
            {ui('Save & play')} <ArrowRight />
          </button>
          <p>
            <small>{ui('Saved in this browser. Use fictional or anonymised details.')}</small>
          </p>
        </div>
      </form>
      {cases.map((c) => (
        <div className="rowBtn" key={c.id}>
          <a href={'#work/0/' + c.id}>{ui(c.title)}</a>
          <button
            className="icon"
            aria-label={ui('Remove case')}
            onClick={() => {
              if (confirm('Remove this case? Existing practice results will remain.'))
                saveCases((old) => old.filter((x) => x.id !== c.id))
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
    </section>
  )
}
