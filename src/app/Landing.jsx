import { useEffect, useRef } from 'react'
import {
  ArrowDown,
  ArrowRight,
  AudioLines,
  CheckCircle2,
  Globe2,
  GraduationCap,
  Layers,
  MessageCircle,
  RotateCcw,
} from 'lucide-react'
import { useUI } from '../i18n/locale'
import { useApp } from './context'
import { Intro } from './Intro'
import './landing.css'

const waveHeights = [12, 23, 15, 32, 20, 34, 14, 24, 10]

function VoiceWave() {
  return (
    <div className="voiceWave" aria-hidden="true">
      {waveHeights.map((height, index) => (
        <i key={index} style={{ height, '--wave': index }} />
      ))}
    </div>
  )
}

function HeroScene() {
  const ui = useUI()
  function followPointer(event) {
    if (event.pointerType !== 'mouse') return
    const scene = event.currentTarget
    const bounds = scene.getBoundingClientRect()
    scene.style.setProperty(
      '--scene-x',
      ((event.clientX - bounds.left) / bounds.width - 0.5) * 12 + 'px',
    )
    scene.style.setProperty(
      '--scene-y',
      ((event.clientY - bounds.top) / bounds.height - 0.5) * 12 + 'px',
    )
  }
  return (
    <div
      className="landingScene"
      onPointerMove={followPointer}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty('--scene-x')
        event.currentTarget.style.removeProperty('--scene-y')
      }}
    >
      <div className="landingArt">
        <img src="/art/apprenticeship.webp" alt="" />
      </div>
      <div className="landingVoice">
        <div className="landingVoiceIcon">
          <AudioLines />
        </div>
        <div>
          <strong>{ui('Live customer practice')}</strong>
          <small>{ui('Ask before you act')}</small>
        </div>
        <VoiceWave />
      </div>
      <div className="landingReceipt">
        <small>
          {ui('Print shop')} · {ui('Replay')}
        </small>
        <strong>
          ₹600 <ArrowRight /> ₹400
        </strong>
        <span>
          <CheckCircle2 size={17} /> {ui('Promise kept')}
        </span>
      </div>
    </div>
  )
}

function LearningCapabilities() {
  const ui = useUI()
  return (
    <section
      className="landingCapabilities storySection"
      aria-labelledby="capabilities-title"
      data-reveal
    >
      <div className="landingSectionHeading">
        <h2 id="capabilities-title">{ui('Learning that goes beyond one job.')}</h2>
        <p>
          {ui(
            'Build confidence in conversation, judgement and teaching through everyday workplace situations.',
          )}
        </p>
      </div>
      <div className="landingFeatureGrid">
        <article className="landingFeature voiceFeature">
          <div className="featureVisual voiceVisual">
            <img src="/art/reporting.webp" alt="" loading="lazy" />
            <div className="featureBubble">
              <MessageCircle size={19} />
              <span>{ui('Ask before you act')}</span>
              <VoiceWave />
            </div>
          </div>
          <div className="featureContent">
            <h3>{ui('Speak in your own language.')}</h3>
            <p>
              {ui(
                'Ask simulated customers questions by voice or text, in regional languages or naturally mixed with English.',
              )}
            </p>
            <a href="#practice/delivery">
              {ui('Explore voice practice')} <ArrowRight size={17} />
            </a>
          </div>
        </article>
        <article className="landingFeature ruleFeature">
          <div className="featureVisual ruleVisual">
            <div className="ruleIllustration">
              <div>
                <small>{ui('First attempt')}</small>
                <strong>2 / 4</strong>
                <div className="ruleDots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <RotateCcw aria-hidden="true" />
              <div>
                <small>{ui('Replay')}</small>
                <strong>4 / 4</strong>
                <div className="ruleDots complete" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            </div>
          </div>
          <div className="featureContent">
            <h3>{ui('Teach a rule. Test it anywhere.')}</h3>
            <p>
              {ui(
                'Explain what you learned to an AI apprentice. Test that instruction on new orders and improve it when it fails.',
              )}
            </p>
            <a href="#lab">
              {ui('Rule lab')} <ArrowRight size={17} />
            </a>
          </div>
        </article>
        <article className="landingFeature classroomFeature">
          <div className="featureVisual classroomVisual">
            <img src="/art/classroom.webp" alt="" loading="lazy" />
            <div className="featureBubble">
              <GraduationCap size={20} />
              {ui('Offline classroom')}
            </div>
          </div>
          <div className="featureContent">
            <h3>{ui('Turn experience into practice.')}</h3>
            <p>
              {ui(
                'Create exercises from stories, documents and voice notes, then share them with a classroom.',
              )}
            </p>
            <a href="#studio">
              {ui('Teach from experience')} <ArrowRight size={17} />
            </a>
          </div>
        </article>
      </div>
    </section>
  )
}

export function Landing() {
  const ui = useUI()
  const { live, invited, dialog } = useApp()
  const storyRef = useRef(null)
  const landingRef = useRef(null)
  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion:reduce)').matches)
      return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('storyRevealed')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12 },
    )
    landingRef.current.querySelectorAll('[data-reveal]').forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])
  return (
    <div className="landing" ref={landingRef}>
      <section className="landingHero" aria-labelledby="landing-title">
        <div className="landingCopy">
          <div className="eyebrow landingEyebrow">
            <span />
            {ui('Voice-first apprenticeship')}
          </div>
          <h1 id="landing-title">{ui('Make the mistake here first.')}</h1>
          <p>
            {ui(
              'Practise real workplace decisions with AI customers. See the consequences, replay your choices and build skills you can use in other professions.',
            )}
          </p>
          <div className="actions landingActions">
            <a className="btn gold" href="#workshops">
              {ui('Start practising')} <ArrowRight />
            </a>
            <button
              className="btn landingSecondary"
              type="button"
              onClick={() =>
                storyRef.current.scrollIntoView({
                  behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches
                    ? 'auto'
                    : 'smooth',
                  block: 'start',
                })
              }
            >
              {ui('See how it works')} <ArrowDown />
            </button>
            {invited && !live && (
              <button type="button" className="btn landingSecondary" onClick={() => dialog('access')}>
                <AudioLines /> {ui('Unlock live features')}
              </button>
            )}
          </div>
          <div className="landingFeatures">
            <span>
              <Globe2 /> {ui('11 languages')}
            </span>
            <span>
              <AudioLines /> {ui('Voice and mixed-language input')}
            </span>
          </div>
        </div>
        <HeroScene />
      </section>
      <Intro sectionRef={storyRef} />
      <LearningCapabilities />
      <section className="landingClosing storySection" data-reveal>
        <div>
          <h2>{ui('Your next decision awaits.')}</h2>
          <p>
            {ui(
              'Explore workshops, complete a skill path or build a practice case from your own experience.',
            )}
          </p>
        </div>
        <div className="actions">
          <a className="btn primary" href="#workshops">
            {ui('Explore workshops')} <ArrowRight />
          </a>
          <a className="btn light" href="#paths">
            <Layers /> {ui('Skill paths')}
          </a>
        </div>
      </section>
    </div>
  )
}
