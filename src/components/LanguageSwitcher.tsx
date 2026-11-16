import { Globe2 } from 'lucide-react'
import { isLocale, languages, useTranslation } from '../i18n/useTranslation'

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useTranslation()
  return <label className="language-switcher">
    <Globe2 size={16} aria-hidden="true" />
    <select value={locale} aria-label={t('Change language')} onChange={event => {
      if (isLocale(event.target.value)) setLocale(event.target.value)
    }}>
      {languages.map(language => <option key={language.code} value={language.code} lang={language.code}>{language.label}</option>)}
    </select>
  </label>
}
