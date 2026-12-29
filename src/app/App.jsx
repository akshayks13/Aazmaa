import { useMessages } from '../i18n/locale'
import { StudyPlan } from '../features/journey/StudyPlan'
import { Component, lazy, Suspense, useState, useEffect, useRef, useCallback } from 'react'
import { House, Compass, BookOpen, Layers, Globe2, ChevronDown, Check, CircleHelp } from 'lucide-react'
import { AppCtx, langNames, useApp } from './context'
import { api, apiOrigin } from '../lib/api'
import { useLocal } from '../hooks/useLocal'
import { Modal } from '../components/Modal'
import { jobs } from '../../shared/rules'
import { Workshop } from '../features/workshops/Workshop'
import { Progress } from '../features/journey/Progress'
import { Practice } from '../features/practice/Practice'
import { Lobby } from '../features/rooms/Lobby'
import { Teach } from '../features/teach/Teach'
import { Home, Help, WorkshopCatalogue } from './Home'

const Shift = lazy(() => import('../features/shift/Shift'))
const Studio = lazy(() => import('../features/studio/Studio'))
const Room = lazy(() => import('../features/rooms/Room'))
const Pressure = lazy(() => import('../features/teach/Pressure'))
class RouteBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    const { ui, children } = this.props
    if (!this.state.failed) return children
    return (
      <div className="panel" role="alert">
        <p>{ui('This page could not load. Try again or return to workshops.')}</p>
        <div className="actions">
          <button className="btn primary" onClick={() => location.reload()}>
            {ui('Try again')}
          </button>
          <a className="btn light" href="#workshops">
            {ui('All workshops')}
          </a>
        </div>
      </div>
    )
  }
}
export function App() {
  const [lang, setLang] = useLocal('lang', 'en'),
    [lessons, saveLessons] = useLocal('lessons', []),
    [history, saveHistory] = useLocal('history', []),
    [practices, savePractices] = useLocal('practices', []),
    [cases, saveCases] = useLocal('cases', []),
    [name, setName] = useLocal('name', 'Apprentice')
  const [invited, setInvited] = useState(false)
  const [voiceAvailable, setVoiceAvailable] = useState(true)
  const [connection, changeConnection] = useState('')
  const [attempt, reconnect] = useState(0)
  const [agent, setAgent] = useState(null)
  const [mentor, setMentor] = useState(false)
  const [calling, setCalling] = useState(false)
  const [live, setLive] = useState(false),
    [toast, pop] = useState(''),
    [modal, dialog] = useState(null)
  const [page, pageSet] = useState(() => location.hash.slice(1) || 'home')
  const timer = useRef()
  const [route, id, variant] = page.split('/')
  function notify(msg) {
    pop(msg)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => pop(''), 4800)
  }
  const go = useCallback((target) => {
    dialog(null)
    location.hash = target
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    let next, slow
    const delays = apiOrigin ? [2500, 5000, 10000, 15000, 20000, 25000] : []
    function limited() {
      setLive(false)
      setVoiceAvailable(false)
      setAgent(null)
      changeConnection('limited')
    }
    async function connect() {
      try {
        const v = await api(
          'status',
          {},
          AbortSignal.any([controller.signal, AbortSignal.timeout(18000)]),
        )
        if (controller.signal.aborted) return
        clearTimeout(slow)
        if (v.limited) return limited()
        setInvited(v.invited)
        setLive(v.live)
        setVoiceAvailable(v.voice !== false)
        setAgent(v.agent)
        setMentor(!!v.mentor)
        changeConnection('')
      } catch {
        if (controller.signal.aborted) return
        if (delays.length) next = setTimeout(connect, delays.shift())
        else {
          clearTimeout(slow)
          changeConnection('offline')
        }
      }
    }
    if (apiOrigin) slow = setTimeout(() => changeConnection('pending'), 1200)
    connect()
    window.addEventListener('demo-limit', limited)
    return () => {
      window.removeEventListener('demo-limit', limited)
      controller.abort()
      clearTimeout(next)
      clearTimeout(slow)
    }
  }, [attempt])
  useEffect(() => {
    function change() {
      pageSet(location.hash.slice(1) || 'home')
      dialog(null)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const { ui, languageUnavailable } = useMessages(lang)
  const state = {
    ui,
    agent,
    mentor: live && mentor,
    invited,
    voiceAvailable,
    calling,
    setCalling,
    lessons,
    saveLessons,
    practices,
    savePractices,
    lang,
    live,
    name,
    history,
    saveHistory,
    cases,
    saveCases,
    notify,
    dialog,
    go,
  }
  const tabs = [
    ['home', 'Home', House],
    ['workshops', 'Workshops', Compass],
    ['progress', 'My journey', BookOpen],
    ['studio', 'Creator studio', Layers],
  ]
  const currentTab = tabs.some(([key]) => key === route)
    ? route
    : ['work', 'paths', 'shift', 'lab', 'teach', 'practice', 'room', 'join'].includes(route)
      ? 'workshops'
      : 'home'
  return (
    <AppCtx.Provider value={state}>
      <header className="bar">
        <div className="wrap barInner">
          <a className="brand" href="#home">
            <img width="40" height="40" alt="" src="/mark.svg" />
            {ui('Aazmaa')}
          </a>
          <nav>
            {tabs.map(([k, l, I]) => (
              <a aria-current={currentTab === k ? 'page' : undefined} href={'#' + k} key={k}>
                <I />
                {ui(l)}
              </a>
            ))}
          </nav>
          <div className="line headActions">
            <button className="lang" onClick={() => dialog('lang')}>
              <Globe2 />
              {ui(langNames[lang])}
              <ChevronDown size={15} />
            </button>
            <span className="divider" />
            <button className="avatar" title={ui('Profile')} onClick={() => dialog('profile')}>
              {name.slice(0, 1).toUpperCase()}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap" key={page}>
        {languageUnavailable && (
          <div className="line between connectionNote" role="status">
            <span>{ui('Translation unavailable.')}</span>
            <button className="btn light" onClick={() => location.reload()}>
              {ui('Try again')}
            </button>
          </div>
        )}
        {connection && (
          <div role="status" className="line between connectionNote">
            <span>
              {connection === 'pending'
                ? ui('Local practice') + ' · ' + ui('Connecting…')
                : ui(
                    connection === 'limited'
                      ? 'Live request limit reached. Continue in local practice or try again later.'
                      : 'Server unreachable. Using local practice.',
                  )}
            </span>
            {connection !== 'pending' && (
              <button
                className="btn light"
                onClick={() => {
                  changeConnection('pending')
                  reconnect((n) => n + 1)
                }}
              >
                {ui('Try again')}
              </button>
            )}
          </div>
        )}
        <RouteBoundary key={page} ui={ui}>
          <Suspense fallback={<p role="status">{ui('Thinking…')}</p>}>
            {route === 'work' && jobs[id] ? (
              <Workshop job={Number(id)} variant={variant} />
            ) : route === 'workshops' ? (
              <WorkshopCatalogue />
            ) : route === 'paths' ? (
              <StudyPlan />
            ) : route === 'progress' ? (
              <Progress />
            ) : route === 'studio' ? (
              <Studio tailoring={id === 'tailoring'} />
            ) : route === 'shift' ? (
              <Shift id={id} variant={variant} />
            ) : route === 'lab' ? (
              <Pressure />
            ) : route === 'teach' ? (
              <Teach id={id} attemptId={variant} />
            ) : route === 'practice' ? (
              <Practice id={id} />
            ) : route === 'room' ? (
              <Room code={id} />
            ) : route === 'join' ? (
              <Lobby initial={id} />
            ) : (
              <Home />
            )}
          </Suspense>
        </RouteBoundary>
      </main>
      <footer className="wrap line between">
        <span>{ui('Built with Sarvam AI')}</span>
        {invited && (
          <button disabled={calling} onClick={() => dialog('access')}>
            {ui(live ? 'End live access' : 'Unlock live features')}
          </button>
        )}
        <button onClick={() => dialog('lang')}>
          <i className={live ? 'status live' : 'status'} />
          {ui(live ? 'Sarvam configured' : 'Local practice')} <CircleHelp size={14} />
        </button>
      </footer>
      {modal && (
        <Modal onClose={() => dialog(null)}>
          {modal === 'lang' ? (
            <>
              <p className="eyebrow">{ui('Conversation settings')}</p>
              <h2>{ui('Choose a language')}</h2>
              <p>
                {ui('Choose a language for menus, exercises and voice. You can switch at any time.')}
              </p>
              <div className="languageGrid">
                {Object.entries(langNames).map(([l, text]) => (
                  <button
                    key={l}
                    className="rowBtn"
                    onClick={() => {
                      setLang(l)
                      dialog(null)
                    }}
                  >
                    {text}
                    {lang === l && <Check />}
                  </button>
                ))}
              </div>
              <p className="note">
                {ui(
                  live
                    ? 'Live mode sends recorded questions and selected text to Sarvam for transcription, matching, rule testing, translation and speech. Review the transcript before sending.'
                    : 'Local mode uses scripted customer replies and your device’s available voices. Add SARVAM_API_KEY to .env and restart for Saaras, Bulbul and Sarvam 105B.',
                )}
              </p>
            </>
          ) : modal === 'access' ? (
            <Visit
              live={live}
              onChange={(v) => {
                setAgent(v.agent)
                setMentor(!!v.mentor)
                setLive(v.live)
                dialog(null)
              }}
            />
          ) : modal === 'profile' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setName(e.currentTarget.display.value.trim() || name)
                dialog(null)
              }}
            >
              <h2>{ui('Your profile')}</h2>
              <p>{ui('Your progress and workshops are saved in this browser.')}</p>
              <label>
                {ui('Display name')}
                <input name="display" maxLength="32" defaultValue={name} required />
              </label>
              <button className="btn primary">{ui('Save changes')}</button>
            </form>
          ) : modal === 'help' ? (
            <Help />
          ) : (
            <Lobby />
          )}
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast" onClick={() => pop('')}>
          {ui(toast)}
        </div>
      )}
    </AppCtx.Provider>
  )
}

function Visit({ live, onChange }) {
  const { ui } = useApp()
  const [error, report] = useState('')
  const [busy, wait] = useState(false)
  const action = live ? 'End live access' : 'Unlock live features'
  async function change(e) {
    e.preventDefault()
    wait(true)
    report('')
    try {
      await api('visit', live ? { logout: true } : { code: e.currentTarget.elements.invite.value })
      const next = await api('status')
      if (next.live === live) throw Error('Live access unavailable.')
      onChange(next)
    } catch (e) {
      report(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <form onSubmit={change}>
      <h2>{ui(action)}</h2>
      <p>
        {ui(
          live
            ? 'You can keep practising with your saved work on this device.'
            : 'Use a private invite for one hour of live voice and coaching. Practice is open to everyone.',
        )}
      </p>
      {!live && (
        <label>
          {ui('Invite code')}
          <input autoComplete="off" name="invite" type="password" required maxLength={128} />
        </label>
      )}
      {error && <p role="alert">{ui(error)}</p>}
      <button className="btn primary" disabled={busy}>
        {ui(busy ? 'Thinking…' : action)}
      </button>
    </form>
  )
}
