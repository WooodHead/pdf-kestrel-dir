import type { SiteLocale } from '../i18n-prefix-seo'
import { en, type Dict, type DictKey } from './en'

export type { Dict, DictKey }
export { en }

const loaders: Record<Exclude<SiteLocale, 'en'>, () => Promise<Partial<Dict>>> = {
  zh: async () => (await import('./locales/zh')).dict,
  'zh-tw': async () => (await import('./locales/zh-tw')).dict,
  es: async () => (await import('./locales/es')).dict,
  de: async () => (await import('./locales/de')).dict,
  fr: async () => (await import('./locales/fr')).dict,
  ja: async () => (await import('./locales/ja')).dict,
  ko: async () => (await import('./locales/ko')).dict,
  pt: async () => (await import('./locales/pt')).dict,
  it: async () => (await import('./locales/it')).dict,
  nl: async () => (await import('./locales/nl')).dict,
  ru: async () => (await import('./locales/ru')).dict,
  pl: async () => (await import('./locales/pl')).dict,
  tr: async () => (await import('./locales/tr')).dict,
  vi: async () => (await import('./locales/vi')).dict,
  id: async () => (await import('./locales/id')).dict,
}

const cache = new Map<SiteLocale, Dict>([['en', en]])

export async function loadDict(locale: SiteLocale): Promise<Dict> {
  const cached = cache.get(locale)
  if (cached) return cached
  if (locale === 'en') return en
  const partial = await loaders[locale]()
  const merged = { ...en, ...partial } as Dict
  cache.set(locale, merged)
  return merged
}

export function getCachedDict(locale: SiteLocale): Dict {
  return cache.get(locale) ?? en
}

export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`))
}
