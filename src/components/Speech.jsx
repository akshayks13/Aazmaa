import { useUI } from '../i18n/locale'
import { sourceLanguage } from '../../shared/languages'
import { translatedLine } from '../lib/translation'
import { useRef, useEffect, useState } from 'react'
import { Mic, LoaderCircle, Square, Volume2, Languages } from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../app/context'
export function Record({ onText, disabled = false }) {
  const ui = useUI()

  const { live, notify, calling } = useApp()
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
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  useEffect(() => {
    if (calling && recorder.current?.state === 'recording') {
      recorder.current.onstop = null
      clearTimeout(timeout.current)
      recorder.current.stream.getTracks().forEach((t) => t.stop())
      listen(false)
    }
  }, [calling])
  const inCall = useRef(calling)
  inCall.current = calling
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
      if (!mounted.current || inCall.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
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
      disabled={busy || disabled || calling}
      aria-label={ui(listening ? 'Stop recording' : 'Speak')}
      title={ui(listening ? 'Stop recording' : 'Speak (up to 25 seconds)')}
      onClick={start}
    >
      {busy ? <LoaderCircle className="spin" /> : listening ? <Square /> : <Mic />}
    </button>
  )
}
let activeAudio
let requestId = 0
export function Speak({ text, translated = false }) {
  const ui = useUI()

  const { live, lang, notify, calling } = useApp()
  const [busy, set] = useState(false)
  const player = useRef(null)
  const token = useRef(null)
  useEffect(
    () => () => {
      token.current = null
      player.current?.pause()
      window.speechSynthesis?.cancel()
    },
    [text, lang, calling],
  )
  async function speak() {
    if (busy) return
    try {
      set(true)
      if (live) {
        const request = ++requestId
        token.current = request
        activeAudio?.pause()
        const spoken = translated
          ? text
          : ui(text) !== text
            ? ui(text)
            : await translatedLine(text, lang)
        if (token.current !== request || request !== requestId) return
        const { audio } = await api('ai/speech', { text: spoken, lang })
        if (token.current !== request || request !== requestId) return
        player.current?.pause()
        const p = (player.current = new Audio('data:audio/wav;base64,' + audio))
        activeAudio = p
        await p.play()
      } else {
        if (!window.speechSynthesis) throw Error('No local voice available. Use the transcript.')
        const u = new SpeechSynthesisUtterance(ui(text))
        const source = sourceLanguage(ui(text), lang)
        u.lang = (source === 'od' ? 'or' : source) + '-IN'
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
      type="button"
      className="icon"
      title={ui(live ? 'Listen with Bulbul' : 'Listen with device voice')}
      aria-label={ui('Read aloud')}
      disabled={calling || busy}
      onClick={speak}
    >
      {busy ? <LoaderCircle className="spin" /> : <Volume2 />}
    </button>
  )
}
export function Translated({ text }) {
  const { live, lang, ui } = useApp()
  const local = ui(text)
  if (local !== text) return <>{local} </>
  if (!live || sourceLanguage(text, lang) === lang) return <>{text} </>
  return <Translation key={JSON.stringify([text, lang])} text={text} lang={lang} />
}
function Translation({ text, lang }) {
  const ui = useUI()

  const { notify } = useApp()
  const [trans, show] = useState(''),
    [busy, set] = useState(false)

  return (
    <>
      {text}{' '}
      {!trans && (
        <button
          type="button"
          className="inlineIcon"
          disabled={busy}
          title={ui('Translate')}
          onClick={async () => {
            set(true)
            try {
              show(await translatedLine(text, lang))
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
          {trans} <Speak text={trans} translated />
        </small>
      )}
    </>
  )
}
