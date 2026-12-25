import { useState } from 'react'
import {
  BookOpen,
  Headphones,
  History,
  UsersRound,
  ArrowRight,
  Clock3,
  GitFork,
  Route,
  Play,
  ChevronDown,
  Layers,
  ArrowUpRight,
  Check,
  ChevronRight,
} from 'lucide-react'
import { useApp } from './context'
import { kit } from '../features/workshops/catalogue'
import { jobs } from '../../shared/rules'
import { PracticeGrid } from '../features/practice/Practice'
import { catalogue } from '../features/practice/catalogue'
export function Help() {
  const { dialog } = useApp()
  return (
    <>
      <span className="eyebrow">How to play</span>
      <h2>One wedding, three promises</h2>
      <p>Practise a single trade below, or run the whole wedding solo or with up to three friends.</p>
      {[
        [
          Headphones,
          'Ask before you act',
          'Talk to your customer. Find out which details matter before you commit.',
        ],
        [
          UsersRound,
          'Make a promise',
          'Place the panels, quote the order and schedule the oven. Each choice changes the family’s final bill.',
        ],
        [
          History,
          'See what changed',
          'Check the receipt, recover a broken promise or rewind a decision.',
        ],
      ].map(([I, a, b]) => (
        <div className="helpItem" key={a}>
          <I />
          <div>
            <strong>{a}</strong>
            <p>{b}</p>
          </div>
        </div>
      ))}
      <button className="btn primary" onClick={() => dialog('lobby')}>
        Enter the wedding <ArrowRight />
      </button>
    </>
  )
}
export function Home() {
  const { history, dialog, go, cases, practices } = useApp()
  const [filter, setFilter] = useState('All')
  const done = jobs.map((_, i) => history.some((h) => h.job === i && h.ok && !h.custom))
  return (
    <>
      <section className="welcome">
        <div>
          <h1>Practise real decisions.</h1>
          <p>Ask the missing question. Make a decision. Teach someone when to do the opposite.</p>
        </div>
        <a className="btn light" href="#studio">
          Teach from experience <ArrowRight />
        </a>
      </section>
      <nav className="paths" aria-label="Start practising">
        <a href="#teach/delivery" className="teachLink">
          <GitFork />
          Teach an apprentice
        </a>
        <a href="#paths" className="pathLink">
          <Route />
          Skill paths
        </a>
        <a href="#practice/leadership">
          <UsersRound />
          Lead a meeting
        </a>
        <a href="#practice/family">
          <Headphones />
          Handle a difficult call
        </a>
        <a href="#practice/retail">
          <Layers />
          Run a shop
        </a>
        <a href="#work/0">
          <BookOpen />
          Learn a craft
        </a>
      </nav>
      <section className="hero">
        <div className="heroText">
          <div className="eyebrow">
            <Star />
            Featured simulation
            <span className="hair" />
          </div>
          <h1>
            The Wedding <em>Rush</em>
          </h1>
          <p>One wedding, three businesses. Can you keep every promise without breaking the budget?</p>
          <div className="heroMeta">
            <span>
              <UsersRound />
              1–4 players
            </span>
            <b />{' '}
            <span>
              <Clock3 />
              15 min
            </span>
          </div>
          <div className="actions">
            <button className="btn gold" onClick={() => dialog('lobby')}>
              Enter the wedding <ArrowRight />
            </button>
            <button className="how" onClick={() => dialog('help')}>
              <span>
                <Play size={12} fill="currentColor" />
              </span>
              How to play
            </button>
          </div>
        </div>
      </section>
      <section className="workshops">
        <div className="sectionHeading">
          <h2>Choose a workshop</h2>
          <div className="filter">
            <Layers />
            {filter === 'All' ? 'All skills' : filter}
            <ChevronDown size={15} />
            <select
              aria-label="Filter workshops"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {[
                ...new Set([
                  'All',
                  ...kit.map((k) => k.label),
                  ...catalogue.map((c) => c.field),
                  ...practices.map((c) => c.field),
                ]),
              ].map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All skills' : t}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid">
          {kit.map(({ label, icon: I, desc, duration }, i) =>
            filter === 'All' || filter === label ? (
              <a key={i} href={'#work/' + i} className={'card theme' + i}>
                <div className="cover">
                  <img src={'/workshop-' + (i + 1) + '.webp'} alt="" />
                  <span className="duration">
                    {done[i] ? (
                      <>
                        <Check />
                        Completed
                      </>
                    ) : (
                      <>
                        <Clock3 />
                        {duration} min
                      </>
                    )}
                  </span>
                </div>
                <div className="cardCopy">
                  <div className="eyebrow">
                    <I />
                    {label}
                  </div>
                  <div className="line between">
                    <h3>{jobs[i]}</h3>
                    <span className="circle">
                      <ArrowUpRight />
                    </span>
                  </div>
                  <p>{desc}</p>
                </div>
              </a>
            ) : null,
          )}
          <PracticeGrid filter={filter} />
        </div>
      </section>
      {cases.length > 0 && filter === 'All' && (
        <section className="workshops">
          <h2>Your studio cases</h2>
          {cases.map((c) => (
            <button className="rowBtn" key={c.id} onClick={() => go('work/0/' + c.id)}>
              {c.title}
              <ChevronRight />
            </button>
          ))}
        </section>
      )}
    </>
  )
}
function Star() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M12 0L14 7L12 10L10 7Z" transform={'rotate(' + i * 45 + ' 12 12)'} />
      ))}
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}
