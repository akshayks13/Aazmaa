import { ArrowRight, CheckCircle2, Circle, Repeat2, Route, TimerReset, Printer } from 'lucide-react'
import { useApp } from '../../app/context'
import { studyPlan } from '../practice/transfer'
import { Back } from '../../components/Replay'

export function StudyPlan() {
  const { history, lessons } = useApp()
  const plan = studyPlan(history)
  const tests = history.filter((h) => h.fieldTest)
  const taught = new Set(lessons.filter((l) => !l.manual && l.matched === 2).map((l) => l.caseId)).size
  const completed = plan.filter((p) => p.latest?.independent).length
  const due = plan.filter((p) => p.dueNow)
  const focus =
    due[0] || plan.find((p) => p.ready && !p.latest) || plan.find((p) => !p.ready && !p.latest)
  const confidentMisses = history.filter((h) => h.fieldTest && h.confidence === 'Sure' && !h.ok)
  const testNext = focus?.ready || focus?.dueNow
  const target = focus ? (testNext ? focus.test : focus.recommendation.item) : null
  return (
    <section className="studyPlan">
      <Back />
      <div className="pageHeading">
        <div>
          <div className="eyebrow">
            <Route /> Skill paths
          </div>
          <h1>Take the skill somewhere new.</h1>
        </div>
        <a className="btn light" href="#progress">
          My journey <ArrowRight />
        </a>
      </div>
      <div className="studyBanner">
        <div>
          <div className="eyebrow">
            {completed} of 4 field tests solved unaided · {due.length} due
          </div>
          <h3>
            {target
              ? testNext
                ? 'Field test in ' + target.field.toLowerCase()
                : 'Start with “' + target.title + '”'
              : 'Return for a changed fact'}
          </h3>
          <p>
            Practise a decision, then try it in a different job with the options hidden. After an
            unaided solve, come back in 24 hours to try the other situation.
          </p>
        </div>
        {target && (
          <a className="btn gold" href={'#practice/' + target.id}>
            {testNext ? 'Take field test' : 'Practise now'} <ArrowRight />
          </a>
        )}
      </div>
      {confidentMisses.length > 0 && (
        <p className="note">
          You felt sure but missed a constraint in {confidentMisses[0].caseTitle}. On your next attempt,
          ask what could change your answer.
        </p>
      )}
      {(tests.length > 0 || taught > 0) && (
        <aside className="skillSummary">
          <div>
            <b>
              {tests.filter((t) => t.independent).length} / {tests.length}
            </b>
            <small>Unaided field solves</small>
          </div>
          <div>
            <b>{plan.filter((p) => p.recall).length} / 4</b>
            <small>Recall after 24h</small>
          </div>
          <div>
            <b>{taught}</b>
            <small>Cases taught both ways with Prism</small>
          </div>
          <button className="btn light" onClick={() => window.print()}>
            <Printer />
            Print progress
          </button>
        </aside>
      )}
      <div className="printHeading">
        <h2>Aazmaa · Practice report</h2>
        <p>{new Date().toLocaleDateString()} · Local exercises and latest field attempts</p>
      </div>
      <div className="pathGrid">
        {plan.map((p, i) => (
          <article className="panel" key={p.test.id}>
            <div className="line between">
              <div className="eyebrow">Path 0{i + 1}</div>
              <small>
                {p.cases.filter((c) => c.solved).length} / {p.cases.length} practised without hints
              </small>
            </div>
            <h3>{p.name}</h3>
            <p>{p.tip}</p>
            <div className="planCases">
              {p.cases.map(({ item, solved, retry }) => (
                <a key={item.id} className="rowBtn" href={'#practice/' + item.id}>
                  <span className="line">
                    {retry ? <Repeat2 /> : solved ? <CheckCircle2 /> : <Circle />}
                    {item.title}
                  </span>
                  <small>{retry ? 'Review' : item.field}</small>
                </a>
              ))}
            </div>
            <div className="exam">
              <div className="line">
                <TimerReset />
                <strong>Field test · {p.test.field}</strong>
              </div>
              {p.latest && (
                <small className="lastTest">
                  Latest ·{' '}
                  {p.latest.independent
                    ? 'Solved unaided'
                    : p.latest.ok
                      ? 'Solved with guidance'
                      : 'Review needed'}{' '}
                  · {p.latest.confidence}
                </small>
              )}
              <p>
                {p.recall
                  ? 'Both situations solved unaided at least a day apart.'
                  : p.latest?.independent
                    ? p.dueNow
                      ? 'Time to check recall with the opposite fact.'
                      : 'Next recall check ' + new Date(p.due).toLocaleString()
                    : p.latest
                      ? 'Review the decision, then try again without hints.'
                      : 'Explain your choice before seeing the outcome.'}
              </p>
              <a className="btn light" href={'#practice/' + p.test.id}>
                {p.latest ? 'Retry field test' : 'Try field test'} <ArrowRight />
              </a>
            </div>
          </article>
        ))}
      </div>
      <small>
        Practice and reviews are saved in this browser. The schedule is a practice reminder. Results
        reflect these exercises only.
      </small>
    </section>
  )
}
