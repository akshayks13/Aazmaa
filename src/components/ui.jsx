import React, { useRef, useState, useEffect, useContext, createContext } from 'react'
import { X, Mic, LoaderCircle, Square, Volume2, Scissors, Mail, ChefHat, Languages } from 'lucide-react'
export const kit = [
  {
    label: 'Tailoring',
    icon: Scissors,
    desc: 'Cut an heirloom sari without losing its golden border.',
    duration: 5,
    client: 'Meera',
    tool: 'Cutting table',
  },
  {
    label: 'Pricing',
    icon: Mail,
    desc: 'Quote a wedding print order without losing money.',
    duration: 4,
    client: 'Arjun',
    tool: 'Print estimate',
  },
  {
    label: 'Negotiation',
    icon: ChefHat,
    desc: 'Deliver 120 cupcakes on time with just one oven.',
    duration: 6,
    client: 'Priya',
    tool: 'Oven schedule',
  },
]
export const langNames = { en: 'English', hi: 'हिन्दी', kn: 'ಕನ್ನಡ' }
export const AppCtx = createContext({})
export const useApp = () => useContext(AppCtx)
export const get = (name, def) => {
  try {
    return JSON.parse(localStorage.getItem('az:' + name)) ?? def
  } catch {
    return def
  }
}
export function useLocal(name, def) {
  const [v, set] = useState(() => get(name, def))
  useEffect(() => {
    try {
      localStorage.setItem('az:' + name, JSON.stringify(v))
    } catch {
      /* Browsers may block persistence in private mode. */
    }
  }, [v, name])
  return [v, set]
}
export async function api(path, body = {}) {
  const r = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await r.json()
  if (!r.ok) throw Error(data.error || 'Unable to connect')
  return data
}
export function Modal({ onClose, children }) {
  const ref = useRef()
  useEffect(() => {
    const modal = ref.current
    modal.showModal()
    return () => modal.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="modalContent">
        <button className="icon close" aria-label="Close" onClick={onClose}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
export function Record({ onText, disabled = false }) {
  const { live, notify } = useApp()
  const [busy, set] = useState(false),
    [listening, listen] = useState(false)
  const recorder = useRef(),
    timeout = useRef()
  useEffect(
    () => () => {
      clearTimeout(timeout.current)
      if (recorder.current) {
        recorder.current.onstop = null
        recorder.current.stream.getTracks().forEach((t) => t.stop())
      }
    },
    [],
  )
  async function start() {
    try {
      if (!live) {
        notify(
          'Set SARVAM_API_KEY in .env and restart to enable voice input. You can type or tap a question now.',
        )
        return
      }
      if (listening) {
        recorder.current.stop()
        return
      }
      if (!navigator.mediaDevices) throw Error('Recording needs HTTPS or localhost.')
      set(true)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = (recorder.current = new MediaRecorder(stream)),
        chunks = []
      rec.ondataavailable = (e) => chunks.push(e.data)
      rec.onstop = () => {
        clearTimeout(timeout.current)
        stream.getTracks().forEach((t) => t.stop())
        listen(false)
        set(true)
        const reader = new FileReader()
        reader.onload = async () => {
          try {
            const out = await api('ai/listen', {
              audio: reader.result.split(',')[1],
              type: rec.mimeType.split(';')[0],
            })
            if (out.text) onText(out.text)
            else notify('No speech detected. Please retry.')
          } catch (e) {
            notify(e.message)
          } finally {
            set(false)
          }
        }
        reader.readAsDataURL(new Blob(chunks, { type: rec.mimeType }))
      }
      rec.start()
      listen(true)
      timeout.current = setTimeout(() => {
        if (rec.state === 'recording') rec.stop()
      }, 25000)
    } catch (e) {
      notify(e.message)
    } finally {
      set(false)
    }
  }
  return (
    <button
      type="button"
      className={'icon ' + (listening ? 'recording' : '')}
      disabled={busy || disabled}
      aria-label={listening ? 'Stop recording' : 'Speak'}
      title={listening ? 'Stop recording' : 'Speak (up to 25 seconds)'}
      onClick={start}
    >
      {busy ? <LoaderCircle className="spin" /> : listening ? <Square /> : <Mic />}
    </button>
  )
}
export function Speak({ text }) {
  const { live, lang, notify } = useApp()
  const [busy, set] = useState(false)
  const player = useRef(null)
  useEffect(
    () => () => {
      player.current?.pause()
      window.speechSynthesis?.cancel()
    },
    [text],
  )
  async function speak() {
    if (busy) return
    try {
      set(true)
      if (live) {
        const { audio } = await api('ai/speech', { text, lang })
        player.current?.pause()
        const p = (player.current = new Audio('data:audio/wav;base64,' + audio))
        await p.play()
      } else {
        if (!window.speechSynthesis) throw Error('No local voice available. Use the transcript.')
        const u = new SpeechSynthesisUtterance(text)
        u.lang = lang + '-IN'
        u.rate = 0.92
        u.onerror = (e) => {
          if (!['interrupted', 'canceled'].includes(e.error))
            notify('No voice available for this language. Use the transcript.')
        }
        window.speechSynthesis.cancel()
        window.speechSynthesis.speak(u)
      }
    } catch (e) {
      notify(e.message)
    } finally {
      set(false)
    }
  }
  return (
    <button
      className="icon"
      title={live ? 'Listen with Bulbul' : 'Listen with device voice'}
      aria-label="Read aloud"
      onClick={speak}
    >
      {busy ? <LoaderCircle className="spin" /> : <Volume2 />}
    </button>
  )
}
export function Translated({ text }) {
  const { live, lang, notify } = useApp(),
    [trans, show] = useState(''),
    [busy, set] = useState(false)
  useEffect(() => show(''), [text, lang])
  return (
    <>
      {text}{' '}
      {live && (
        <button
          className="inlineIcon"
          disabled={busy}
          title="Translate"
          onClick={async () => {
            set(true)
            try {
              show((await api('ai/translate', { text, lang })).text)
            } catch (e) {
              notify(e.message)
            } finally {
              set(false)
            }
          }}
        >
          <Languages size={16} />
        </button>
      )}
      {trans && (
        <small style={{ display: 'block' }}>
          {trans} <Speak text={trans} />
        </small>
      )}
    </>
  )
}
