// Only a public origin goes into the frontend build. No keys or user details.
export const apiOrigin = import.meta.env.VITE_API_ORIGIN || ''
export async function api(path, body = {}, signal) {
  const r = await fetch(apiOrigin + '/api/' + path, {
    method: 'POST',
    signal,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (r.status === 429) window.dispatchEvent(new Event('demo-limit'))
  const data = await r.json()
  if (!r.ok) throw Error(data.error || 'Unable to connect')
  return data
}
