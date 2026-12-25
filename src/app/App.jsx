import { useState, useEffect, useRef, useCallback } from 'react'
import { Compass, BookOpen, Layers, Globe2, ChevronDown, Check, CircleHelp } from 'lucide-react'
import { AppCtx, langNames } from './context'
import { api } from '../lib/api'
import { useLocal } from '../hooks/useLocal'
import { Modal } from '../components/Modal'
import { jobs } from '../../shared/rules'
import { Workshop } from '../features/workshops/Workshop'
import { Progress } from '../features/journey/Progress'
import { Studio } from '../features/studio/Studio'
import { Practice } from '../features/practice/Practice'
import { Lobby } from '../features/rooms/Lobby'
import { Room } from '../features/rooms/Room'
import { Home, Help } from './Home'
export function App() {
  const [lang, setLang] = useLocal('lang', 'en'),
    [history, saveHistory] = useLocal('history', []),
    [practices, savePractices] = useLocal('practices', []),
    [cases, saveCases] = useLocal('cases', []),
    [name, setName] = useLocal('name', 'Apprentice')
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
    api('status')
      .then((v) => setLive(v.live))
      .catch(() => notify('Server unreachable. Using local practice.'))
    function change() {
      pageSet(location.hash.slice(1) || 'home')
      dialog(null)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const state = {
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
    ['home', 'Workshops', Compass],
    ['progress', 'My journey', BookOpen],
    ['studio', 'Creator studio', Layers],
  ]
  return (
    <AppCtx.Provider value={state}>
      <header className="bar">
        <div className="wrap barInner">
          <a className="brand" href="#home">
            <img width="40" src="/mark.svg" />
            Aazmaa
          </a>
          <nav>
            {tabs.map(([k, l, I]) => (
              <a
                aria-current={
                  (tabs.some((t) => t[0] === route) ? route : 'home') === k ? 'page' : undefined
                }
                href={'#' + k}
                key={k}
              >
                <I />
                {l}
              </a>
            ))}
          </nav>
          <div className="line headActions">
            <button className="lang" onClick={() => dialog('lang')}>
              <Globe2 />
              {langNames[lang]}
              <ChevronDown size={15} />
            </button>
            <span className="divider" />
            <button className="avatar" title="Profile" onClick={() => dialog('profile')}>
              {name.slice(0, 1).toUpperCase()}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap" key={page}>
        {route === 'work' && jobs[id] ? (
          <Workshop job={Number(id)} variant={variant} />
        ) : route === 'progress' ? (
          <Progress />
        ) : route === 'studio' ? (
          <Studio tailoring={id === 'tailoring'} />
        ) : route === 'practice' ? (
          <Practice id={id} />
        ) : route === 'room' ? (
          <Room code={id} />
        ) : route === 'join' ? (
          <Lobby initial={id} />
        ) : (
          <Home />
        )}
      </main>
      <footer className="wrap line between">
        <span>Built with Sarvam AI</span>
        <button onClick={() => dialog('lang')}>
          <i className={live ? 'status live' : 'status'} />
          {live ? 'Sarvam configured' : 'Local practice'} <CircleHelp size={14} />
        </button>
      </footer>
      {modal && (
        <Modal onClose={() => dialog(null)}>
          {modal === 'lang' ? (
            <>
              <p className="eyebrow">Conversation settings</p>
              <h2>Choose a language</h2>
              <p>
                Built-in wedding dialogue and voice playback use this language. For other cases, use the
                translate button in live mode. Controls stay in English.
              </p>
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
              <p className="note">
                {live
                  ? 'Live mode sends recorded questions and selected text to Sarvam for transcription, intent matching and speech. Review the transcript before sending.'
                  : 'Local mode uses scripted customer replies and your device’s available voices. Add SARVAM_API_KEY to .env and restart for Saaras, Bulbul and Sarvam 105B.'}
              </p>
            </>
          ) : modal === 'profile' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setName(e.currentTarget.display.value.trim() || name)
                dialog(null)
              }}
            >
              <h2>Your profile</h2>
              <p>Your progress and workshops are saved in this browser.</p>
              <label>
                Display name
                <input name="display" maxLength="32" defaultValue={name} required />
              </label>
              <button className="btn primary">Save changes</button>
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
          {toast}
        </div>
      )}
    </AppCtx.Provider>
  )
}
