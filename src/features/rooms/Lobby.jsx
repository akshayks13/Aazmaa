import { useUI } from '../../i18n/locale'
import { useState } from 'react'
import { ArrowRight, UsersRound, UserRound, Plus, ChevronLeft } from 'lucide-react'
import { api } from '../../lib/api'
import { useApp } from '../../app/context'
import { get } from '../../hooks/useLocal'
import { Back } from '../../components/Replay'
import { roles } from '../../../shared/rules'
export function Lobby({ initial }) {
  const ui = useUI()

  const { go, notify } = useApp()
  const [mode, set] = useState(initial ? 'join' : 'choose'),
    [code, change] = useState(initial || ''),
    [busy, wait] = useState(false),
    [seats, taken] = useState([])
  const old = get('lastRoom', null)
  async function enter(action, role) {
    wait(true)
    try {
      const r = await api('room/' + action, { role, code })
      if (action === 'preview') {
        taken(r.seats)
        set('pick')
        return
      }
      localStorage.setItem('az:seat' + r.code, JSON.stringify(r.key))
      localStorage.setItem('az:lastRoom', JSON.stringify(r.code))
      go('room/' + r.code)
    } catch (e) {
      notify(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <div className="lobby">
      {initial && <Back />}
      <div className="eyebrow">{ui('Featured simulation')}</div>
      <h2>{ui('The Wedding Rush')}</h2>
      {mode === 'choose' ? (
        <>
          <p>{ui('Bring a wedding to life together, or run all three workshops on your own.')}</p>
          <button className="rowBtn" onClick={() => go(get('soloPage', 'work/0/wedding'))}>
            <span className="line">
              <UserRound />
              {ui(get('soloPage', null) ? 'Resume solo' : 'Play solo')}
            </span>
            <ArrowRight />
          </button>
          <button className="rowBtn" onClick={() => set('host')}>
            <span className="line">
              <Plus />
              {ui('Host a room')}
            </span>
            <ArrowRight />
          </button>
          <button className="rowBtn" onClick={() => set('join')}>
            <span className="line">
              <UsersRound />
              {ui('Join with a code')}
            </span>
            <ArrowRight />
          </button>
          {old && (
            <button className="rowBtn" onClick={() => go('room/' + old)}>
              {ui('Rejoin')} {ui(old)}
              <ArrowRight />
            </button>
          )}
        </>
      ) : mode === 'join' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (get('seat' + code, null)) go('room/' + code)
            else enter('preview')
          }}
        >
          <label>
            {ui('Room code')}
            <input
              value={code}
              onChange={(e) => change(e.target.value.trim().toUpperCase())}
              required
              minLength={6}
              maxLength={6}
            />
          </label>
          <button className="btn primary" disabled={busy}>
            {ui('Find room')} <ArrowRight />
          </button>
        </form>
      ) : (
        <>
          <p>
            {ui(
              'Choose your seat. Play on separate devices or browser profiles. The organiser can cover unclaimed jobs.',
            )}
          </p>
          {roles.map((t, i) => (
            <button
              className="rowBtn"
              disabled={seats[i] || busy}
              key={t}
              onClick={() => enter(mode === 'host' ? 'create' : 'join', i)}
            >
              {ui(t)}
              {seats[i] ? 'Taken' : <ArrowRight />}
            </button>
          ))}
        </>
      )}
      {mode !== 'choose' && (
        <button
          className="back"
          onClick={() => {
            set('choose')
            taken([])
            change('')
          }}
        >
          <ChevronLeft />
          {ui('Back')}
        </button>
      )}
    </div>
  )
}
