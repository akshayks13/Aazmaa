import template from './portable.html?raw'
import { portable } from '../../../shared/portable'
import { practiceSchema } from '../../../shared/practice'

export function downloadCase(item, offline = false, language = 'en', ui, translateCases = false) {
  const body = offline
    ? portable(template, [item], {
        language,
        translations: language === 'en' ? {} : { [language]: ui },
        translateCases,
      })
    : JSON.stringify(practiceSchema.parse(item), null, 2)
  const blob = new Blob([body], { type: offline ? 'text/html;charset=utf-8' : 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = offline ? 'Aazmaa.html' : 'aazmaa-case.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
