export async function api(path, body = {}, signal) {
  const r = await fetch('/api/' + path, {
    method: 'POST',
    signal,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await r.json()
  if (!r.ok) throw Error(data.error || 'Unable to connect')
  return data
}
