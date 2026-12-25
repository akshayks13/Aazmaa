import { normalizeDigits } from './languages.ts'

export const numberWarning = 'Numbers changed in translation. Review the original text.'
export function checkNumbers(original: string, translation: string) {
  const numbers = (s: string) =>
    normalizeDigits(s)
      .replace(/(?<=\d),(?=\d)/g, '')
      .match(/\d+(?:\.\d+)?/g)
      ?.sort()
      .join('|')
  if (numbers(original) !== numbers(translation)) throw Error(numberWarning)
  return translation
}

// Some translations spell out a digit. Retry only a numeric mismatch, and only
// use the retry if each marked quantity survives and the complete set agrees.
export async function translateLine(input: string, send: (text: string) => Promise<{ text: string }>) {
  try {
    const result = await send(input)
    if (!result.text) throw Error('Translation unavailable.')
    return checkNumbers(input, result.text)
  } catch (error) {
    if (!(error instanceof Error) || error.message !== numberWarning || /[[\]]/.test(input)) throw error
    const values: string[] = []
    const marked = normalizeDigits(input).replace(/\d+(?:,\d+)*(?:\.\d+)?/g, (n) => {
      values.push(n)
      return '[' + n + ']'
    })
    if (!values.length || marked.length > 1500) throw error
    const retry = await send(marked)
    if (!retry.text) throw error
    const restored = normalizeDigits(retry.text).replace(
      /\[\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*\]/g,
      (_, n) => {
        const index = values.indexOf(n)
        if (index === -1) throw error
        values.splice(index, 1)
        return n
      },
    )
    if (values.length || /[[\]]/.test(restored)) throw error
    return checkNumbers(input, restored)
  }
}
