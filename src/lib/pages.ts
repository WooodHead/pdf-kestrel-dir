import { bySlug, categories, categoryLabels, engines, origin, siteName, verified, type Category, type Engine } from '../data/model'
import { budgetCases, caseBySlug, pairBySlug, pairs, type BudgetCase, type PairItem } from '../data/collections'
import { faqHome, guideMetas, type GuideMeta } from '../data/questions'
import {
  buildMultilingualSeoHead,
  extractLocaleFromPathname,
  LOCALE_DESCRIPTORS,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
  type SiteLocale,
} from './i18n-prefix-seo'
import { getCachedDict } from './i18n'

export type PageView =
  | { kind: 'home' }
  | { kind: 'bench' }
  | { kind: 'category'; category: Category }
  | { kind: 'engine'; engine: Engine }
  | { kind: 'compare'; slugs: string[]; pair?: PairItem }
  | { kind: 'cases' }
  | { kind: 'case'; item: BudgetCase }
  | { kind: 'guides' }
  | { kind: 'guide'; meta: GuideMeta }
  | { kind: 'pricing' }
  | { kind: 'export' }
  | { kind: 'submit' }
  | { kind: 'discovered' }
  | { kind: 'account' }
  | { kind: 'feedback' }
  | { kind: 'about' }
  | { kind: 'privacy' }
  | { kind: 'terms' }
  | { kind: 'refund' }
  | { kind: 'notfound' }

export function resolvePage(pathname: string, search = ''): PageView {
  const bare = stripLocalePrefix(pathname).replace(/\/+$/, '') || '/'
  if (bare === '/') return { kind: 'home' }
  if (bare === '/bench') return { kind: 'bench' }
  if (bare === '/cases') return { kind: 'cases' }
  if (bare === '/guides') return { kind: 'guides' }
  if (bare === '/pricing') return { kind: 'pricing' }
  if (bare === '/export') return { kind: 'export' }
  if (bare === '/submit') return { kind: 'submit' }
  if (bare === '/discovered') return { kind: 'discovered' }
  if (bare === '/account') return { kind: 'account' }
  if (bare === '/feedback') return { kind: 'feedback' }
  if (bare === '/about') return { kind: 'about' }
  if (bare === '/privacy') return { kind: 'privacy' }
  if (bare === '/terms') return { kind: 'terms' }
  if (bare === '/refund') return { kind: 'refund' }

  if (bare === '/compare') {
    const params = new URLSearchParams(search)
    const raw = params.get('items') || ''
    const slugs = raw.split(',').filter((s) => Boolean(bySlug[s])).slice(0, 4)
    return { kind: 'compare', slugs }
  }

  const catMatch = bare.match(/^\/category\/([a-z0-9-]+)$/)
  if (catMatch && (categories as readonly string[]).includes(catMatch[1])) {
    return { kind: 'category', category: catMatch[1] as Category }
  }

  const engMatch = bare.match(/^\/engines\/([a-z0-9-]+)$/)
  if (engMatch && bySlug[engMatch[1]]) {
    return { kind: 'engine', engine: bySlug[engMatch[1]] }
  }

  const pairMatch = bare.match(/^\/compare\/([a-z0-9-]+)$/)
  if (pairMatch) {
    const pair = pairBySlug(pairMatch[1])
    if (pair) return { kind: 'compare', slugs: [pair.a.slug, pair.b.slug], pair }
  }

  const caseMatch = bare.match(/^\/cases\/([a-z0-9-]+)$/)
  if (caseMatch) {
    const item = caseBySlug(caseMatch[1])
    if (item) return { kind: 'case', item }
  }

  const guideMatch = bare.match(/^\/guides\/([a-z0-9-]+)$/)
  if (guideMatch) {
    const meta = guideMetas.find((g) => g.slug === guideMatch[1])
    if (meta) return { kind: 'guide', meta }
  }

  return { kind: 'notfound' }
}

const BILINGUAL_KINDS = new Set<PageView['kind']>(['guide', 'about', 'privacy', 'terms', 'refund'])

export function pageSeo(pathname: string, search = '') {
  const locale: SiteLocale = extractLocaleFromPathname(pathname)
  const bare = stripLocalePrefix(pathname).replace(/\/+$/, '') || '/'
  const view = resolvePage(pathname, search)
  const d = getCachedDict(locale)
  const zh = locale === 'zh' || locale === 'zh-tw'

  let title = d.metaTitleHome
  let description = d.metaDescHome
  let noindex = false

  switch (view.kind) {
    case 'category': {
      const label = categoryLabels[view.category][zh ? 'zh' : 'en']
      title = `${label} — ${siteName}`
      description = zh
        ? `对比全部核验过的${label}产品、渲染引擎、PDF/A 与 PDF/UA 支持以及公开起步价。`
        : `Compare verified ${label} engines by pricing tier, rendering core, PDF/A, PDF/UA, and live annual cost.`
      break
    }
    case 'engine':
      title = `${view.engine.name} Pricing & TCO Analysis — ${siteName}`
      description = zh
        ? `核对 ${view.engine.name} 的官方价目、渲染方式、合规支持与不同月生成量下的估算年费。`
        : `Inspect ${view.engine.name} pricing tiers, deployment model, compliance specs, and estimated Year-1 / Year-3 cost.`
      break
    case 'compare':
      if (view.pair) {
        title = `${view.pair.a.name} vs ${view.pair.b.name} — ${siteName}`
        description = zh ? view.pair.focusZh : view.pair.focusEn
      } else {
        title = `${d.compareTitle} — ${siteName}`
        description = d.compareSub
      }
      break
    case 'case':
      title = `${zh ? view.item.titleZh : view.item.titleEn} — ${siteName}`
      description = zh ? view.item.summaryZh : view.item.summaryEn
      break
    case 'guide':
      title = `${zh ? view.meta.titleZh : view.meta.titleEn} — ${siteName}`
      description = zh ? view.meta.summaryZh : view.meta.summaryEn
      break
    case 'guides':
      title = `${d.guidesTitle} — ${siteName}`
      description = d.guidesSub
      break
    case 'cases':
      title = `${d.casesTitle} — ${siteName}`
      description = d.casesSub
      break
    case 'bench':
      title = `${d.benchTitle} — ${siteName}`
      description = d.benchLead
      break
    case 'pricing':
      title = `${d.pricingTitle} — ${siteName}`
      description = d.pricingSub
      break
    case 'export':
      title = `${d.exportTitle} — ${siteName}`
      description = d.exportSub
      break
    case 'submit':
      title = `${d.submitTitle} — ${siteName}`
      description = d.submitSub
      break
    case 'discovered':
      title = `${d.discoveredTitle} — ${siteName}`
      description = d.discoveredSub
      break
    case 'account':
      title = `${d.accountTitle} — ${siteName}`
      noindex = true
      break
    case 'feedback':
      title = `${d.feedbackTitle} — ${siteName}`
      description = d.feedbackSub
      break
    case 'about':
      title = `About — ${siteName}`
      break
    case 'privacy':
      title = `Privacy Policy — ${siteName}`
      break
    case 'terms':
      title = `Terms of Use — ${siteName}`
      break
    case 'refund':
      title = `Refund Policy — ${siteName}`
      break
    case 'notfound':
      title = `404 — ${siteName}`
      noindex = true
      break
  }

  const head = buildMultilingualSeoHead({
    origin,
    pathname: bare,
    locale,
    title,
    description,
    ogImage: `${origin}/og.jpg`,
    enabledLocales: BILINGUAL_KINDS.has(view.kind) ? ['en', 'zh'] : SUPPORTED_LOCALES,
    extraMeta: noindex ? [{ name: 'robots', content: 'noindex, nofollow' }] : undefined,
  })

  const ld =
    view.kind === 'home'
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              name: siteName,
              url: origin,
              inLanguage: LOCALE_DESCRIPTORS[locale].htmlLang,
            },
            {
              '@type': 'FAQPage',
              mainEntity: faqHome.map((f) => ({
                '@type': 'Question',
                name: zh ? f.qZh : f.qEn,
                acceptedAnswer: { '@type': 'Answer', text: zh ? f.aZh : f.aEn },
              })),
            },
          ],
        }
      : view.kind === 'guide'
        ? {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: zh ? view.meta.titleZh : view.meta.titleEn,
            dateModified: view.meta.updated,
            publisher: { '@type': 'Organization', name: siteName, url: origin },
          }
        : null

  return {
    meta: head.meta,
    links: head.links,
    scripts: ld ? [{ type: 'application/ld+json', children: JSON.stringify(ld) }] : [],
    htmlLang: LOCALE_DESCRIPTORS[locale].htmlLang,
    view,
    locale,
    counts: { engines: engines.length, pairs: pairs.length, cases: budgetCases.length, verified },
  }
}

export function bilingualHref(barePath: string, locale: SiteLocale): string {
  return locale === 'zh' || locale === 'zh-tw' ? `/zh${barePath}` : barePath
}
