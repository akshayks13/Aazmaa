import { randomUUID, randomBytes } from 'node:crypto'
import { validTrade, pickTrade, blank, receipt } from '../shared/rules.ts'

const rooms = new Map()
setInterval(() => {
  for (const [id, r] of rooms) if (Date.now() - r.time > 8 * 3600000) rooms.delete(id)
}, 60000).unref()

export function room(action, { code, key, role, revision, trade, value, message }) {
  let r = rooms.get(code)
  if (action === 'create') {
    if (![0, 1, 2, 3].includes(role)) throw Error('Choose a valid role.')
    if (rooms.size >= 400) throw Error('Live access unavailable.')
    do {
      code = randomBytes(3).toString('hex').toUpperCase()
    } while (rooms.has(code))
    r = {
      code,
      keys: [null, null, null, null],
      time: Date.now(),
      chat: [],
      offers: [null, null, null],
      approved: [false, false, false],
      revision: 0,
      history: [],
      completion: null,
    }
    rooms.set(code, r)
  }
  if (!r) throw Error('Room missing or expired.')
  if (action === 'join' || action === 'create') {
    if (![0, 1, 2, 3].includes(role) || r.keys[role])
      throw Error('That seat is taken. Choose another role.')
    key = randomUUID()
    r.keys[role] = key
  }
  const me = key ? r.keys.indexOf(key) : -1
  if (me < 0 && action !== 'preview') throw Error('Rejoin this room.')
  if (action === 'preview') return { seats: r.keys.map(Boolean) }
  const result = () => (r.approved.every(Boolean) ? receipt(Object.assign(blank(), ...r.offers)) : null)
  function archive() {
    if (!r.completion) return
    r.history = [r.completion, ...r.history].slice(0, 10)
    r.completion = null
  }
  if (action === 'chat' && typeof message === 'string' && message.trim()) {
    r.chat = [...r.chat.slice(-49), { role: me, text: message.trim().slice(0, 480) }]
  }
  if (['offer', 'approve', 'return', 'reset'].includes(action)) {
    if (revision !== r.revision) throw Error('Order updated. Review the latest terms first.')
    if (action === 'offer') {
      const seat = me === 3 ? trade : me
      if ((me === 3 && r.keys[seat]) || !validTrade(seat, value) || r.approved[seat])
        throw Error('Invalid offer or already approved.')
      r.offers[seat] = pickTrade(seat, value)
    } else {
      if (me !== 3) throw Error('Only the organiser can confirm the order.')
      if (action === 'reset') {
        archive()
        r.approved = [false, false, false]
        r.offers = [null, null, null]
      } else {
        if (!r.offers[trade] || ![0, 1, 2].includes(trade)) throw Error('No offer yet.')
        if (action === 'return') {
          archive()
          r.approved[trade] = false
          r.offers[trade] = null
        } else {
          if (r.approved[trade]) throw Error('Invalid offer or already approved.')
          r.approved[trade] = true
        }
      }
    }
    r.revision++
    const completed = result()
    if (completed && !r.completion) {
      r.completion = {
        id: `${code}:${r.revision}`,
        at: Date.now(),
        offers: structuredClone(r.offers),
        result: completed,
      }
    }
  }
  r.time = Date.now()
  return {
    code,
    key,
    me,
    seats: r.keys.map(Boolean),
    chat: r.chat,
    revision: r.revision,
    offers: r.offers,
    approved: r.approved,
    result: result(),
    completion: r.completion,
    history: r.history,
  }
}
