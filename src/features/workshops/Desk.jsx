import { useUI } from '../../i18n/locale'
import { kit } from './catalogue'
import { Tailor } from './tables/Tailor'
import { Printer } from './tables/Printer'
import { Baker } from './tables/Baker'
export function Desk({ job, ...props }) {
  const ui = useUI()

  const Tool = [Tailor, Printer, Baker][job],
    I = kit[job].icon
  return (
    <div className="panel desk">
      <div className="panelTitle">
        <I />
        {ui(kit[job].tool)}
      </div>
      <Tool {...props} />
    </div>
  )
}
