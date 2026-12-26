import { useUI } from '../../i18n/locale'
import { useState, useEffect } from 'react'
import { ArrowRight, RotateCcw, BookOpen, Save } from 'lucide-react'
import {
  jobs,
  blank,
  defaults,
  judge,
  receipt,
  canFinish,
  longest,
  pickTrade,
} from '../../../shared/rules'
import { useApp } from '../../app/context'
import { useLocal } from '../../hooks/useLocal'
import { kit } from './catalogue'
import { Translated } from '../../components/Speech'
import { Back, Bill, Checkpoint } from '../../components/Replay'
import { Desk } from './Desk'
import { Chat } from './Chat'
import { Border } from './tables/Tailor'
export function Workshop({ job, variant }) {
  const ui = useUI()

  const { cases, go, saveHistory, notify } = useApp()
  const team = variant === 'wedding'
  const custom = cases.find((c) => c.id === variant)
  const independent = job === 2 && variant === 'challenge'
  const [run, write] = useLocal(team ? 'solo' : 'draft' + job + (variant || ''), {
    v: blank(),
    turns: [],
    strict: independent && Math.random() < 0.5,
  })
  const scenario = custom || {
    ...defaults,
    strict: variant === 'strict' || (independent && run.strict),
  }
  const [result, show] = useState(null),
    [reflect, setNote] = useState('')
  useEffect(() => {
    if (team) localStorage.setItem('az:soloPage', JSON.stringify('work/' + job + '/wedding'))
  }, [job, team])
  const { v, turns } = run
  const set = (v) => write({ ...run, v })
  const save = (h) => saveHistory((all) => [h, ...all].slice(0, 150))
  function submit(value) {
    const r = judge(job, value, scenario)
    if (value.decline && job === 2)
      Object.assign(r, {
        ok: scenario.strict,
        title: scenario.strict ? 'You protected your promise' : 'A missed opportunity',
        detail: scenario.strict
          ? 'You cannot make 120 by five with a booked slot.'
          : 'Two pickups could have worked. Check the guest arrival times.',
      })
    if (value.decline && job === 0) {
      const possible = canFinish([], scenario.trim)
      Object.assign(r, {
        ok: !possible,
        title: possible ? 'The order could work' : 'Good catch before cutting',
        detail:
          'Two 40 cm panels and a ' +
          scenario.trim +
          ' cm keepsake need ' +
          (80 + scenario.trim) +
          ' cm. You have 100 cm.',
      })
    }
    if (custom) r.lesson = custom.lesson
    const h = {
      ...r,
      job,
      v: value,
      turns,
      variant,
      hints: run.hints,
      custom: custom ? { title: custom.title } : undefined,
      team: team && job === 2,
      id: Date.now(),
    }
    if (team && job === 2) {
      h.previous = run.previous
      h.ok = receipt(value).ok
      h.title = h.ok ? 'Wedding on budget' : 'Wedding needs revision'
    }
    save(h)
    show(h)
    window.scrollTo(0, 0)
  }
  function attemptAgain(reset = false) {
    const rewind = job === 0 ? { cuts: v.cuts.slice(0, Math.max(0, (result?.firstLost || 1) - 1)) } : {}
    write({
      ...run,
      previous: final && result ? v : run.previous,
      ...(reset
        ? { v: team ? { ...v, ...pickTrade(job, blank()) } : blank(), turns: [] }
        : { v: { ...v, ...rewind }, turns }),
    })
    show(null)
    setNote('')
  }
  function next() {
    if (team && job === 2) localStorage.removeItem('az:soloPage')
    write(
      team && job < 2
        ? { ...run, v, turns: [] }
        : { v: blank(), turns: [], strict: independent && Math.random() < 0.5 },
    )
    go(
      team && job < 2
        ? 'work/' + (job + 1) + '/wedding'
        : team
          ? 'progress'
          : job === 2
            ? independent || scenario.strict
              ? 'progress'
              : 'work/2/challenge'
            : 'work/' + (job + 1),
    )
  }
  const final = team && job === 2,
    bill = receipt(v),
    j = kit[job]
  if (variant && !team && !custom && !independent && variant !== 'strict')
    return (
      <>
        <Back />
        <h2>{ui('Case no longer available')}</h2>
      </>
    )
  const advance =
    !team || (job === 0 && result?.complete) || (job === 1 && result?.ok) || (final && bill.ok)
  return (
    <div className={'theme' + job}>
      <Back />
      <div className="pageHeading">
        <div>
          <div className="eyebrow">
            {ui(
              team
                ? 'The Wedding Rush · ' + (job + 1) + ' / 3'
                : custom
                  ? 'Studio case'
                  : independent || scenario.strict
                    ? 'New customer · Try without hints'
                    : ui(j.label) + ' ' + ui('workshop'),
            )}
          </div>
          <h1>{ui(custom?.title || jobs[job])}</h1>
        </div>
        {!result && (
          <button className="btn light" onClick={() => attemptAgain(true)}>
            <RotateCcw />
            {ui('Reset job')}
          </button>
        )}
      </div>
      {team && (
        <div className="stepList">
          {jobs.map((k, i) => (
            <span key={i} className={i === job ? 'on' : ''}>
              {i + 1}. {ui(k)}
            </span>
          ))}
          <b>
            {ui('Budget ₹3,700')}
            {ui(
              job === 1
                ? ' · Trim ' + (longest(v.cuts) < 20 ? '₹200' : '₹0') + ' · Second pickup ₹300'
                : job === 2
                  ? ' · Second pickup ₹300'
                  : '',
            )}
          </b>
        </div>
      )}
      {!result ? (
        <div className="split">
          <Chat
            job={job}
            scenario={scenario}
            independent={independent}
            hints={run.hints}
            onHint={() => write({ ...run, hints: true })}
            turns={turns}
            add={(turn) =>
              write((old) => ({
                ...old,
                turns: [...old.turns, { ...turn, cuts: job === 0 ? old.v.cuts.length : 0 }],
              }))
            }
          />
          <Desk
            job={job}
            value={v}
            set={set}
            submit={submit}
            scenario={scenario}
            solo={!team}
            label={['Finish bag', 'Send quote', 'Promise pickup'][job]}
          />
        </div>
      ) : (
        <div className="split">
          <div className="panel outcome">
            <span className="eyebrow">
              {ui(final ? 'Wedding outcome' : result.ok ? 'Promise kept' : 'Decision replay')}
            </span>
            <h2>
              {ui(final ? (bill.ok ? 'A wedding on budget' : 'Time to renegotiate') : result.title)}
            </h2>
            <p>{ui(result.detail)}</p>
            {job === 0 && !result.v.decline && (
              <>
                <h4>{ui('Your layout')}</h4>
                <Border cuts={v.cuts} />
                {result.firstLost > 0 && !result.ok && (
                  <p>
                    {ui('Cut')} {ui(result.firstLost)}{' '}
                    {ui('was the first point where the original order became impossible.')}
                  </p>
                )}
                {scenario.trim <= 20 && (
                  <>
                    <h4>{ui(result.ok ? 'Compare a split edge' : 'An alternative layout')}</h4>
                    <Border cuts={result.ok ? [10, 50] : [0, 40]} />
                    <p>
                      {ui(
                        result.ok
                          ? 'This example leaves two 10 cm scraps. The printer needs ' +
                              scenario.trim +
                              ' cm in one piece.'
                          : 'Starting at 0 cm and 40 cm leaves one 20 cm strip for the printer.',
                      )}
                    </p>
                  </>
                )}
                {team && !result.ok && result.complete && (
                  <p>
                    {ui('Proceed only if you accept ₹200 for substitute trim on the family’s behalf.')}
                  </p>
                )}
              </>
            )}
            {final && <Bill v={v} previous={result.previous} />}
            {final && !bill.ok && (
              <div className="actions">
                <button
                  className="btn light"
                  onClick={() => {
                    write({ v, previous: v, turns: [] })
                    go('work/1/wedding')
                  }}
                >
                  {ui('Adjust quote')}
                </button>
                <button
                  className="btn light"
                  onClick={() => {
                    write({ v: { ...v, cuts: [] }, previous: v, turns: [] })
                    go('work/0/wedding')
                  }}
                >
                  {ui('Revisit cut')}
                </button>
              </div>
            )}
            <div className="actions">
              <button className="btn light" onClick={() => attemptAgain()}>
                <RotateCcw />
                {ui('Rewind')}
              </button>
              {advance && (
                <button className="btn primary" onClick={next}>
                  {ui(
                    team && job === 0 && !result.ok
                      ? 'Accept substitute'
                      : final
                        ? 'Finish wedding'
                        : job === 2
                          ? independent || scenario.strict
                            ? 'Finish'
                            : 'Try a new order'
                          : 'Next workshop',
                  )}{' '}
                  <ArrowRight />
                </button>
              )}
            </div>
          </div>
          <div className="panel">
            <div className="panelTitle">
              <BookOpen />
              {ui(custom ? 'Creator’s explanation' : 'Workshop notes · Fictional case')}
            </div>
            <Checkpoint attempt={result} />
            <p className="tip">
              <Translated text={result.lesson} />
            </p>
            {custom?.audio && (
              <>
                <p>{ui('Practitioner’s original clip')}</p>
                <audio src={custom.audio} controls />
              </>
            )}
            <label>
              {ui('What would you check next time?')}
              <textarea rows={3} value={reflect} onChange={(e) => setNote(e.target.value)} />
            </label>
            <button
              className="btn light"
              disabled={!reflect.trim()}
              onClick={() => {
                saveHistory((hs) => hs.map((h) => (h.id === result.id ? { ...h, note: reflect } : h)))
                notify('Saved in My journey')
              }}
            >
              <Save />
              {ui('Save reflection')}
            </button>
            {result.turns.length > 0 && (
              <details>
                <summary>{ui('Your questions')}</summary>
                {turns.map((t, i) => (
                  <p key={i}>{t.q}</p>
                ))}
              </details>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
