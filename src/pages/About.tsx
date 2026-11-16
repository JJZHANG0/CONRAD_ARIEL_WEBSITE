import { useTranslation } from '../i18n/useTranslation'
import { useEffect } from 'react'
import { ArrowRight, Footprints, Hand, Users } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import TeamProfiles from '../components/TeamProfiles'

const principles = [
  { icon: Footprints, title: 'Room to be independent.', body: 'The person chooses the destination. ARIEL is designed to follow their lead.' },
  { icon: Hand, title: 'Help with the everyday.', body: 'A walk, a bag of groceries, the route home. We start with familiar needs.' },
  { icon: Users, title: 'Connection by choice.', body: 'People decide what to share and who belongs in their circle.' },
]
const progress = [
  { title: 'Product design', body: 'A visual concept and an interactive 3D study to explore the form.', status: 'Concept' },
  { title: 'iOS App', body: 'A working interface demo for control, maps and family permissions.', status: 'Demo' },
  { title: 'Real-world testing', body: 'Hardware integration and everyday trials are the next steps.', status: 'Ahead' },
]
export default function About() {
  const { t } = useTranslation()
  const location = useLocation()
  useEffect(() => {
    if (location.hash !== '#development') return
    const timer = window.setTimeout(() => document.getElementById('development')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }), 100)
    return () => window.clearTimeout(timer)
  }, [location.hash])
  return <>
    <TeamProfiles />
    <section className="section about-story">
      <div className="page-width about-story__grid">
        <div><p className="eyebrow">{t('Why ARIEL')}</p><h2>{t('More room\nfor everyday life.')}</h2><p>{t('We are a student team building a mobile companion for everyday journeys. We want practical help to feel easy to live with.')}</p><p>{t('ARIEL brings a wheeled companion and an App together. We are developing the design, trying the interactions, and learning what needs to work in the real world.')}</p></div>
        <figure><img src="./media/robothero.webp" width="869" height="696" alt={t('ARIEL product concept reference')} loading="lazy"/><figcaption>{t('Product concept · ARIEL')}</figcaption></figure>
      </div>
      <div className="page-width about-values">{principles.map(item=><article key={item.title}><item.icon size={25} strokeWidth={1.4}/><h3>{t(item.title)}</h3><p>{t(item.body)}</p></article>)}</div>
    </section>
    <section id="development" className="section development-section">
      <div className="page-width"><div className="section-heading"><p className="eyebrow">{t('In progress')}</p><h2>{t('What we are working on.')}</h2></div>
        <div className="development-cards">{progress.map((item,index)=><article key={item.title}><div><span>0{index+1}</span><b>{t(item.status)}</b></div><h3>{t(item.title)}</h3><p>{t(item.body)}</p></article>)}</div>
      </div>
    </section>
    <section className="section about-invitation"><div className="page-width"><div><p className="eyebrow">{t('Talk with the team')}</p><h2>{t('Tell us about your everyday.')}</h2><p>{t('Where would a companion help? We would like to hear from you.')}</p></div><Link to="/contact" className="button button--primary">{t('Start a Conversation')}<ArrowRight size={18}/></Link></div></section>
  </>
}
