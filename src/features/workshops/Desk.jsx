import { kit } from './catalogue'
import { Tailor } from './tables/Tailor'
import { Printer } from './tables/Printer'
import { Baker } from './tables/Baker'
export function Desk({ job, ...props }) {
  const Tool = [Tailor, Printer, Baker][job],
    I = kit[job].icon
  return (
    <div className="panel desk">
      <div className="panelTitle">
        <I />
        {kit[job].tool}
      </div>
      <Tool {...props} />
    </div>
  )
}
