import { Check, ChevronDown, Globe2 } from 'lucide-react'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { isLocale, languages, useTranslation } from '../i18n/useTranslation'

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useTranslation()
  return <Menu.Root>
    <Menu.Trigger className="language-switcher" aria-label={t('Change language')}>
      <Globe2 size={16} aria-hidden="true" /><span>{languages.find(item => item.code === locale)?.label}</span><ChevronDown size={14} aria-hidden="true" />
    </Menu.Trigger>
    <Menu.Portal><Menu.Content className="language-menu" sideOffset={10} align="end">
      <Menu.RadioGroup value={locale} onValueChange={value => { if (isLocale(value)) setLocale(value) }}>
        {languages.map(language => <Menu.RadioItem className="language-option" value={language.code} key={language.code} lang={language.code}>
          <span>{language.label}</span><Menu.ItemIndicator><Check size={16} /></Menu.ItemIndicator>
        </Menu.RadioItem>)}
      </Menu.RadioGroup>
    </Menu.Content></Menu.Portal>
  </Menu.Root>
}
