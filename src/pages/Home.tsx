import { useTranslation } from '../i18n/useTranslation'
import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, Footprints, Radar, Send, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import JourneyCanvas from '../scene/JourneyCanvas'
import { features, journeyStages } from '../data/content'

const featureIcons = {
  follow: Footprints,
  carry: ShoppingBag,
  detect: Radar,
  connect: Send,
}

export default function Home() {
  const { t } = useTranslation()
  const journeyRef = useRef<HTMLElement>(null)
  const progressRef = useRef(0)
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState(0)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    let ticking = false
    const update = () => {
      const element = journeyRef.current
      if (!element) return
      const rect = element.getBoundingClientRect()
      const distance = element.offsetHeight - window.innerHeight
      const next = Math.min(1, Math.max(0, -rect.top / Math.max(distance, 1)))
      progressRef.current = next
      setProgress(next)
      setStage(Math.min(4, Math.floor(next * 5)))
      ticking = false
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const goToProgress = (value: number) => {
    const element = journeyRef.current
    if (!element) return
    const top = element.getBoundingClientRect().top + window.scrollY
    const target = top + (element.offsetHeight - window.innerHeight) * value
    window.scrollTo({ top: target, behavior: reduced ? 'instant' : 'smooth' })
  }

  const intro = progress < 0.065
  const finale = progress > 0.994
  const night = stage === 2 && !intro

  return (
    <>
      <section ref={journeyRef} className={`journey ${night ? 'journey--night' : ''}`} aria-label={t("A five-stage journey through life")}>
        <div className="journey-sticky">
          <JourneyCanvas progressRef={progressRef} />
          <div className="journey-shade" aria-hidden="true" />

          <div className={`journey-intro journey-copy ${intro ? 'is-visible' : ''}`} aria-hidden={!intro}>
            <p className="eyebrow">{t("A mobile companion for safer everyday journeys")}</p>
            <h1>{t("Every Stage.")}<br />{t("By Your Side.")}</h1>
            <p className="hero-lede">{t("Life changes with every step. We are exploring a companion that moves with you—helping carry the everyday and connect you with trusted support when it matters.")}</p>
            <div className="hero-actions">
              <button type="button" className="button button--primary" onClick={() => goToProgress(0.075)}>{t("Begin the Journey")}<ArrowDown size={18} /></button>
              <Link to="/product" className="button button--secondary">{t("Explore the Product")}<ArrowRight size={18} /></Link>
            </div>
          </div>

          {journeyStages.map((item, index) => {
            const visible = !intro && !finale && stage === index
            return (
              <article key={item.name} className={`stage-copy journey-copy ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
                <p className="stage-kicker">{t("Stage 0")}{index + 1} <span /> {t(item.name)}</p>
                <h2>{t(item.title)}</h2>
                <p>{t(item.body)}</p>
                <span className="concept-tag">{t(item.tag)}</span>
              </article>
            )
          })}

          <div className={`journey-finale journey-copy ${finale ? 'is-visible' : ''}`} aria-hidden={!finale}>
            <p className="eyebrow">{t("Different journeys. One enduring idea.")}</p>
            <h2>{t("Every Stage.")}<br />{t("By Your Side.")}</h2>
            <p>{t("Independence supported by companionship.")}</p>
            <Link to="/product" className="button button--primary">{t("Meet the Companion")}<ArrowRight size={18} /></Link>
          </div>

          <div className="journey-meta">
            <span>{t("Concept Visualization")}</span>
            <span>{t("A vision of lifelong companionship.")}</span>
          </div>
          <nav className="journey-rail" aria-label={t("Life stages")}>
            {journeyStages.map((item, index) => (
              <button key={item.name} type="button" className={stage === index ? 'is-active' : ''} onClick={() => goToProgress(index / 5 + 0.025)} aria-label={t('Go to {stage}', {stage:t(item.name)})} aria-current={stage === index ? 'step' : undefined}>
                <span>0{index + 1}</span><i />
              </button>
            ))}
          </nav>
          <button className="scroll-cue" type="button" onClick={() => goToProgress(Math.min(1, progress + 0.08))}>
            <span>{t("Scroll to move through life")}</span><ArrowDown size={16} aria-hidden="true" />
          </button>
        </div>
      </section>

      <section id="overview" className="section section--warm overview-section">
        <div className="page-width">
          <div className="section-heading split-heading">
            <div><p className="eyebrow">{t("The companion concept")}</p><h2>{t("Designed around")}<br />{t("the everyday.")}</h2></div>
            <div className="heading-aside"><p>{t("ARIEL brings practical mobility support and connected event awareness into one proposed wheeled companion.")}</p><Link to="/product" className="text-link">{t("Discover How It Works")}<ArrowRight size={18} /></Link></div>
          </div>
          <div className="feature-list">
            {features.map((feature, index) => {
              const Icon = featureIcons[feature.icon as keyof typeof featureIcons]
              return (
                <article className="feature-row" key={feature.title}>
                  <span className="feature-number">0{index + 1}</span>
                  <Icon className="feature-icon" size={28} strokeWidth={1.4} aria-hidden="true" />
                  <h3>{t(feature.title)}</h3>
                  <p>{t(feature.body)}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section development-callout">
        <div className="page-width development-grid">
          <p className="eyebrow eyebrow--light">{t("Project status")}</p>
          <div>
            <h2>{t("A clear vision.")}<br />{t("An honest development journey.")}</h2>
            <p>{t("We are developing the concept around following reliability, useful carrying support, event detection, and responsible information sharing. Prototype evidence and validated results will be distinguished from simulations as development progresses.")}</p>
            <Link to="/about#development" className="button button--ice">{t("Our Development Approach")}<ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </>
  )
}
