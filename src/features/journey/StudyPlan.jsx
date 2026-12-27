import { useUI } from '../../i18n/locale'
import { ArrowRight, CheckCircle2, Circle, Repeat2, Route, TimerReset, Printer } from 'lucide-react'
import { useApp } from '../../app/context'
import { studyPlan } from '../practice/transfer'
import { Back } from '../../components/Replay'

export function StudyPlan() {
  const ui = useUI()

  const { history, lessons, live } = useApp()
  const plan = studyPlan(history, Date.now(), { guided: !live })
  const tests = history.filter((h) => h.fieldTest)
  const taught = new Set(lessons.filter((l) => !l.manual && l.matched === 2).map((l) => l.caseId)).size
  const completed = plan.filter((p) => p.latest?.independent).length
  const due = plan.filter((p) => p.dueNow)
  const focus =
    due.find((p) => p.rebuild) ||
    due[0] ||
    plan.find((p) => p.ready && !p.latest) ||
    plan.find((p) => !p.ready && !p.latest)
  const confidentMisses = plan.filter((p) => p.rebuild).map((p) => p.test)
  const testNext = !focus?.rebuild && (focus?.ready || focus?.dueNow)
  const target = focus ? (testNext ? focus.test : focus.recommendation.item) : null
  return (
    <section className="studyPlan">
      <Back />
      <div className="pageHeading">
        <div>
          <div className="eyebrow">
            <Route /> {ui('Skill paths')}
          </div>
          <h1>{ui('Take the skill somewhere new.')}</h1>
        </div>
        <a className="btn light" href="#progress">
          {ui('My journey')} <ArrowRight />
        </a>
      </div>
      <div className="studyBanner">
        <div>
          <div className="eyebrow">
            {ui(completed)} {ui('of 4 field tests solved unaided ·')} {due.length} {ui('due')}
          </div>
          <h3>
            {ui(
              target
                ? testNext
                  ? ui('Field test in') + ' ' + ui(target.field.toLowerCase())
                  : ui('Start with') + ' “' + ui(target.title) + '”'
                : 'Return for a changed fact',
            )}
          </h3>
          <p>
            {ui(
              live
                ? 'Practise a decision, then try it in a different job with the options hidden. After an unaided solve, come back in 24 hours to try the other situation.'
                : 'Local mode · Guided attempt. Ask a question, then reveal the actions.',
            )}
          </p>
        </div>
        {target && (
          <a className="btn gold" href={'#practice/' + target.id}>
            {ui(testNext ? 'Take field test' : 'Practise now')} <ArrowRight />
          </a>
        )}
      </div>
      {confidentMisses.length > 0 && (
        <p className="note">
          {ui('You felt sure but missed a constraint in')} {ui(confidentMisses[0].title)}
          {ui('. On your next attempt, ask what could change your answer.')}
        </p>
      )}
      {(tests.length > 0 || taught > 0) && (
        <aside className="skillSummary">
          <div>
            <b>
              {tests.filter((t) => t.independent).length} / {tests.length}
            </b>
            <small>{ui('Unaided field solves')}</small>
          </div>
          <div>
            <b>{plan.filter((p) => p.recall).length} / 4</b>
            <small>{ui('Recall after 24h')}</small>
          </div>
          <div>
            <b>{ui(taught)}</b>
            <small>{ui('Cases taught both ways with Prism')}</small>
          </div>
          <button className="btn light" onClick={() => window.print()}>
            <Printer />
            {ui('Print progress')}
          </button>
        </aside>
      )}
      <div className="printHeading">
        <h2>{ui('Aazmaa · Practice report')}</h2>
        <p>
          {new Date().toLocaleDateString()} {ui('· Local exercises and latest field attempts')}
        </p>
      </div>
      <div className="pathGrid">
        {plan.map((p, i) => (
          <article className="panel" key={p.test.id}>
            <div className="line between">
              <div className="eyebrow">
                {ui('Path 0')}
                {i + 1}
              </div>
              <small>
                {p.cases.filter((c) => c.solved).length} / {p.cases.length}{' '}
                {ui('practised without hints')}
              </small>
            </div>
            <h3>{ui(p.name)}</h3>
            <p>{ui(p.tip)}</p>
            <div className="planCases">
              {p.cases.map(({ item, solved, guidedPass, retry }) => (
                <a key={item.id} className="rowBtn" href={'#practice/' + item.id}>
                  <span className="line">
                    {retry ? <Repeat2 /> : solved || guidedPass ? <CheckCircle2 /> : <Circle />}
                    {ui(item.title)}
                  </span>
                  <small>
                    {ui(retry ? 'Review' : guidedPass ? 'Solved with guidance' : item.field)}
                  </small>
                </a>
              ))}
            </div>
            <div className="exam">
              <div className="line">
                <TimerReset />
                <strong>
                  {ui('Field test ·')} {ui(p.test.field)}
                </strong>
              </div>
              {p.latest && (
                <small className="lastTest">
                  {ui('Latest ·')}{' '}
                  {ui(
                    p.latest.independent
                      ? 'Solved unaided'
                      : p.latest.ok
                        ? 'Solved with guidance'
                        : 'Review needed',
                  )}{' '}
                  · {ui(p.latest.confidence)}
                </small>
              )}
              <p>
                {ui(
                  p.recall
                    ? 'Both situations solved unaided at least a day apart.'
                    : p.latest?.independent
                      ? p.dueNow
                        ? 'Time to check recall with the opposite fact.'
                        : ui('Next recall check') + ' ' + new Date(p.due).toLocaleString()
                      : !live && p.latest?.ok
                        ? 'Return for a changed fact'
                        : p.latest
                          ? 'Review the decision, then try again without hints.'
                          : 'Explain your choice before seeing the outcome.',
                )}
              </p>
              <a className="btn light" href={'#practice/' + p.test.id}>
                {ui(p.latest ? 'Retry field test' : 'Try field test')} <ArrowRight />
              </a>
            </div>
          </article>
        ))}
      </div>
      <small>
        {ui(
          'Practice and reviews are saved in this browser. The schedule is a practice reminder. Results reflect these exercises only.',
        )}
      </small>
    </section>
  )
}
