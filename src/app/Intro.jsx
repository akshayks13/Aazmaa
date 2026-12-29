import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  CircleAlert,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react'
import { useUI } from '../i18n/locale'
import { templates, shiftArt } from '../features/shift/catalogue'
import { batches, inspect } from '../../shared/shift'
import './intro.css'

const job = { ...templates.printing, trade: 'printing' }
const initial = inspect(job, { partner: 1, late: 0 })
const rush = inspect(job, { partner: 2, late: 0 }, 1)
const recovery = inspect(job, { partner: 2, late: 0 }, 2)
const duration = 5200
const reducedMotion = '(prefers-reduced-motion:reduce)'
const stages = [
  {
    label: 'Ask',
    icon: MessageCircle,
    title: 'Ask before you act',
    text: 'A customer needs 750 posters. Which print slots are already booked?',
  },
  {
    label: 'Decide',
    icon: Check,
    title: 'Make a promise',
    text: 'Reserve one partner batch. All eight print runs fit the initial plan.',
    plan: initial,
  },
  {
    label: 'Inspect',
    icon: Search,
    title: 'A paper jam changes the plan',
    text: 'Replacing the lost slot at the rush rate exceeds the budget.',
    plan: rush,
  },
  {
    label: 'Replay',
    icon: RotateCcw,
    title: 'Promise kept',
    text: 'Reserve two partner batches in advance. The same disruption now fits the budget.',
    plan: recovery,
  },
  {
    label: 'Teach',
    icon: BookOpen,
    title: 'Apply the rule elsewhere',
    text: 'Explain your rule, then test whether it works in a different profession.',
  },
]

function Slots({ plan }) {
  const ui = useUI()
  const total = plan ? batches(job) : job.slots
  return (
    <>
      <div className="introSlots" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span
            className={
              !plan
                ? i < job.reserved
                  ? 'booked'
                  : 'own'
                : i < plan.own
                  ? 'own'
                  : plan.excess && i === total - 1
                    ? 'rush'
                    : 'partner'
            }
            key={i}
            style={{ '--slot': i }}
          >
            {i + 1}
          </span>
        ))}
      </div>
      <div className="introFacts">
        {plan ? (
          <>
            <span>
              <i className="own" />
              {ui('In house')} {plan.own}
            </span>
            <span>
              <i className="partner" />
              {ui('Partner')} {plan.partner}
            </span>
          </>
        ) : (
          <>
            <span>
              <i className="booked" />
              {ui('Already booked')} {job.reserved}
            </span>
            <span>
              <i className="own" />
              {ui('Available before pickup')} {job.slots - job.reserved}
            </span>
          </>
        )}
      </div>
    </>
  )
}

function Preview() {
  const ui = useUI()
  const [step, select] = useState(0)
  const [playing, play] = useState(() => !window.matchMedia(reducedMotion).matches)
  const [visible, setVisible] = useState(false)
  const previewRef = useRef(null)
  const stage = stages[step]
  const running = playing && visible
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => {
      if (step === stages.length - 1) play(false)
      else select(step + 1)
    }, duration)
    return () => window.clearTimeout(timer)
  }, [running, step])
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.25,
    })
    observer.observe(previewRef.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const motion = window.matchMedia(reducedMotion)
    const reduce = (event) => {
      if (event.matches) play(false)
    }
    motion.addEventListener('change', reduce)
    return () => motion.removeEventListener('change', reduce)
  }, [])
  return (
    <div ref={previewRef} className="introPreview" style={{ '--preview-duration': duration + 'ms' }}>
      <div className="introPicture">
        <img src={shiftArt(job.trade)} alt="" />
        <div>
          <span className="eyebrow">{ui('Print shop')}</span>
          <h2>{ui('The concert posters')}</h2>
        </div>
        <button
          type="button"
          className="introPlayback"
          aria-label={ui(playing ? 'Pause preview' : 'Play preview')}
          title={ui(playing ? 'Pause preview' : 'Play preview')}
          onClick={() => {
            if (!playing && step === stages.length - 1) select(0)
            play(!playing)
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
      </div>
      <div className="introStepControls" role="group" aria-label={ui('How Aazmaa works')}>
        {stages.map(({ label, icon: Icon }, index) => (
          <button
            type="button"
            key={label}
            aria-pressed={index === step}
            data-complete={index < step || undefined}
            className={index === step && running ? 'progressing' : ''}
            onClick={() => {
              select(index)
              play(false)
            }}
          >
            <Icon />
            <span>{ui(label)}</span>
          </button>
        ))}
      </div>
      <div className="introStage" aria-live={playing ? 'off' : 'polite'}>
        <div className="introScene" key={step}>
          <h3>{ui(stage.title)}</h3>
          <p>{ui(stage.text)}</p>
          {step === stages.length - 1 ? (
            <div className="introTransfer">
              {[
                ['/art/bakery.webp', 'Bakery'],
                ['/art/delivery.webp', 'Delivery van'],
              ].map(([art, name]) => (
                <div key={name}>
                  <img src={art} alt="" />
                  <b>{ui(name)}</b>
                </div>
              ))}
            </div>
          ) : (
            <Slots plan={stage.plan} />
          )}
          {stage.plan && (
            <div className={'introOutcome ' + (stage.plan.excess ? 'warning' : 'success')}>
              {stage.plan.excess ? <CircleAlert /> : <Check />}
              <span>{ui(stage.plan.excess ? 'Over budget' : 'Partner cost')}</span>
              <b>
                ₹{stage.plan.cost} / ₹{job.budget}
              </b>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function Intro({ sectionRef }) {
  const ui = useUI()
  return (
    <section ref={sectionRef} className="intro storySection" aria-labelledby="intro-title" data-reveal>
      <div className="introCopy">
        <div className="eyebrow introCategory">
          <span />
          {ui('How Aazmaa works')}
        </div>
        <h2 id="intro-title">{ui('One decision changes everything.')}</h2>
        <p className="introDescription">
          {ui(
            'A promise can seem simple until something changes. Ask the right question, commit to a plan, face a disruption and replay the same situation with a better decision.',
          )}
        </p>
        <div className="actions introActions">
          <a className="btn light" href="#shift/printing">
            {ui('Try this shift')} <ArrowRight />
          </a>
        </div>
      </div>
      <Preview />
    </section>
  )
}
