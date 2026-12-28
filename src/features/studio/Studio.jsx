import { useUI } from '../../i18n/locale'
import { SourceNote } from './SourceNote'
import { useState } from 'react'
import { ArrowRight, Download, Trash2 } from 'lucide-react'
import { practiceSchema } from '../../../shared/practice'
import { api } from '../../lib/api'
import { downloadCase } from '../practice/download'
import { Record, Speak } from '../../components/Speech'
import { useApp } from '../../app/context'
import { Studio as TailoringStudio } from './TailoringStudio'
const empty = {
  title: '',
  field: '',
  opening: '',
  question: '',
  alternatives: [0, 1].map(() => ({ fact: '', action: '', consequence: '' })),
  lesson: '',
}
export default function Studio({ tailoring }) {
  const ui = useUI()

  return (
    <>
      <div className="studioTabs">
        <a aria-current={!tailoring ? 'page' : undefined} href="#studio">
          {ui('Any experience')}
        </a>
        <a aria-current={tailoring ? 'page' : undefined} href="#studio/tailoring">
          {ui('Tailoring simulator')}
        </a>
        <a href="#shift/create">{ui('Build a shift')}</a>
      </div>
      {tailoring ? <TailoringStudio /> : <Author />}
    </>
  )
}
function Author() {
  const ui = useUI()

  const { live, lang, notify, go, practices, savePractices } = useApp()
  const [draft, edit] = useState(empty),
    [story, setStory] = useState(''),
    [busy, wait] = useState(false),
    [question, ask] = useState('')
  const [reviewed, review] = useState(false)
  const [followUp, setFollowUp] = useState('')
  const [reply, answer] = useState('')

  function update(value) {
    edit(value)
    review(false)
  }
  function changeStory(text) {
    setStory(text)
    review(false)
    setFollowUp('')
    answer('')
    ask('')
  }
  async function extract() {
    wait(true)
    try {
      const context = followUp ? story + '\n' + followUp + '\n' + reply : story
      const data = await api('ai/practice', { text: context })
      if (data.clarification) {
        setStory(context)
        setFollowUp(data.clarification)
        answer('')
        ask('')
      } else {
        update(practiceSchema.parse(data.draft))
        setFollowUp('')
        answer('')
        setStory(context)
        ask('Check both variations. The second is hypothetical.')
      }
    } catch (e) {
      notify(e.message)
    } finally {
      wait(false)
    }
  }
  async function load(e) {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    try {
      if (file.size > 32000) throw Error()
      update(practiceSchema.parse(JSON.parse(await file.text())))
      setStory('')
      setFollowUp('')
      answer('')
      ask('Review the imported case before saving.')
    } catch {
      notify('Choose a valid Aazmaa case JSON file under 32 KB.')
    }
  }
  function field(key, label, i) {
    const section = i == null ? draft : draft.alternatives[i]
    function change(e) {
      const value = e.target.value
      if (i == null) update({ ...draft, [key]: value })
      else
        update({
          ...draft,
          alternatives: draft.alternatives.map((a, j) =>
            i === j ? { ...a, [key]: key === 'ifMissed' && !value.trim() ? undefined : value } : a,
          ),
        })
    }
    return (
      <label>
        {ui(label)}
        <textarea
          required={key !== 'ifMissed'}
          rows={['title', 'field'].includes(key) ? 1 : 2}
          value={section[key] ?? ''}
          maxLength={key === 'field' ? 50 : key === 'title' ? 70 : 450}
          onChange={change}
        />
      </label>
    )
  }
  function publish(e) {
    e.preventDefault()
    const valid = practiceSchema.safeParse(draft)
    if (!valid.success) return notify('Complete all fields with two different facts and actions.')
    const id = crypto.randomUUID()
    const next = [{ ...valid.data, id }, ...practices]
    try {
      localStorage.setItem('az:practices', JSON.stringify(next))
    } catch {
      return notify('This browser is out of storage. Export and remove an older case.')
    }
    savePractices(next)
    go('practice/' + id)
  }
  return (
    <section className="studio">
      <div className="eyebrow">{ui('Creator studio')}</div>
      <h1>{ui('Teach from experience')}</h1>
      <p>
        {ui(
          'Describe a decision from work or everyday life. Change one fact that would reverse your advice. A learner can play both versions.',
        )}
      </p>
      <form onSubmit={publish}>
        <div className="split">
          <div className="panel">
            <h3>{ui('1. Tell the story')}</h3>
            {live && (
              <SourceNote
                busy={busy}
                story={story}
                append={(text) => changeStory([story.trim(), text].filter(Boolean).join('\n'))}
              />
            )}
            <label htmlFor="work-story">{ui('What happened?')}</label>
            <textarea
              id="work-story"
              rows={4}
              maxLength={2800}
              placeholder={ui('A customer asked for… I nearly agreed, but first I checked…')}
              value={story}
              disabled={busy}
              onChange={(e) => changeStory(e.target.value)}
            />
            <div className="actions">
              <Record
                disabled={busy}
                onText={(s) => {
                  const combined = (story + ' ' + s).trim()
                  if (combined.length > 2800)
                    return notify('Shorten the story before adding a recording.')
                  changeStory(combined)
                }}
              />
              {live && !followUp ? (
                <button
                  type="button"
                  className="btn primary"
                  disabled={busy || !story.trim()}
                  onClick={extract}
                >
                  {ui(busy ? 'Drafting…' : 'Draft with Sarvam')}
                </button>
              ) : !live ? (
                <small>{ui('Local practice · Write the case manually or import one.')}</small>
              ) : null}
            </div>
            {followUp && (
              <div className="note">
                <b>{ui('One detail is missing')}</b>
                <p>
                  {followUp} <Speak text={followUp} />
                </p>
                <label>
                  {ui('Your answer')}
                  <textarea
                    rows={2}
                    value={reply}
                    onChange={(e) => answer(e.target.value)}
                    maxLength={650}
                  />
                </label>
                <div className="actions">
                  <Record onText={answer} disabled={busy} />
                  <button
                    type="button"
                    className="btn primary"
                    disabled={
                      !reply.trim() || busy || story.length + followUp.length + reply.length + 2 > 2800
                    }
                    onClick={extract}
                  >
                    {ui('Continue interview')}
                  </button>
                </div>
                {story.length + followUp.length + reply.length + 2 > 2800 && (
                  <p>{ui('Shorten the story to keep your full answer within 2,800 characters.')}</p>
                )}
              </div>
            )}
            {question && <p className="note">{ui(question)}</p>}
            <label>
              {ui('Import an Aazmaa case')}
              <input type="file" accept=".json,application/json" onChange={load} />
            </label>
            <small>
              {ui('Use anonymised stories. Only the reviewed case fields are saved or exported.')}
            </small>
          </div>
          <div className="panel">
            <h3>{ui('2. Set the scene')}</h3>
            {field('title', 'Case title')}
            {field('field', 'Profession or life skill')}
            {field('opening', 'Opening request for both versions')}
            {field('question', 'The question that reveals the missing fact')}
          </div>
        </div>
        <div className="split">
          {draft.alternatives.map((a, i) => (
            <div key={i} className="panel">
              <h3>{ui(i ? '4. Change one fact' : '3. Original situation')}</h3>
              {field('fact', 'Answer to the question', i)}
              {field('action', 'Best action', i)}
              {field('consequence', 'Why this works', i)}
              {field('ifMissed', 'What happens if they choose the other action? (optional)', i)}
            </div>
          ))}
        </div>
        <div className="panel">
          {field('lesson', 'What should the learner remember?')}
          {practiceSchema.safeParse(draft).success && (
            <details className="note">
              <summary>{ui('Preview what a learner will hear')}</summary>
              <p>
                {ui(draft.opening)} <Speak text={draft.opening} />
              </p>
              <p>
                {ui(draft.question)} <Speak text={draft.question} />
              </p>
              {draft.alternatives.map((variant, i) => (
                <div key={i}>
                  <strong>{ui(i ? 'Changed fact' : 'Original situation')}</strong>
                  <p>
                    {ui(variant.fact)} <Speak text={variant.fact} />
                  </p>
                  <p>
                    {ui(variant.action)} → {ui(variant.consequence)}
                  </p>
                  {variant.ifMissed && (
                    <p>
                      {ui(draft.alternatives[1 - i].action)} → {ui(variant.ifMissed)}
                    </p>
                  )}
                </div>
              ))}
              <p>
                {ui(draft.lesson)} <Speak text={draft.lesson} />
              </p>
            </details>
          )}
          <label className="consent">
            <input
              type="checkbox"
              required
              checked={reviewed}
              onChange={(e) => review(e.target.checked)}
            />
            {ui('I checked both variations and have permission to use this material.')}
          </label>
          <button className="btn primary" disabled={busy || !reviewed}>
            {ui('Save & play')} <ArrowRight />
          </button>
        </div>
      </form>
      {practices.length > 0 && (
        <p className="note">
          {ui(
            'Download a playable HTML file for a learner, or use the arrow to export editable JSON. Both include the answer key. Your story, recording and attempts stay here.',
          )}
        </p>
      )}
      {practices.map((item) => (
        <div className="rowBtn" key={item.id}>
          <a href={'#practice/' + item.id}>{ui(item.title)}</a>
          <div className="line">
            <button
              type="button"
              className="btn light"
              onClick={() => downloadCase(item, true, lang, ui)}
            >
              {ui('Play offline')}
            </button>
            <button
              type="button"
              className="icon"
              aria-label={ui('Export case')}
              onClick={() => downloadCase(item)}
            >
              <Download />
            </button>
            <button
              className="icon"
              aria-label={ui('Remove case')}
              onClick={() => {
                if (confirm('Remove this case? Practice results will remain.'))
                  savePractices(practices.filter((c) => c.id !== item.id))
              }}
            >
              <Trash2 />
            </button>
          </div>
        </div>
      ))}
    </section>
  )
}
