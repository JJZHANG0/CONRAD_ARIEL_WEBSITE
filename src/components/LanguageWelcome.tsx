import { useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowRight, Check, Globe2, X } from 'lucide-react'
import { languages, useTranslation } from '../i18n/useTranslation'

// A new page load is a new visit; route changes do not show the dialog again.
export default function LanguageWelcome() {
  const { locale, setLocale, t } = useTranslation()
  const [open, setOpen] = useState(true)
  const selectedLanguage = useRef<HTMLButtonElement>(null)
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Portal><Dialog.Overlay className="welcome-overlay" /><Dialog.Content className="welcome-dialog" onOpenAutoFocus={event => { event.preventDefault(); selectedLanguage.current?.focus() }}>
      <div className="welcome-mark"><Globe2 size={24} /><span>{t('ARIEL')}</span></div>
      <Dialog.Title>{t('Choose your language.')}</Dialog.Title>
      <Dialog.Description>{t('Make yourself at home. You can change this anytime.')}</Dialog.Description>
      <div className="welcome-languages">
        {languages.map(language => <button type="button" key={language.code} ref={locale === language.code ? selectedLanguage : undefined} lang={language.code} aria-pressed={locale === language.code} onClick={() => setLocale(language.code)}>
          <span>{language.label}</span>{locale === language.code && <Check size={20} aria-hidden="true" />}
        </button>)}
      </div>
      <Dialog.Close className="button button--primary welcome-continue">{t('Continue')}<ArrowRight size={18} aria-hidden="true" /></Dialog.Close>
      <Dialog.Close className="welcome-close" aria-label={t('Close language selection')}><X size={20} /></Dialog.Close>
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>
}
