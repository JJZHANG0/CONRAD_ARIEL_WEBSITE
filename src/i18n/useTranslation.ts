import { createContext, useContext } from 'react'
import catalog from './catalog.json'

export type Locale = 'en' | 'zh' | 'es' | 'ja'
export const languages: { code: Locale; label: string }[] = [
  { code: 'en', label: 'English' }, { code: 'zh', label: '中文' },
  { code: 'es', label: 'Español' }, { code: 'ja', label: '日本語' },
]
export const storageKey = 'runner-companion.locale'
export function isLocale(value: unknown): value is Locale {
  return languages.some(language => language.code === value)
}
type Params = Record<string, string | number>
export function translate(locale: Locale, key: string, params?: Params) {
  const entry = (catalog as Record<string, Record<string, string>>)[key]
  const value = locale === 'en' ? key : entry?.[locale] ?? key
  return value.replace(/\{(\w+)\}/g, (token, name: string) => String(params?.[name] ?? token))
}
export type Translate = (key: string, params?: Params) => string
export const LanguageContext = createContext<{ locale: Locale; setLocale: (locale: Locale) => void; t: Translate }>({
  locale: 'en', setLocale: () => {}, t: (key, params) => translate('en', key, params),
})
export function useTranslation() { return useContext(LanguageContext) }
