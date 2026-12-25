import { PDFDocument } from 'pdf-lib'
import { z } from 'zod'
import { setTimeout as pause } from 'node:timers/promises'

type Request = (endpoint: string, data?: FormData) => Promise<unknown>
const value = z.string().min(1).max(4_000_000)
const attachment = z.object({ data: value, type: z.string() })
const docs = new Map([
  ['application/pdf', 'pdf'],
  ['image/png', 'png'],
  ['image/jpeg', 'jpg'],
])
const recordings = new Map([
  ['audio/wav', 'wav'],
  ['audio/x-wav', 'wav'],
  ['audio/mpeg', 'mp3'],
  ['audio/ogg', 'ogg'],
  ['audio/webm', 'webm'],
  ['audio/mp4', 'm4a'],
  ['audio/x-m4a', 'm4a'],
  ['audio/aac', 'aac'],
])

async function upload(input: unknown, formats: Map<string, string>) {
  const parsed = attachment.safeParse(input)
  if (!parsed.success) throw Error('Choose a file under 3 MB.')
  const { data, type } = parsed.data
  const suffix = formats.get(type)
  if (!suffix) throw Error('Unsupported file type. Choose a listed format.')
  const buffer = Buffer.from(data, 'base64')
  if (!buffer.length || buffer.length > 3_000_000) throw Error('Choose a nonempty file under 3 MB.')
  if (suffix === 'pdf') {
    const pdf = await PDFDocument.load(buffer).catch(() => null)
    if (!pdf || pdf.getPageCount() !== 1) throw Error('Use an unlocked, single-page PDF.')
  }
  const form = new FormData()
  form.append('file', new Blob([buffer], { type }), 'source.' + suffix)
  return form
}
export async function dictate(input: unknown, request: Request) {
  const form = await upload(input, recordings)
  form.append('mode', 'codemix')
  const result = z
    .object({ text: z.string(), transcript: z.string(), degraded: z.unknown().optional() })
    .safeParse(await request('v2/dictate', form))
  if (!result.success || !result.data.text.trim())
    throw Error('No speech detected. Try a clearer clip.')
  return {
    text: result.data.text.trim(),
    raw: result.data.transcript.trim(),
    degraded: !!result.data.degraded,
  }
}

const parsedPage = z.object({
  documents: z
    .array(
      z.object({
        partial: z.boolean().optional(),
        pages: z
          .array(
            z.object({ blocks: z.array(z.object({ text: z.string(), reading_order: z.number() })) }),
          )
          .length(1),
      }),
    )
    .length(1),
})
export function readPage(raw: unknown) {
  const result = parsedPage.safeParse(raw)
  if (!result.success || result.data.documents[0].partial)
    throw Error('Could not read a complete page. Paste the text instead.')
  const extract = result.data.documents[0].pages[0].blocks
    .sort((a, b) => a.reading_order - b.reading_order)
    .map((b) => b.text.trim())
    .filter(Boolean)
    .join('\n')
  if (!extract) throw Error('No text detected. Try a clearer page.')
  return { text: extract }
}
export async function scan(input: unknown, lang: string, request: Request) {
  const form = await upload(input, docs)
  form.append('language', lang)
  form.append('output_format', 'json')
  form.append('content_type', 'mixed')
  const created = z
    .object({ job_id: z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/) })
    .safeParse(await request('doc-ai/v1/job/parse', form))
  if (!created.success) throw Error('Document AI could not start. Paste the text instead.')
  const base = 'doc-ai/v1/job/' + created.data.job_id
  const deadline = Date.now() + 60000
  while (Date.now() < deadline) {
    await pause(1600)
    const status = z.object({ status: z.string() }).parse(await request(base + '/status')).status
    if (status === 'completed') return readPage(await request(base + '/results'))
    if (['failed', 'rejected', 'partially_completed'].includes(status))
      throw Error('Page could not be read in full. Check the original or paste the text.')
  }
  throw Error(
    'The page is still processing. Paste the original text to continue without another upload.',
  )
}
