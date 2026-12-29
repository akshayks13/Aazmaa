// Separate file entry. No status calls, remote content, credentials or other cases.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AppCtx, langNames } from '../src/app/context'
import { translator } from '../src/i18n/locale'
import { Play } from '../src/features/shift/Shift'
import { shiftSchema } from '../shared/shift'
import { templates } from '../src/features/shift/catalogue'
const packed = document.querySelector('meta[name="shift-data"]').content
const input = packed.startsWith('%')
  ? JSON.parse(decodeURIComponent(packed))
  : { job: { ...templates.printing, trade: 'printing' }, lang: 'en' }
const job = shiftSchema.parse(input.job)
const { languages, images, recordings } = JSON.parse(document.getElementById('resources').textContent)
function Exercise() {
  const [lang, select] = useState(Object.hasOwn(langNames, input.lang) ? input.lang : 'en')
  const [runs, remember] = useState([])
  const [message, notify] = useState('')
  const ui = translator(languages[lang] || {})
  return (
    <AppCtx.Provider value={{ lang, ui, live: false, offline: true, notify, recordings }}>
      <div className="wrap shift" lang={lang === 'od' ? 'or' : lang}>
        <div className="shiftNav">
          <strong className="brand">
            <img width="37" height="37" src={images.mark} alt="" />
            Aazmaa
          </strong>
          <select
            style={{ width: 'auto' }}
            value={lang}
            aria-label={ui('Change language')}
            onChange={(e) => select(e.target.value)}
          >
            {Object.entries(langNames).map(([k, name]) => (
              <option key={k} value={k}>
                {name}
              </option>
            ))}
          </select>
        </div>
        {message && <p role="status">{ui(message)}</p>}
        <Play
          artwork={images[job.trade]}
          job={job}
          jobKey={'file-' + JSON.stringify(job)}
          runs={runs}
          remember={remember}
        />
      </div>
    </AppCtx.Provider>
  )
}
createRoot(document.getElementById('root')).render(<Exercise />)
