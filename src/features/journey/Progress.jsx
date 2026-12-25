import { fieldCases } from '../practice/fieldCases'
import { useState } from 'react'
import { History, BookOpen, ArrowRight, ChevronRight } from 'lucide-react'
import { money, longest, jobs, clock } from '../../../shared/rules'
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
  const { history, go, lessons, practices } = useApp()
  const [detail, show] = useState()
  return (
    <section className="narrow">
      <div className="eyebrow">
        <History />
        Practice history
      </div>
      <h1>My journey</h1>
      <a className="btn light" href="#paths">
        Skill paths and reviews <ArrowRight />
      </a>
      {lessons.length > 0 && (
        <div className="panel teachingLog">
          <h3>Rules you taught</h3>
          <p>{lessons.length} attempts · Saved on this device</p>
          {lessons.map((l) => (
            <details key={l.id}>
              <summary>
                {l.title} · {l.matched} of 2 matched · {l.manual ? 'Self-check' : 'Prism'}
              </summary>
              <p>{l.rule}</p>
              {[...catalogue, ...fieldCases, ...practices].some((c) => c.id === l.caseId) && (
                <a className="btn light" href={'#teach/' + l.caseId}>
                  Revise latest rule <ArrowRight />
                </a>
              )}
            </details>
          ))}
        </div>
      )}
      {!history.length ? (
        lessons.length ? null : (
          <div className="panel empty">
            <BookOpen />
            <h3>Your first decision awaits</h3>
            <p>After each job, come back to review your choices and try a different approach.</p>
            <a className="btn primary" href="#home">
              Explore workshops <ArrowRight />
            </a>
          </div>
        )
      ) : (
        <>
          <p>
            {history.length} {history.length === 1 ? 'attempt' : 'attempts'} ·{' '}
            {history.filter((h) => h.ok).length} successful · Stored on this device
          </p>
          {history.some((h) => h.practice) && (
            <div className="note">
              <b>
                {new Set(history.filter((h) => h.independent).map((h) => h.practice)).size} distinct
                cases solved without hints
              </b>
              <br />
              An independent result requires checking the missing fact and choosing a supported action.
            </div>
          )}
          {history.some((h) => h.team && h.ok) && (
            <a className="btn light" href="#work/2/challenge">
              Try a new bakery customer <ArrowRight />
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
                      {new Date(h.id).toLocaleString()} · {h.caseTitle}
                    </small>
                    <strong>{h.title}</strong>
                  </span>
                  <ChevronRight />
                </button>
                {detail === i && (
                  <>
                    <p>
                      {h.question || 'No decisive question recorded'} ·{' '}
                      {h.hints ? 'Hint used' : 'No hints'}
                    </p>
                    {h.reply && <p>You said “{h.reply}”.</p>} <p>You chose “{h.selected}”.</p>
                    {h.fieldTest && (
                      <>
                        <h4>Field test · {h.confidence}</h4>
                        <p>{h.reason}</p>
                        {h.coach && (
                          <p>
                            Coach · {h.coach.observation} {h.coach.challenge}
                          </p>
                        )}
                      </>
                    )}
                    {h.correct === undefined && h.selected !== h.recommended && h.recommended && (
                      <strong>Recommended action · {h.recommended}</strong>
                    )}
                    <p>{h.detail}</p>
                    {h.correct === false && (
                      <div className="choiceCompare">
                        <strong>Recommended action · {h.recommended}</strong>
                        <p>{h.comparison}</p>
                      </div>
                    )}
                    <p>{h.lesson}</p>
                    {h.fieldTest && (
                      <a className="btn light" href={'#teach/' + h.practice + '/' + h.id}>
                        {lessons.some((l) => l.attemptId === h.id)
                          ? 'Review your rule'
                          : 'Answer with a rule'}
                      </a>
                    )}
                    <a className="btn light" href={'#practice/' + h.practice}>
                      Try again <ArrowRight />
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
                      {new Date(h.id).toLocaleString()} · {h.custom?.title || jobs[h.job]}
                    </small>
                    <strong>{h.title}</strong>
                  </span>
                  <span className="line">
                    <span className="tag">{h.ok ? 'Kept' : 'Review'}</span>
                    <ChevronRight />
                  </span>
                </button>
                {detail === i && (
                  <>
                    <p>{describe(h)}</p>
                    {h.job === 0 && !h.v.decline && <Border cuts={h.v.cuts} />}
                    <p>{h.detail}</p>
                    <Checkpoint attempt={h} />
                    <p>{h.lesson}</p>
                    {h.turns?.length > 0 && (
                      <p>Questions asked: {h.turns.map((t) => t.q).join(' · ')}</p>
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
                      Try again <ArrowRight />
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
