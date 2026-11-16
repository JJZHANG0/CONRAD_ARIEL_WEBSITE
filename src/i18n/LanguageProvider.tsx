import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { isLocale, LanguageContext, storageKey, translate } from './useTranslation'
import type { Locale, Translate } from './useTranslation'

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return isLocale(saved) ? saved : 'en'
    } catch { return 'en' }
  })
  const setLocale = useCallback((next: Locale) => {
    updateLocale(next)
    try { localStorage.setItem(storageKey, next) } catch { /* Selection still works without storage. */ }
  }, [])
  const t = useCallback<Translate>((key, params) => translate(locale, key, params), [locale])
  useEffect(() => { document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale }, [locale])
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
