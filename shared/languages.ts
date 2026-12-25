export const langNames = {
  en: 'English',
  hi: 'हिन्दी',
  kn: 'ಕನ್ನಡ',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  ml: 'മലയാളം',
  mr: 'मराठी',
  bn: 'বাংলা',
  gu: 'ગુજરાતી',
  pa: 'ਪੰਜਾਬੀ',
  od: 'ଓଡ଼ିଆ',
}
export type Language = keyof typeof langNames
export function languageCode(lang: string) {
  if (!Object.hasOwn(langNames, lang)) throw Error('Unsupported language.')
  return lang + '-IN'
}
const scripts: [Language, RegExp][] = [
  ['kn', /\p{Script=Kannada}/u],
  ['ta', /\p{Script=Tamil}/u],
  ['te', /\p{Script=Telugu}/u],
  ['ml', /\p{Script=Malayalam}/u],
  ['bn', /\p{Script=Bengali}/u],
  ['gu', /\p{Script=Gujarati}/u],
  ['pa', /\p{Script=Gurmukhi}/u],
  ['od', /\p{Script=Oriya}/u],
]
export function sourceLanguage(text: string, preferred = 'en'): Language {
  if (/\p{Script=Devanagari}/u.test(text))
    return /[ळऱ]|(?:आहे|आणि|माझ|करा|पाहिजे|नाही|तुम्ह)/u.test(text)
      ? 'mr'
      : /(?:है|हैं|मुझे|नहीं|की |चाहिए|करें)/u.test(text)
        ? 'hi'
        : preferred === 'mr'
          ? 'mr'
          : 'hi'
  return scripts.find(([, pattern]) => pattern.test(text))?.[0] ?? 'en'
}
export function normalizeDigits(text: string) {
  return text.replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/gu, (d) => String((d.charCodeAt(0) & 15) - 6))
}
