import React, { useState, useEffect, useRef } from 'react'
import QRCode from 'qrcode'
import { UsersRound, Send, Copy, RotateCcw, MessageCircle } from 'lucide-react'
import { api } from '../../lib/api'
import { useApp } from '../../app/context'
import { get } from '../../hooks/useLocal'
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
export function Room({ code }) {
  const { notify, go } = useApp()
  const [state, update] = useState(),
    [text, type] = useState(''),
    [v, set] = useState(blank),
    [error, err] = useState(''),
    [qr, img] = useState(''),
    [cover, choose] = useState(null)
  const bot = useRef(),
    end = useRef(),
    seq = useRef(0)
  const key = get('seat' + code, null)
  async function send(action, data = {}) {
    const n = ++seq.current
    try {
      const r = await api('room/' + action, { code, key, revision: state?.revision, ...data })
      if (n === seq.current) {
        update(r)
        err('')
      }
      return true
    } catch (e) {
      if (action === 'state') err(e.message)
      else notify(e.message)
      return false
    }
  }
  const url = location.origin + '/#join/' + code
  useEffect(() => {
    if (!key) {
      go('join/' + code)
      return
    }
    async function refresh() {
      const n = ++seq.current
      try {
        const next = await api('room/state', { code, key })
        if (n === seq.current) {
          update(next)
          err('')
        }
      } catch (e) {
        if (n === seq.current) err(e.message)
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
  if (!state || error)
    return (
      <>
        <Back />
        <h2>{error || 'Joining the wedding…'}</h2>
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
      <div className="pageHeading">
        <div>
          <div className="eyebrow">Shared wedding · {roles[me]}</div>
          <h1>Room {code}</h1>
        </div>
        <button className="btn light" onClick={() => bot.current.showModal()}>
          <UsersRound />
          Invite players
        </button>
      </div>
      <dialog ref={bot} className="invite">
        <h2>Join {code}</h2>
        <img src={qr} width={168} />
        <p>
          {['localhost', '127.0.0.1'].includes(location.hostname)
            ? 'This local address only works on this computer. Open the link in another browser profile. For phones use a shared server address.'
            : 'Scan on a device that can reach this server.'}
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
            Copy link
          </button>
          <button className="btn primary" onClick={() => bot.current.close()}>
            Done
          </button>
        </div>
      </dialog>
      <div className="stepList">
        {roles.map((r, i) => (
          <span className={state.seats[i] ? 'on' : ''} key={r}>
            {state.seats[i] ? '● ' : '○ '}
            {r}
            {me === i ? ' · You' : ''}
          </span>
        ))}
      </div>
      <div className="split">
        <div>
          <div className="panel">
            <h4>Your private brief</h4>
            <p>
              <Translated text={briefs[me]} />
            </p>
          </div>
          <div className="panel chat">
            <div className="panelTitle">
              <MessageCircle />
              Wedding group
            </div>
            <div className="messages" ref={end} aria-live="polite">
              {state.chat.length === 0 && <p>Find out what the other trades need before you commit.</p>}
              {state.chat.map((c, i) => (
                <div className={'bubble ' + (me === c.role ? 'mine' : '')} key={i}>
                  <small>{roles[c.role]}</small>
                  <br />
                  <Translated text={c.text} />
                </div>
              ))}
            </div>
            <form
              className="inputBar"
              onSubmit={async (e) => {
                e.preventDefault()
                if (await send('chat', { message: text })) type('')
              }}
            >
              <Record onText={type} />
              <input
                aria-label="Room message"
                placeholder="Message the team…"
                value={text}
                maxLength={480}
                onChange={(e) => type(e.target.value)}
              />
              <button className="icon" aria-label="Send message" disabled={!text.trim()}>
                <Send />
              </button>
            </form>
          </div>
        </div>
        <div>
          {result && (
            <div className="panel">
              <h2>{result.ok ? 'Wedding ready!' : 'Revise the plan'}</h2>
              <Bill
                v={all}
                previous={
                  state.history.length ? Object.assign(blank(), ...state.history[0].offers) : undefined
                }
              />
              {me === 3 && (
                <button className="btn light" onClick={() => send('reset')}>
                  <RotateCcw />
                  Start a new round
                </button>
              )}
            </div>
          )}
          {vendor != null && !approved[vendor] && (
            <>
              <div className="note">{briefs[vendor]}</div>
              <Desk key={vendor} job={vendor} set={set} value={v} label="Propose" submit={offer} />
            </>
          )}
          <div className="panel">
            <h3>Shared promises</h3>
            {jobs.map((k, i) => (
              <div key={k} className="offer">
                <div className="line between">
                  <b>{roles[i]}</b>
                  {approved[i] && <span className="tag">Approved</span>}
                </div>
                <p>{summary(i, offers[i])}</p>
                {offers[i] && (
                  <small>
                    {i === 0
                      ? substitute
                        ? 'Substitute trim +₹200'
                        : 'Original trim fits'
                      : judge(i, offers[i]).detail}
                  </small>
                )}
                {me === 3 && (
                  <div className="actions">
                    {!state.seats[i] && !approved[i] && (
                      <button
                        className="btn light"
                        onClick={() => {
                          choose(cover === i ? null : i)
                          set(blank())
                        }}
                      >
                        {cover === i ? 'Close' : 'Cover this job'}
                      </button>
                    )}
                    {offers[i] && !approved[i] && (
                      <button className="btn primary" onClick={() => send('approve', { trade: i })}>
                        {i === 0 && substitute ? 'Accept substitute' : 'Approve'}
                      </button>
                    )}
                    {offers[i] && (
                      <button className="btn light" onClick={() => send('return', { trade: i })}>
                        Reopen
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          {state.history.map((h, i) => (
            <details key={i}>
              <summary>Earlier round · {money(h.result.total)}</summary>
              <Bill v={Object.assign(blank(), ...h.offers)} />
            </details>
          ))}
        </div>
      </div>
    </>
  )
}
