import { useTranslation } from '../i18n/useTranslation'
import { useRef, useState } from 'react'
import { ArrowRight, Check, FileLock2, KeyRound, Route, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import ProductExplorer from '../scene/ProductExplorer'
import { audiences, evaluationPriorities, workflow } from '../data/content'

function WorkflowIllustration({ active }: { active: number }) {
  const { t } = useTranslation()
  return (
    <svg className="workflow-illustration" viewBox="0 0 640 320" role="img" aria-label={t('{step} concept illustration', {step:t(workflow[active].name)})}>
      <rect width="640" height="320" fill="#e8e6de" />
      <path d="M0 244C180 214 355 274 640 216V320H0Z" fill="#c9c5ba" />
      <path d="M0 253C195 223 377 281 640 228" fill="none" stroke="#f4f1ea" strokeWidth="2" strokeDasharray="8 12" />
      <g transform="translate(132 102)">
        <circle cx="0" cy="0" r="20" fill="#c98f70" />
        <path d="M-5 23L-12 105M-8 52L-48 84M-5 55L30 83M-12 105L-43 158M-12 105L18 158" fill="none" stroke="#101c30" strokeWidth="18" strokeLinecap="round" />
        <path d="M-19 22Q0 10 16 28" fill="none" stroke="#9ecbdd" strokeWidth="7" strokeLinecap="round" />
      </g>
      <g transform="translate(355 152)">
        <rect x="-62" y="-25" width="124" height="83" rx="25" fill="#f4f1ea" stroke="#b8b8af" />
        <rect x="-67" y="53" width="134" height="28" rx="12" fill="#30343b" />
        <circle cx="-43" cy="83" r="24" fill="#30343b" /><circle cx="43" cy="83" r="24" fill="#30343b" />
        <circle cx="-43" cy="83" r="9" fill="#9ecbdd" /><circle cx="43" cy="83" r="9" fill="#9ecbdd" />
        <rect x="48" y="1" width="16" height="29" rx="6" fill="#101c30" />
        <path d="M-36-25V-48H30V-25" fill="#d2c7b4" stroke="#b8b8af" />
      </g>
      {active === 0 && <g fill="none" stroke="#668f9e" strokeWidth="3"><path d="M195 180Q260 140 310 183" strokeDasharray="5 9" /><path d="M282 164L309 183L281 197" /><circle cx="260" cy="155" r="5" fill="#9ecbdd" /></g>}
      {active === 1 && <g fill="none" stroke="#668f9e" strokeWidth="3"><path d="M424 147Q466 153 478 191" /><path d="M432 125Q494 134 512 190" /><path d="M202 84Q240 50 278 83" strokeDasharray="4 8" /><circle cx="241" cy="76" r="30" stroke="#9ecbdd" /><path d="M241 59V79L256 89" stroke="#101c30" /></g>}
      {active === 2 && <g transform="translate(474 45)"><rect width="108" height="132" rx="8" fill="#f4f1ea" stroke="#9ca9a8" /><path d="M22 31H84M22 52H72M22 73H82" stroke="#788689" strokeWidth="4" /><path d="M54 92L68 101L88 82" fill="none" stroke="#557d89" strokeWidth="5" /></g>}
      {active === 3 && <g><path d="M428 111Q494 63 548 102" fill="none" stroke="#668f9e" strokeWidth="3" strokeDasharray="6 8" /><circle cx="554" cy="102" r="37" fill="#101c30" /><circle cx="554" cy="91" r="10" fill="#f4f1ea" /><path d="M535 121Q554 100 573 121" fill="none" stroke="#f4f1ea" strokeWidth="8" strokeLinecap="round" /><path d="M482 63L493 74L514 50" fill="none" stroke="#557d89" strokeWidth="5" /></g>}
      <text x="28" y="42" fill="#59656c" fontSize="13" letterSpacing="2">{t("ILLUSTRATIVE WORKFLOW · NOT LIVE DEVICE DATA")}</text>
    </svg>
  )
}

export default function Product() {
  const { t } = useTranslation()
  const [activeStep, setActiveStep] = useState(0)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const onTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const direction = event.key === 'ArrowRight' ? 1 : -1
    const next = (index + direction + workflow.length) % workflow.length
    setActiveStep(next)
    tabRefs.current[next]?.focus()
  }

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

      <section className="section workflow-section">
        <div className="page-width">
          <div className="section-heading"><p className="eyebrow eyebrow--light">{t("Proposed workflow")}</p><h2>{t("From moving together")}<br />{t("to staying connected.")}</h2></div>
          <div className="workflow-tabs" role="tablist" aria-label={t("Companion workflow")}>
            {workflow.map((step, index) => (
              <button key={step.name} ref={(element) => { tabRefs.current[index] = element }} type="button" role="tab" aria-selected={activeStep === index} aria-controls="workflow-panel" className={activeStep === index ? 'is-active' : ''} onClick={() => setActiveStep(index)} onKeyDown={(event) => onTabKeyDown(event, index)}>
                <span>0{index + 1}</span>{t(step.name)}
              </button>
            ))}
          </div>
          <div id="workflow-panel" className="workflow-panel" role="tabpanel">
            <WorkflowIllustration active={activeStep} />
            <div className="workflow-copy" key={activeStep}><p>0{activeStep + 1} / 04</p><h3>{t(workflow[activeStep].name)}</h3><p>{t(workflow[activeStep].body)}</p></div>
          </div>
          <p className="workflow-disclaimer">{t("Illustrative workflow. Event detection and notification do not guarantee prevention, rescue, or a response from a contact.")}</p>
        </div>
      </section>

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
