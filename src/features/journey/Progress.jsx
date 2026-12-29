import { get } from '../../hooks/useLocal'
import { ShiftHistory } from '../shift/Receipt'
import { useUI } from '../../i18n/locale'
import { fieldCases } from '../practice/fieldCases'
import { useState } from 'react'
import { History, BookOpen, ArrowRight, ChevronRight } from 'lucide-react'
import { money, longest, jobs, clock, blank } from '../../../shared/rules'
import { useApp } from '../../app/context'
import { Bill, Checkpoint } from '../../components/Replay'
import { catalogue } from '../practice/catalogue'
import { Border } from '../workshops/tables/Tailor'
function describe(h) {
  const v = h.v
  if (v.decline) return 'Order declined'
  return h.job === 0
    ? 'Cut offsets ' + v.cuts.join(' & ') + ' cm · ' + longest(v.cuts) + ' cm left in one piece'
    : h.job === 1
      ? money(v.quote) + ' · ' + (v.own ? 'Family' : 'Shop') + ' supplies envelopes'
      : v.first + ' by 5 pm' + (v.first < 120 ? ', rest by ' + clock(v.second) : '')
}
export function Progress() {
  const ui = useUI()

  const { history, go, lessons, practices } = useApp()
  const [runs] = useState(() => get('shiftRuns', []))
  const [roomRuns] = useState(() => get('roomRuns', []))
  const [detail, show] = useState()
  return (
    <section className="narrow">
      <div className="eyebrow">
        <History />
        {ui('Practice history')}
      </div>
      <h1>{ui('My journey')}</h1>
      <a className="btn light" href="#paths">
        {ui('Skill paths and reviews')} <ArrowRight />
      </a>
      <a className="btn light" href="#lab">
        {ui('Rule lab')} · {ui('Practice history')} <ArrowRight />
      </a>
      <ShiftHistory runs={runs} />
      {roomRuns.length > 0 && (
        <div className="panel teachingLog">
          <h3>{ui('Shared wedding receipts')}</h3>
          <p>
            {roomRuns.length} {ui('attempts · Saved on this device')}
          </p>
          {roomRuns.map((record) => (
            <details key={record.id}>
              <summary>
                {new Date(record.at).toLocaleString()} · {money(record.result.total)} ·{' '}
                {ui(record.result.ok ? 'Wedding ready!' : 'Revise the plan')}
              </summary>
              <Bill v={Object.assign(blank(), ...record.offers)} />
            </details>
          ))}
        </div>
      )}
      {lessons.length > 0 && (
        <div className="panel teachingLog">
          <h3>{ui('Rules you taught')}</h3>
          <p>
            {lessons.length} {ui('attempts · Saved on this device')}
          </p>
          {lessons.map((l) => (
            <details key={l.id}>
              <summary>
                {ui(l.title)} · {ui(l.matched)} {ui('of 2 matched ·')}{' '}
                {ui(l.manual ? 'Self-check' : 'Prism')}
              </summary>
              <p>{l.rule}</p>
              {[...catalogue, ...fieldCases, ...practices].some((c) => c.id === l.caseId) && (
                <a className="btn light" href={'#teach/' + l.caseId}>
                  {ui('Revise latest rule')} <ArrowRight />
                </a>
              )}
            </details>
          ))}
        </div>
      )}
      {!history.length ? (
        lessons.length || runs.length || roomRuns.length ? null : (
          <div className="panel empty">
            <BookOpen />
            <h3>{ui('Your first decision awaits')}</h3>
            <p>
              {ui('After each job, come back to review your choices and try a different approach.')}
            </p>
            <a className="btn primary" href="#workshops">
              {ui('Explore workshops')} <ArrowRight />
            </a>
          </div>
        )
      ) : (
        <>
          <p>
            {history.length} {ui(history.length === 1 ? 'attempt' : 'attempts')} ·{' '}
            {history.filter((h) => h.ok).length} {ui('successful · Stored on this device')}
          </p>
          {history.some((h) => h.practice) && (
            <div className="note">
              <b>
                {new Set(history.filter((h) => h.independent).map((h) => h.practice)).size}{' '}
                {ui('distinct cases solved without hints')}
              </b>
              <br />
              {ui(
                'An independent result requires checking the missing fact and choosing a supported action.',
              )}
            </div>
          )}
          {history.some((h) => h.team && h.ok) && (
            <a className="btn light" href="#work/2/challenge">
              {ui('Try a new bakery customer')} <ArrowRight />
            </a>
          )}
          {history.map((h, i) =>
            h.practice ? (
              <div className="panel attempt" key={h.id}>
                <button
                  className="rowBtn"
                  aria-expanded={detail === i}
                  onClick={() => show(detail === i ? null : i)}
                >
                  <span>
                    <small>
                      {new Date(h.id).toLocaleString()} · {ui(h.caseTitle)}
                    </small>
                    <strong>{ui(h.title)}</strong>
                  </span>
                  <ChevronRight />
                </button>
                {detail === i && (
                  <>
                    <p>
                      {ui(h.question || 'No decisive question recorded')} ·{' '}
                      {ui(
                        h.localMatch || h.options
                          ? 'Guided attempt'
                          : h.hints
                            ? 'Hint used'
                            : 'No hints',
                      )}
                    </p>
                    {h.reply && (
                      <p>
                        {ui('You said “')}
                        {h.reply}”.
                      </p>
                    )}{' '}
                    <p>
                      {ui('You chose “')}
                      {ui(h.selected)}”.
                    </p>
                    {h.fieldTest && (
                      <>
                        <h4>
                          {ui('Field test ·')} {ui(h.confidence)}
                        </h4>
                        <p>{h.reason}</p>
                        {h.coach && (
                          <p>
                            {ui('Coach ·')} {ui(h.coach.observation)} {ui(h.coach.challenge)}
                          </p>
                        )}
                      </>
                    )}
                    {h.correct === undefined && h.selected !== h.recommended && h.recommended && (
                      <strong>
                        {ui('Recommended action ·')} {ui(h.recommended)}
                      </strong>
                    )}
                    <p>
                      {h.fact ? (
                        <>
                          {ui(h.fact)} {ui(h.outcome)}
                        </>
                      ) : (
                        ui(h.detail)
                      )}
                    </p>
                    {h.correct === false && (
                      <div className="choiceCompare">
                        <strong>
                          {ui('Recommended action ·')} {ui(h.recommended)}
                        </strong>
                        <p>{ui(h.comparison)}</p>
                      </div>
                    )}
                    <p>{ui(h.lesson)}</p>
                    {h.fieldTest && (
                      <a className="btn light" href={'#teach/' + h.practice + '/' + h.id}>
                        {ui(
                          lessons.some((l) => l.attemptId === h.id)
                            ? 'Review your rule'
                            : 'Answer with a rule',
                        )}
                      </a>
                    )}
                    <a className="btn light" href={'#practice/' + h.practice}>
                      {ui('Try again')} <ArrowRight />
                    </a>
                  </>
                )}
              </div>
            ) : (
              <div className="panel attempt" key={h.id}>
                <button
                  className="rowBtn"
                  aria-expanded={detail === i}
                  onClick={() => show(i === detail ? null : i)}
                >
                  <span>
                    <small>
                      {new Date(h.id).toLocaleString()} · {ui(h.custom?.title || jobs[h.job])}
                    </small>
                    <strong>{ui(h.title)}</strong>
                  </span>
                  <span className="line">
                    <span className="tag">{ui(h.ok ? 'Kept' : 'Review')}</span>
                    <ChevronRight />
                  </span>
                </button>
                {detail === i && (
                  <>
                    <p>{ui(describe(h))}</p>
                    {h.job === 0 && !h.v.decline && <Border cuts={h.v.cuts} />}
                    <p>{ui(h.detail)}</p>
                    <Checkpoint attempt={h} />
                    <p>{ui(h.lesson)}</p>
                    {h.turns?.length > 0 && (
                      <p>
                        {ui('Questions asked:')} {h.turns.map((t) => t.q).join(' · ')}
                      </p>
                    )}
                    {h.note && <p>“{h.note}”</p>}
                    {h.team && <Bill v={h.v} previous={h.previous} />}
                    <button
                      className="btn light"
                      onClick={() =>
                        go(
                          h.team
                            ? 'work/0/wedding'
                            : 'work/' + h.job + (h.variant ? '/' + h.variant : ''),
                        )
                      }
                    >
                      {ui('Try again')} <ArrowRight />
                    </button>
                  </>
                )}
              </div>
            ),
          )}
        </>
      )}
    </section>
  )
}
