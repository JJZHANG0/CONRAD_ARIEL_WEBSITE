import { useTranslation } from '../i18n/useTranslation'
import { ArrowRight, Check, FileLock2, KeyRound, Route, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import ProductExplorer from '../scene/ProductExplorer'
import AppShowcase from '../components/AppShowcase'
import WorkflowCarousel from '../components/WorkflowCarousel'
import { audiences, evaluationPriorities } from '../data/content'

export default function Product() {
  const { t } = useTranslation()
  return (
    <>
      <section className="product-hero section--warm">
        <div className="page-width product-hero__grid">
          <div className="product-hero__copy">
            <p className="eyebrow">{t("The product concept")}</p>
            <h1>{t("A companion")}{' '}{t("that moves with you.")}</h1>
            <p>{t("A proposed wheeled mobile companion combining user following, everyday carrying, route awareness, and authorized event sharing.")}</p>
            <div className="product-hero__note"><span />{t("One concept. Four connected forms of support.")}</div>
          </div>
          <ProductExplorer />
        </div>
      </section>

      <section className="section section--warm audience-section">
        <div className="page-width">
          <div className="section-heading split-heading"><div><p className="eyebrow">{t("Who it is for")}</p><h2>{t("Different needs.")}<br />{t("Shared independence.")}</h2></div><p className="heading-aside">{t("Designed around the person moving, with consideration for the people and organizations who support them.")}</p></div>
          <div className="audience-grid">
            {audiences.map((audience, index) => <article key={audience.title}><span>0{index + 1}</span><h3>{t(audience.title)}</h3><p>{t(audience.body)}</p></article>)}
          </div>
        </div>
      </section>

      <AppShowcase />
      <WorkflowCarousel />

      <section className="section section--warm privacy-section">
        <div className="page-width">
          <div className="section-heading split-heading"><div><p className="eyebrow">{t("Privacy by design")}</p><h2>{t("Support should respect")}<br />{t("personal boundaries.")}</h2></div><ShieldCheck className="section-symbol" size={56} strokeWidth={1} aria-hidden="true" /></div>
          <div className="principle-grid principle-grid--three">
            <article><KeyRound size={25} strokeWidth={1.4} /><h3>{t("Permission-Based Sharing")}</h3><p>{t("Information sharing should follow clear user authorization and defined access.")}</p></article>
            <article><FileLock2 size={25} strokeWidth={1.4} /><h3>{t("Protected Event Information")}</h3><p>{t("Encryption and integrity protection are part of the proposed approach to handling relevant records.")}</p></article>
            <article><Route size={25} strokeWidth={1.4} /><h3>{t("Relevant Information, Clear Control")}</h3><p>{t("The design should make it understandable what is recorded, who may receive it, and why.")}</p></article>
          </div>
        </div>
      </section>

      <section className="section evaluation-section">
        <div className="page-width evaluation-grid">
          <div><p className="eyebrow">{t("Evaluation priorities")}</p><h2>{t("What we")}<br />{t("need to prove.")}</h2></div>
          <div><p className="evaluation-intro">{t("A useful companion must work beyond a polished demonstration. Our evaluation priorities focus on performance that matters in everyday use.")}</p><div className="evaluation-list">{evaluationPriorities.map((item) => <div key={item}><Check size={17} aria-hidden="true" /><span>{t(item)}</span><b>{t("Evaluation Priority")}</b></div>)}</div></div>
        </div>
      </section>

      <section className="section section--warm adoption-section">
        <div className="page-width">
          <div className="section-heading"><p className="eyebrow">{t("Adoption & service")}</p><h2>{t("Ways to bring companionship")}<br />{t("into everyday life.")}</h2></div>
          <div className="adoption-grid">
            <article><span>01</span><h3>{t("Hardware")}</h3><p>{t("A proposed purchase model for the physical companion.")}</p></article>
            <article><span>02</span><h3>{t("Optional Services")}</h3><p>{t("Potential subscriptions for secure event storage and authorized contact notifications.")}</p></article>
            <article><span>03</span><h3>{t("Institutional Deployment")}</h3><p>{t("Pilot and deployment packages that may include onboarding, fleet management, maintenance, and software support.")}</p></article>
          </div>
          <div className="adoption-footer"><p>{t("Pricing and service scope will be defined through product development and pilot learning.")}</p><Link to="/contact?interest=pilot" className="button button--primary">{t("Discuss a Pilot")}<ArrowRight size={18} /></Link></div>
        </div>
      </section>
    </>
  )
}
