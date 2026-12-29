// Optional authoring tool. The application serves the reviewed recordings directly.
import { readFile, writeFile, mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as pause } from 'node:timers/promises'

const key = process.env.SARVAM_API_KEY
const [action, jobId] = process.argv.slice(2)
if (!key || !(action === '--create' || (action === '--resume' && /^[\w-]+$/.test(jobId)))) {
  throw Error('Set SARVAM_API_KEY and use --create (spends credits) or --resume JOB_ID.')
}
const api = 'https://api.sarvam.ai/dubbing/jobs'
const languages = ['hi-IN', 'kn-IN']
async function request(path, body) {
  const response = await fetch(api + path, {
    method: body ? 'POST' : 'GET',
    redirect: 'error',
    signal: AbortSignal.timeout(30000),
    headers: { 'api-subscription-key': key, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  if (!response.ok) throw Error('Dubbing service returned ' + response.status)
  const result = await response.json()
  return result.data ?? result
}
// Signed upload and export links never receive the API key.
async function storage(url, options = {}) {
  if (new URL(url).protocol !== 'https:') throw Error('Expected HTTPS storage')
  const r = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(30000) })
  if (!r.ok) throw Error('Storage returned ' + r.status)
  return r
}
async function create() {
  const audio = await readFile('public/lessons/rush/en.wav')
  if (audio.toString('ascii', 0, 4) !== 'RIFF' || audio.length > 300000)
    throw Error('Expected the short English recording')
  const job = await request('', {
    src_lang: 'en-IN',
    target_langs: languages,
    num_speakers: 1,
    voice_cloning: false,
    voice_id: 'ishita',
    pace_preset: 'normal',
    editor_flow: false,
    export_options: ['audio', 'srt'],
  })
  await storage(job.upload_url, {
    method: 'PUT',
    headers: { 'Content-Type': 'audio/wav', 'x-ms-blob-type': 'BlockBlob' },
    body: audio,
  })
  console.log('Resume this job with --resume', job.job_id)
  await request('/' + job.job_id + '/start', {})
  return job.job_id
}
const id = jobId && action === '--resume' ? jobId : await create()
const output = await mkdtemp(join(tmpdir(), 'aazmaa-dub-'))
console.log('Review exports in', output)
const missing = new Set(languages.flatMap((l) => [l + '.wav', l + '.srt']))
for (let n = 0; n < 60 && missing.size; n++) {
  const job = await request('/' + id + '/live-status')
  if (['failed', 'cancelled'].includes(job.status)) throw Error('Dubbing job ' + job.status)
  const result = await request('/' + id + '/export-status?limit=20')
  for (const item of result.exports) {
    const ext = { audio: '.wav', srt: '.srt' }[item.export_type]
    const file = item.target_language + ext
    if (!missing.has(file) || item.is_stale || item.status !== 'completed') continue
    const response = await storage(item.download_url)
    await writeFile(join(output, file), new Uint8Array(await response.arrayBuffer()))
    missing.delete(file)
  }
  if (missing.size) await pause(5000)
}
if (missing.size) throw Error('Exports still pending. Resume the existing job.')
