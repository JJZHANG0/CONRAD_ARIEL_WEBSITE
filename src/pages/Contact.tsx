import { useTranslation } from '../i18n/useTranslation'
import { useEffect, useState } from 'react'
import { Check, Clipboard, FlaskConical, HandHeart, UsersRound } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { enquiryTypes } from '../data/content'

const interestOptions = ['Personal Use', 'Community / Eldercare Pilot', 'Technical Collaboration', 'General Enquiry']
const typeIcons = [HandHeart, UsersRound, FlaskConical]

type FormData = { name: string; email: string; organization: string; interest: string; message: string }
type FormErrors = Partial<Record<keyof FormData, string>>

const faqs = [
  { question: 'Is the product available to buy?', answer: 'This website presents a product concept. Availability, pricing, and pilot arrangements have not yet been confirmed.' },
  { question: 'Who is the project designed for?', answer: 'The current focus is women seeking additional support during independent travel and older adults with everyday mobility needs.' },
  { question: 'Does it replace a caregiver or emergency service?', answer: 'No. The concept is intended to provide additional support. It does not replace adult supervision, professional care, or emergency services.' },
  { question: 'Are the website scenarios real demonstrations?', answer: 'The 3D journeys and interactive workflows are conceptual illustrations. Any future prototype evidence should be clearly identified.' },
]

export default function Contact() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState<FormData>({ name: '', email: '', organization: '', interest: searchParams.get('interest') === 'pilot' ? 'Community / Eldercare Pilot' : '', message: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (searchParams.get('interest') === 'pilot') queueMicrotask(() => setForm((current) => ({ ...current, interest: 'Community / Eldercare Pilot' })))
  }, [searchParams])

  const update = (field: keyof FormData, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setCopied(false)
  }

  const selectInterest = (value: string) => {
    update('interest', value)
    document.getElementById('enquiry-form')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
  }

  const copyText = async (text: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return
    }
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const successful = document.execCommand('copy')
    textarea.remove()
    if (!successful) throw new Error('Copy unavailable')
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors: FormErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!form.email.trim()) nextErrors.email = 'Please enter your email.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Please enter a valid email address.'
    if (!form.interest) nextErrors.interest = 'Please choose an enquiry type.'
    if (!form.message.trim()) nextErrors.message = 'Please tell us what you would like to explore.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const firstField = Object.keys(nextErrors)[0]
      document.getElementById(firstField)?.focus()
      return
    }
    const enquiry = [
      t('ARIEL — Website Enquiry'),
      '',
      `${t('Name')}: ${form.name.trim()}`,
      `${t('Email')}: ${form.email.trim()}`,
      `${t('Organization')}: ${form.organization.trim() || t('Not provided')}`,
      `${t('Interest')}: ${t(form.interest)}`,
      '',
      t('Message:'),
      form.message.trim(),
    ].join('\n')
    try {
      await copyText(enquiry)
      setCopied(true)
    } catch {
      setErrors({ message: 'Copying is unavailable in this browser. Please select your message and copy it manually.' })
    }
  }

  return (
    <>
      <section className="contact-hero section--warm">
        <div className="page-width contact-hero__grid">
          <div><p className="eyebrow">{t("Contact the project")}</p><h1>{t("Let’s take the next")}{' '}{t("step together.")}</h1><p>{t("Interested in the concept, a future pilot, or a possible collaboration? Tell us what you would like to explore.")}</p></div>
          <figure className="contact-concept"><img src="./posters/05-contact.webp" width="1672" height="941" alt={t("ARIEL companion with a family in a community courtyard")} fetchPriority="high" /><figcaption>{t("Concept Visualization")}</figcaption></figure>
        </div>
      </section>

      <section className="section enquiry-types section--warm">
        <div className="page-width">
          <div className="section-heading"><p className="eyebrow">{t("Choose a starting point")}</p><h2>{t("What would you like")}<br />{t("to explore?")}</h2></div>
          <div className="enquiry-type-grid">
            {enquiryTypes.map((type, index) => {
              const Icon = typeIcons[index]
              const selected = form.interest === type.value
              return <button type="button" key={type.id} className={selected ? 'enquiry-type is-selected' : 'enquiry-type'} onClick={() => selectInterest(type.value)} aria-pressed={selected}><Icon size={26} strokeWidth={1.4} /><h3>{t(type.title)}</h3><p>{t(type.body)}</p><span>{selected ? <><Check size={16} />{t("Selected")}</> : t('Select this enquiry')}</span></button>
            })}
          </div>
        </div>
      </section>

      <section className="section enquiry-section">
        <div className="page-width enquiry-grid">
          <div className="enquiry-aside"><p className="eyebrow eyebrow--light">{t("Prepare an enquiry")}</p><h2>{t("A conversation")}<br />{t("starts with context.")}</h2><p>{t("Share only what is useful for an initial conversation. This preview keeps the enquiry in your browser and copies it for you.")}</p><div className="privacy-note">{t("Please avoid including sensitive personal, medical, or incident information in this enquiry.")}</div></div>
          <form id="enquiry-form" className="enquiry-form" onSubmit={onSubmit} noValidate>
            <div className="form-row">
              <div className="field"><label htmlFor="name">{t("Name")}<span>{t("Required")}</span></label><input id="name" name="name" autoComplete="name" value={form.name} onChange={(event) => update('name', event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />{errors.name && <p id="name-error" className="field-error">{t(errors.name)}</p>}</div>
              <div className="field"><label htmlFor="email">{t("Email")}<span>{t("Required")}</span></label><input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={(event) => update('email', event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />{errors.email && <p id="email-error" className="field-error">{t(errors.email)}</p>}</div>
            </div>
            <div className="field"><label htmlFor="organization">{t("Organization")}<span>{t("Optional")}</span></label><input id="organization" name="organization" autoComplete="organization" value={form.organization} onChange={(event) => update('organization', event.target.value)} /></div>
            <div className="field"><label htmlFor="interest">{t("I’m interested in")}<span>{t("Required")}</span></label><select id="interest" name="interest" value={form.interest} onChange={(event) => update('interest', event.target.value)} aria-invalid={Boolean(errors.interest)} aria-describedby={errors.interest ? 'interest-error' : undefined}><option value="">{t("Select an enquiry type")}</option>{interestOptions.map((option) => <option key={option} value={option}>{t(option)}</option>)}</select>{errors.interest && <p id="interest-error" className="field-error">{t(errors.interest)}</p>}</div>
            <div className="field"><label htmlFor="message">{t("Message")}<span>{t("Required")}</span></label><textarea id="message" name="message" rows={6} value={form.message} onChange={(event) => update('message', event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'message-error' : undefined} />{errors.message && <p id="message-error" className="field-error">{t(errors.message)}</p>}</div>
            <div className="form-submit"><button type="submit" className="button button--ice"><Clipboard size={18} />{t("Copy Enquiry")}</button><p>{t("This preview does not send messages. You can copy your enquiry; a contact channel will be added when confirmed.")}</p></div>
            {copied && <div className="copy-success" role="status"><Check size={18} />{t("Enquiry copied. No message has been sent.")}</div>}
          </form>
        </div>
      </section>

      <section className="section faq-section section--warm">
        <div className="page-width faq-grid"><div><p className="eyebrow">{t("Common questions")}</p><h2>{t("Clear answers.")}<br />{t("Honest boundaries.")}</h2></div><div className="faq-list">{faqs.map((faq, index) => <details key={faq.question} open={index === 0}><summary>{t(faq.question)}<span aria-hidden="true">+</span></summary><p>{t(faq.answer)}</p></details>)}</div></div>
      </section>
    </>
  )
}
