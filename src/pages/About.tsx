import { useTranslation } from '../i18n/useTranslation'
import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import MomentScene from '../scene/MomentScene'
import TeamProfiles from '../components/TeamProfiles'

const principles = [
  { title: 'Independence', body: 'Support people in making their own journeys.' },
  { title: 'Practical Usefulness', body: 'Make the companion helpful in ordinary routines, including carrying daily essentials.' },
  { title: 'Responsible Connection', body: 'Treat authorization, privacy, and clear communication as product requirements.' },
  { title: 'Evidence Before Claims', body: 'Evaluate performance and distinguish demonstrated results from future goals.' },
]

const approach = [
  { title: 'Understand', body: 'Explore user needs, familiar routes, and the responsibilities of trusted contacts and service providers.' },
  { title: 'Build', body: 'Develop the mobile platform, following behavior, event-handling workflow, and user interactions.' },
  { title: 'Evaluate', body: 'Measure reliability, false alarms, usability, privacy controls, and communication performance.' },
  { title: 'Learn', body: 'Use pilot feedback to refine product scope, support requirements, and commercial assumptions.' },
]

export default function About() {
  const { t } = useTranslation()
  const location = useLocation()

  useEffect(() => {
    if (location.hash !== '#development') return
    const timer = window.setTimeout(() => document.getElementById('development')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }), 100)
    return () => window.clearTimeout(timer)
  }, [location.hash])

  return (
    <>
      <TeamProfiles />
      <section className="about-hero section--warm">
        <div className="page-width about-hero__grid">
          <div className="about-hero__copy"><p className="eyebrow">{t("Why we are here")}</p><h2>{t("Built around the freedom")}{' '}{t("to keep going.")}</h2><p>{t("An ordinary journey can mean independence: going for a walk, carrying groceries, or finding your way home. ARIEL began with a question: how could a mobile robot offer practical help while keeping trusted people better informed when something unusual happens?")}</p></div>
          <MomentScene variant="about" />
        </div>
      </section>

      <section className="section motivation-section">
        <div className="page-width motivation-grid">
          <div><p className="eyebrow eyebrow--light">{t("Our motivation")}</p><h2>{t("Everyday independence deserves thoughtful support.")}</h2></div>
          <div className="motivation-copy"><p>{t("Personal-safety apps, location sharing, wearables, cameras, and carrying aids each address different needs. Our project explores how mobile companionship, event awareness, practical carrying, and authorized communication could work together in one system.")}</p><p>{t("We focus on women seeking additional support during independent travel and older adults with everyday mobility needs, while considering the families and organizations involved in their support networks.")}</p></div>
        </div>
      </section>

      <section className="section section--warm">
        <div className="page-width">
          <div className="section-heading"><p className="eyebrow">{t("Design principles")}</p><h2>{t("A companion should earn")}<br />{t("its place in daily life.")}</h2></div>
          <div className="principle-grid about-principles">
            {principles.map((principle, index) => <article key={principle.title}><span>0{index + 1}</span><h3>{t(principle.title)}</h3><p>{t(principle.body)}</p></article>)}
          </div>
        </div>
      </section>

      <section id="development" className="section development-section">
        <div className="page-width">
          <div className="section-heading split-heading"><div><p className="eyebrow">{t("Development Approach")}</p><h2>{t("From an idea")}<br />{t("to evidence.")}</h2></div><p className="heading-aside">{t("An intended way of working, with room to learn from real people and real conditions.")}</p></div>
          <div className="approach-grid">
            {approach.map((step, index) => <article key={step.title}><div className="approach-marker"><span>0{index + 1}</span><i /></div><h3>{t(step.title)}</h3><p>{t(step.body)}</p></article>)}
          </div>
          <p className="approach-note">{t("These steps describe our intended development approach, rather than a claim that every stage has been completed.")}</p>
        </div>
      </section>

      <section className="section team-section section--warm">
        <div className="page-width team-grid"><p className="eyebrow">{t("The project")}</p><div><h2>{t("A student-led project,")}<br />{t("built through collaboration.")}</h2><p>{t("ARIEL is a student-led innovation project exploring the intersection of robotics, personal safety, and everyday independence.")}</p><p className="team-note">{t("Team profiles will be added as project information is confirmed.")}</p></div></div>
      </section>

      <section className="section collaboration-section">
        <div className="page-width collaboration-inner"><p className="eyebrow eyebrow--light">{t("Collaborate with us")}</p><h2>{t("Help shape")}<br />{t("a useful companion.")}</h2><p>{t("We welcome conversations with prospective users, families, community organizations, eldercare providers, and technical collaborators.")}</p><Link to="/contact" className="button button--ice">{t("Start a Conversation")}<ArrowRight size={18} /></Link></div>
      </section>
    </>
  )
}
