import { useUI } from '../i18n/locale'
import { WorkshopGrid } from './WorkshopGrid'
import {
  CalendarClock,
  Headphones,
  History,
  UsersRound,
  ArrowRight,
  Clock3,
  GitFork,
  Route,
  Play,
  Layers,
} from 'lucide-react'
import { useApp } from './context'
export function Help() {
  const ui = useUI()

  const { dialog } = useApp()
  return (
    <>
      <span className="eyebrow">{ui('How to play')}</span>
      <h2>{ui('One wedding, three promises')}</h2>
      <p>
        {ui(
          'Practise a single trade below, or run the whole wedding solo or with up to three friends.',
        )}
      </p>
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
            <strong>{ui(a)}</strong>
            <p>{ui(b)}</p>
          </div>
        </div>
      ))}
      <button className="btn primary" onClick={() => dialog('lobby')}>
        {ui('Enter the wedding')} <ArrowRight />
      </button>
    </>
  )
}
export function Home() {
  const ui = useUI()

  const { dialog, live, invited } = useApp()
  return (
    <>
      <section className="welcome">
        <div>
          <h1>{ui('Practise real decisions.')}</h1>
          <p>
            {ui('Ask the missing question. Make a decision. Teach someone when to do the opposite.')}
          </p>
        </div>
        <a className="btn light" href="#studio">
          {ui('Teach from experience')} <ArrowRight />
        </a>
      </section>
      <nav className="paths" aria-label={ui('Start practising')}>
        <a href="#shift" className="teachLink">
          <CalendarClock />
          {ui('Run a shift')}
        </a>
        <a href="#teach/delivery">
          <GitFork />
          {ui('Teach an apprentice')}
        </a>
        <a href="#lab">
          <Layers />
          {ui('Rule lab')}
        </a>
        <a href="#paths" className="pathLink">
          <Route />
          {ui('Skill paths')}
        </a>
        {invited && !live && (
          <button className="btn light" onClick={() => dialog('access')}>
            <Headphones />
            {ui('Unlock live features')}
          </button>
        )}
        {live && (
          <a href="#practice/delivery" className="talkLink">
            <Headphones />
            {ui('Live customer practice')}
          </a>
        )}
      </nav>
      <section className="hero">
        <div className="heroText">
          <div className="eyebrow">
            <Star />
            {ui('Featured simulation')}
            <span className="hair" />
          </div>
          <h1>
            {ui('The Wedding')} <em>{ui('Rush')}</em>
          </h1>
          <p>
            {ui(
              'One wedding, three businesses. Can you keep every promise without breaking the budget?',
            )}
          </p>
          <div className="heroMeta">
            <span>
              <UsersRound />
              {ui('1–4 players')}
            </span>
            <b />{' '}
            <span>
              <Clock3 />
              {ui('15 min')}
            </span>
          </div>
          <div className="actions">
            <button className="btn gold" onClick={() => dialog('lobby')}>
              {ui('Enter the wedding')} <ArrowRight />
            </button>
            <button className="how" onClick={() => dialog('help')}>
              <span>
                <Play size={12} fill="currentColor" />
              </span>
              {ui('How to play')}
            </button>
          </div>
        </div>
      </section>
      <WorkshopGrid />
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
