import { useUI } from '../../i18n/locale'
import React, { useState, useEffect, useRef } from 'react'
import QRCode from 'qrcode'
import { UsersRound, Send, Copy, RotateCcw, MessageCircle } from 'lucide-react'
import { api } from '../../lib/api'
import { useApp } from '../../app/context'
import { get, useLocal } from '../../hooks/useLocal'
import { Record, Translated } from '../../components/Speech'
import { jobs, roles, blank, pickTrade, longest, money, clock, judge } from '../../../shared/rules'
import { Desk } from '../workshops/Desk'
import { Back, Bill } from '../../components/Replay'
const briefs = [
  'Make a bag with two 40 cm panels along the 100 cm gold edge. Find out who else needs this sari before cutting.',
  'Print 200 invitations with envelopes and delivery. A keepsake card needs 20 cm of continuous original trim. Substitute trim adds ₹200 to the family bill.',
  'The family wants 120 cupcakes by 5 pm. Your 2:40 slot is booked. Find out when the guests arrive.',
  'You have ₹3,700 left. You want original sari trim on the invitation. You can supply envelopes for a quote up to ₹3,000, or pay ₹3,500 including envelopes. 90 guests eat at five, 30 at six. A second pickup adds ₹300.',
]
function summary(i, v) {
  if (!v) return 'Waiting for a proposal'
  return [
    () => v.cuts.join(' & ') + ' cm offsets · ' + longest(v.cuts) + ' cm free',
    () => money(v.quote) + ' · ' + (v.own ? 'Family' : 'Printer') + ' provides envelopes',
    () => v.first + ' by five' + (v.first < 120 ? ' · rest by ' + clock(v.second) : ''),
  ][i]()
}
export default function Room({ code }) {
  const ui = useUI()

  const { notify, go } = useApp()
  const [state, update] = useState(),
    [text, type] = useState(''),
    [v, set] = useState(blank),
    [error, err] = useState(''),
    [qr, img] = useState(''),
    [cover, choose] = useState(null),
    [saving, setSaving] = useState(false)
  const [, saveReceipts] = useLocal('roomRuns', [])
  const bot = useRef(),
    end = useRef(),
    seq = useRef(0),
    polling = useRef(false),
    mutating = useRef(false)
  const key = get('seat' + code, null)
  async function send(action, data = {}) {
    if (mutating.current) return false
    mutating.current = true
    setSaving(true)
    const n = ++seq.current
    try {
      const r = await api(
        'room/' + action,
        { code, key, revision: state?.revision, ...data },
        AbortSignal.timeout(15000),
      )
      if (n === seq.current) {
        update(r)
        err('')
      }
      return true
    } catch (e) {
      if (action === 'state') err(e.message)
      else notify(e.message)
      return false
    } finally {
      mutating.current = false
      setSaving(false)
    }
  }
  const url = location.origin + '/#join/' + code
  useEffect(() => {
    if (!key) {
      go('join/' + code)
      return
    }
    async function refresh() {
      if (polling.current || mutating.current) return
      polling.current = true
      const n = ++seq.current
      try {
        const next = await api('room/state', { code, key }, AbortSignal.timeout(12000))
        if (n === seq.current) {
          update(next)
          err('')
        }
      } catch (e) {
        if (n === seq.current) err(e.message)
      } finally {
        polling.current = false
      }
    }
    refresh()
    const tick = setInterval(() => {
      if (!document.hidden) refresh()
    }, 1700)
    QRCode.toDataURL(url, { width: 168, margin: 1 }).then(img)
    return () => clearInterval(tick)
  }, [code, key, go, url])
  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight
  }, [state?.chat.length])
  useEffect(() => {
    if (!state) return
    const completed = [state.completion, ...state.history].filter((record) => record?.id)
    if (!completed.length) return
    saveReceipts((old) => {
      const known = new Set(old.map((record) => record.id))
      const entries = completed.filter((record) => !known.has(record.id))
      return entries.length ? [...entries, ...old].sort((a, b) => b.at - a.at).slice(0, 30) : old
    })
  }, [state, saveReceipts])
  if (!state)
    return (
      <>
        <Back />
        <h2>{ui(error || 'Joining the wedding…')}</h2>
      </>
    )
  const { me, offers, approved, result } = state
  const vendor = me === 3 ? cover : me
  async function offer(val) {
    if (val.cuts.length !== 2 && vendor === 0) {
      notify('The back panel cannot fit. Undo and move your first cut.')
      return
    }
    if (await send('offer', { trade: vendor, value: pickTrade(vendor, val) })) choose(null)
  }
  const all = Object.assign(blank(), ...offers)
  const substitute = offers[0] && longest(offers[0].cuts) < 20
  return (
    <>
      <Back />
      {error && (
        <p role="status" className="note">
          {ui(error)} · {ui('Connecting…')}
        </p>
      )}
      <div className="pageHeading">
        <div>
          <div className="eyebrow">
            {ui('Shared wedding ·')} {ui(roles[me])}
          </div>
          <h1>
            {ui('Room')} {code}
          </h1>
        </div>
        <button className="btn light" onClick={() => bot.current.showModal()}>
          <UsersRound />
          {ui('Invite players')}
        </button>
      </div>
      <dialog ref={bot} className="invite">
        <h2>
          {ui('Join')} {code}
        </h2>
        <img src={qr} width={168} />
        <p>
          {ui(
            ['localhost', '127.0.0.1'].includes(location.hostname)
              ? 'This local address only works on this computer. Open the link in another browser profile. For phones use a shared server address.'
              : 'Scan on a device that can reach this server.',
          )}
        </p>
        <div className="actions">
          <button
            className="btn light"
            onClick={() => {
              navigator.clipboard
                ?.writeText(url)
                .then(() => notify('Link copied'))
                .catch(() => notify(url)) || notify(url)
            }}
          >
            <Copy />
            {ui('Copy link')}
          </button>
          <button className="btn primary" onClick={() => bot.current.close()}>
            {ui('Done')}
          </button>
        </div>
      </dialog>
      <div className="stepList">
        {roles.map((r, i) => (
          <span className={state.seats[i] ? 'on' : ''} key={r}>
            {ui(state.seats[i] ? '● ' : '○ ')}
            {ui(r)}
            {ui(me === i ? ' · You' : '')}
          </span>
        ))}
      </div>
      <div className="split">
        <div>
          <div className="panel">
            <h4>{ui('Your private brief')}</h4>
            <p>
              <Translated text={briefs[me]} />
            </p>
          </div>
          <div className="panel chat">
            <div className="panelTitle">
              <MessageCircle />
              {ui('Wedding group')}
            </div>
            <div className="messages" ref={end} aria-live="polite">
              {state.chat.length === 0 && (
                <p>{ui('Find out what the other trades need before you commit.')}</p>
              )}
              {state.chat.map((c, i) => (
                <div className={'bubble ' + (me === c.role ? 'mine' : '')} key={i}>
                  <small>{ui(roles[c.role])}</small>
                  <br />
                  <Translated text={c.text} />
                </div>
              ))}
            </div>
            <form
              className="inputBar"
              onSubmit={async (e) => {
                e.preventDefault()
                const submitted = text
                if (await send('chat', { message: submitted }))
                  type((current) => (current === submitted ? '' : current))
              }}
            >
              <Record onText={type} />
              <input
                aria-label={ui('Room message')}
                placeholder={ui('Message the team…')}
                value={text}
                maxLength={480}
                onChange={(e) => type(e.target.value)}
              />
              <button
                className="icon"
                aria-label={ui('Send message')}
                disabled={!text.trim() || saving}
              >
                <Send />
              </button>
            </form>
          </div>
        </div>
        <div>
          {result && (
            <div className="panel">
              <h2>{ui(result.ok ? 'Wedding ready!' : 'Revise the plan')}</h2>
              <Bill
                v={all}
                previous={
                  state.history.length ? Object.assign(blank(), ...state.history[0].offers) : undefined
                }
              />
              <a className="btn light" href="#progress">
                {ui('My journey')}
              </a>
              {me === 3 && (
                <button className="btn light" disabled={saving} onClick={() => send('reset')}>
                  <RotateCcw />
                  {ui('Start a new round')}
                </button>
              )}
            </div>
          )}
          {vendor != null && !approved[vendor] && (
            <>
              <div className="note">{ui(briefs[vendor])}</div>
              <fieldset className="roomDesk" disabled={saving}>
                <Desk key={vendor} job={vendor} set={set} value={v} label="Propose" submit={offer} />
              </fieldset>
            </>
          )}
          <div className="panel">
            <h3>{ui('Shared promises')}</h3>
            {saving && <p role="status">{ui('Thinking…')}</p>}
            {jobs.map((k, i) => (
              <div key={k} className="offer">
                <div className="line between">
                  <b>{ui(roles[i])}</b>
                  {approved[i] && <span className="tag">{ui('Approved')}</span>}
                </div>
                <p>{ui(summary(i, offers[i]))}</p>
                {offers[i] && (
                  <small>
                    {ui(
                      i === 0
                        ? substitute
                          ? 'Substitute trim +₹200'
                          : 'Original trim fits'
                        : judge(i, offers[i]).detail,
                    )}
                  </small>
                )}
                {me === 3 && (
                  <div className="actions">
                    {!state.seats[i] && !approved[i] && (
                      <button
                        className="btn light"
                        disabled={saving}
                        onClick={() => {
                          choose(cover === i ? null : i)
                          set(blank())
                        }}
                      >
                        {ui(cover === i ? 'Close' : 'Cover this job')}
                      </button>
                    )}
                    {offers[i] && !approved[i] && (
                      <button
                        className="btn primary"
                        disabled={saving}
                        onClick={() => send('approve', { trade: i })}
                      >
                        {ui(i === 0 && substitute ? 'Accept substitute' : 'Approve')}
                      </button>
                    )}
                    {offers[i] && (
                      <button
                        className="btn light"
                        disabled={saving}
                        onClick={() => send('return', { trade: i })}
                      >
                        {ui('Reopen')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          {state.history.map((h, i) => (
            <details key={i}>
              <summary>
                {ui('Earlier round ·')} {money(h.result.total)}
              </summary>
              <Bill v={Object.assign(blank(), ...h.offers)} />
            </details>
          ))}
        </div>
      </div>
    </>
  )
}
