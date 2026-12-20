import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { categories, categoryLabels, engines, type Category, type Deploy, type Engine } from '../data/model'
import { estimateEngine, usd } from '../data/cost'
import { budgetCases, pairs } from '../data/collections'
import { faqHome, guideMetas } from '../data/questions'
import enCopy from '../data/english.json'
import zhCopy from '../data/chinese.json'
import twCopy from '../data/taiwan.json'
import { localizePath } from '../lib/i18n-prefix-seo'
import { bilingualHref } from '../lib/pages'
import { fmt } from '../lib/i18n'
import { trackEvent } from '../lib/telemetry'
import { useStore } from './store'
import { getMedia, Icon, LogoMark, SelectWrap } from './ui'

const copyByLang = {
  en: enCopy as Record<string, { summary: string; note: string }>,
  zh: zhCopy as Record<string, { summary: string; note: string }>,
  'zh-tw': twCopy as Record<string, { summary: string; note: string }>,
}

export function itemText(slug: string, locale: string): { summary: string; note: string } {
  if (locale === 'zh') return copyByLang.zh[slug] ?? copyByLang.en[slug] ?? { summary: '', note: '' }
  if (locale === 'zh-tw') return copyByLang['zh-tw'][slug] ?? copyByLang.en[slug] ?? { summary: '', note: '' }
  return copyByLang.en[slug] ?? { summary: '', note: '' }
}

export function CategoryStrip({ active }: { active: Category | null }) {
  const { locale, dict } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const counts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const e of engines) map[e.category] = (map[e.category] ?? 0) + 1
    return map
  }, [])
  const allHref = localizePath('/', locale)

  return (
    <div className="pk-cat-strip-outer">
      <nav className="pk-cat-strip" aria-label="Categories">
        <Link to={allHref} className="pk-cat-pill" data-active={active === null}>
          <span>{dict.allEngines}</span>
          <span className="pk-cat-count">{engines.length}</span>
        </Link>
        {categories.map((cat) => {
          const href = localizePath(`/category/${cat}`, locale)
          return (
            <Link key={cat} to={href} className="pk-cat-pill" data-active={active === cat}>
              <span>{categoryLabels[cat][zh ? 'zh' : 'en']}</span>
              <span className="pk-cat-count">{counts[cat] ?? 0}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

function EngineRow({ item }: { item: Engine }) {
  const { locale, dict, scenario, compareSlugs, toggleCompare } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const est = estimateEngine(item, scenario)
  const text = itemText(item.slug, locale)
  const media = getMedia(item.slug)
  const detailHref = localizePath(`/engines/${item.slug}`, locale)
  const compared = compareSlugs.includes(item.slug)

  const priceLine = est
    ? fmt(dict.estYear1, { p: usd(est.year1Usd) })
    : item.priceBasis === 'oss'
      ? dict.ossLicense
      : item.startUsd !== null
        ? fmt(dict.fromPrice, { p: `$${item.startUsd}/${item.startUnit === 'one_time' ? '1x' : item.startUnit === 'yearly' ? 'yr' : 'mo'}` })
        : dict.quoteOnly

  return (
    <article className="pk-row">
      <div className="pk-row-main">
        <div className="pk-row-top">
          <LogoMark slug={item.slug} name={item.name} />
          <div className="pk-row-heading">
            <Link
              to={detailHref}
              className="pk-row-name"
              onClick={() => trackEvent('tool_opened', item.slug)}
            >
              {item.name}
            </Link>
            <span className="pk-row-price">{priceLine}</span>
          </div>
        </div>

        <p className="pk-row-summary">{text.summary}</p>

        <div className="pk-row-tags">
          <span className="pk-tag">{categoryLabels[item.category][zh ? 'zh' : 'en']}</span>
          <span className="pk-tag">{item.engine.toUpperCase()}</span>
          {item.oss && <span className="pk-tag pk-tag-signal">{dict.badgeOss}</span>}
          {item.pdfA && <span className="pk-tag">{dict.badgePdfA}</span>}
          {item.pdfUA && <span className="pk-tag">{dict.badgePdfUA}</span>}
          {item.soc2 && <span className="pk-tag">{dict.badgeSoc2}</span>}
          {est && <span className="pk-tag pk-tag-accent">{dict.badgeCalc}</span>}
        </div>

        <div className="pk-row-actions">
          <button
            type="button"
            className={compared ? 'pk-btn pk-btn-ink' : 'pk-btn'}
            aria-pressed={compared}
            onClick={() => {
              toggleCompare(item.slug)
              trackEvent('compare_added', item.slug)
            }}
          >
            <Icon name={compared ? 'check-line' : 'scales-3-line'} size={14} />
            <span>{compared ? dict.comparedBtn : dict.compareBtn}</span>
          </button>
          <Link to={detailHref} className="pk-btn pk-btn-ghost">
            <span>{dict.viewDetails}</span>
            <Icon name="arrow-right-line" size={14} />
          </Link>
          <a
            href={item.priceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pk-btn pk-btn-ghost"
            onClick={() => trackEvent('price_opened', item.slug)}
          >
            <span>{dict.checkPricing}</span>
            <Icon name="external-link-line" size={13} />
          </a>
        </div>
      </div>

      {media.preview && (
        <Link to={detailHref} className="pk-row-media" aria-label={item.name}>
          <img src={media.preview} alt={item.name} width={320} height={190} loading="lazy" />
        </Link>
      )}
    </article>
  )
}

export function DirectoryList({ activeCategory, showExtras = true }: { activeCategory: Category | null; showExtras?: boolean }) {
  const { locale, dict, scenario, searchQuery, setSearchQuery, discovered, sponsors } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const [sort, setSort] = useState<'tco' | 'name' | 'start'>('tco')
  const [deploy, setDeploy] = useState<'all' | Deploy>('all')
  const [onlyOss, setOnlyOss] = useState(false)
  const [onlyPdfA, setOnlyPdfA] = useState(false)
  const [onlyPdfUA, setOnlyPdfUA] = useState(false)
  const [onlySoc2, setOnlySoc2] = useState(false)

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = engines.filter((e) => {
      if (activeCategory && e.category !== activeCategory) return false
      if (deploy !== 'all' && e.deploy !== deploy) return false
      if (onlyOss && !e.oss) return false
      if (onlyPdfA && !e.pdfA) return false
      if (onlyPdfUA && !e.pdfUA) return false
      if (onlySoc2 && !e.soc2) return false
      if (q) {
        const hay = `${e.name} ${e.slug} ${e.category} ${e.engine} ${e.deploy} ${itemText(e.slug, locale).summary}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    return list.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'start') {
        const av = a.startUsd ?? Number.POSITIVE_INFINITY
        const bv = b.startUsd ?? Number.POSITIVE_INFINITY
        return av - bv || a.name.localeCompare(b.name)
      }
      const ae = estimateEngine(a, scenario)
      const be = estimateEngine(b, scenario)
      if (ae && be) return ae.year1Usd - be.year1Usd || a.name.localeCompare(b.name)
      if (ae) return -1
      if (be) return 1
      return a.name.localeCompare(b.name)
    })
  }, [activeCategory, deploy, onlyOss, onlyPdfA, onlyPdfUA, onlySoc2, searchQuery, sort, scenario, locale])

  const resetAll = () => {
    setSearchQuery('')
    setDeploy('all')
    setOnlyOss(false)
    setOnlyPdfA(false)
    setOnlyPdfUA(false)
    setOnlySoc2(false)
  }

  return (
    <div className="pk-wrap">
      <div className="pk-dir-layout">
        <section>
          <div className="pk-results-bar">
            <span className="pk-results-count">
              {fmt(dict.resultsShowing, { n: filtered.length, total: activeCategory ? engines.filter((e) => e.category === activeCategory).length : engines.length })}
            </span>
            <div className="pk-results-controls">
              <button type="button" className="pk-chip" aria-pressed={onlyOss} onClick={() => setOnlyOss((v) => !v)}>
                {dict.badgeOss}
              </button>
              <button type="button" className="pk-chip" aria-pressed={onlyPdfA} onClick={() => setOnlyPdfA((v) => !v)}>
                {dict.badgePdfA}
              </button>
              <button type="button" className="pk-chip" aria-pressed={onlyPdfUA} onClick={() => setOnlyPdfUA((v) => !v)}>
                {dict.badgePdfUA}
              </button>
              <button type="button" className="pk-chip" aria-pressed={onlySoc2} onClick={() => setOnlySoc2((v) => !v)}>
                {dict.badgeSoc2}
              </button>
              <SelectWrap id="pk-deploy-filter" label={dict.filterDeploy} value={deploy} onChange={(v) => setDeploy(v as 'all' | Deploy)}>
                <option value="all">{dict.deployAll}</option>
                <option value="cloud">{dict.deployCloud}</option>
                <option value="hybrid">{dict.deployHybrid}</option>
                <option value="self_hosted">{dict.deploySelf}</option>
                <option value="sdk">{dict.deploySdk}</option>
              </SelectWrap>
              <SelectWrap id="pk-sort-select" label={dict.sortLabel} value={sort} onChange={(v) => setSort(v as 'tco' | 'name' | 'start')}>
                <option value="tco">{dict.sortTco}</option>
                <option value="start">{dict.sortStart}</option>
                <option value="name">{dict.sortName}</option>
              </SelectWrap>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="pk-empty">
              <h2>{dict.emptyResultsTitle}</h2>
              <p>{dict.emptyResultsBody}</p>
              <button type="button" className="pk-btn pk-btn-primary" onClick={resetAll}>
                {dict.resetFilters}
              </button>
            </div>
          ) : (
            <div className="pk-rows">
              {filtered.map((item) => (
                <EngineRow key={item.slug} item={item} />
              ))}
            </div>
          )}
        </section>

        <aside className="pk-rail">
          <div className="pk-rail-block pk-rail-cta-block">
            <h2>{dict.railWorkbookTitle}</h2>
            <p className="pk-rail-sub">{dict.railWorkbookBody}</p>
            <Link to={localizePath('/export', locale)} className="pk-btn pk-btn-primary">
              <Icon name="file-excel-2-line" size={15} />
              <span>{dict.railWorkbookCta}</span>
            </Link>
          </div>

          {sponsors.length > 0 && (
            <div className="pk-rail-block">
              <h2>{dict.railSponsorsTitle}</h2>
              <ul className="pk-rail-list">
                {sponsors.map((sp) => (
                  <li key={sp.id}>
                    <a
                      href={sp.website}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      onClick={() => trackEvent('sponsor_clicked', sp.id)}
                    >
                      {sp.name} <span className="pk-tag pk-tag-accent">{dict.badgeSponsored}</span>
                    </a>
                    <span className="pk-rail-sub">{sp.summary}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pk-rail-block">
            <h2>{dict.railCompareTitle}</h2>
            <ul className="pk-rail-list">
              {pairs.slice(0, 7).map((p) => (
                <li key={p.slug}>
                  <Link to={localizePath(`/compare/${p.slug}`, locale)}>
                    {p.a.name} vs {p.b.name}
                  </Link>
                  <span className="pk-rail-sub">{zh ? p.focusZh : p.focusEn}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pk-rail-block">
            <h2>{dict.railDiscoveredTitle}</h2>
            <p className="pk-rail-sub">{dict.railDiscoveredSub}</p>
            <ul className="pk-rail-list">
              {discovered.slice(0, 6).map((repo) => (
                <li key={repo.slug}>
                  <a href={repo.website} target="_blank" rel="nofollow noopener noreferrer">
                    {repo.name}
                  </a>
                  <span className="pk-rail-meta">
                    ★ {repo.stars.toLocaleString()} · {repo.source_updated_at}
                  </span>
                </li>
              ))}
            </ul>
            <Link to={localizePath('/discovered', locale)} className="pk-btn pk-btn-ghost">
              <span>{dict.railDiscoveredAll}</span>
              <Icon name="arrow-right-line" size={14} />
            </Link>
          </div>
        </aside>
      </div>

      {showExtras && (
        <>
          <section className="pk-section">
            <div className="pk-section-head">
              <h2>{dict.homeCasesTitle}</h2>
              <Link to={localizePath('/cases', locale)} className="pk-btn pk-btn-ghost">
                <span>{dict.navCases}</span>
                <Icon name="arrow-right-line" size={14} />
              </Link>
            </div>
            <div className="pk-grid-3">
              {budgetCases.slice(0, 6).map((c) => (
                <Link key={c.slug} to={localizePath(`/cases/${c.slug}`, locale)} className="pk-tile">
                  <h3>{zh ? c.titleZh : c.titleEn}</h3>
                  <p>{zh ? c.summaryZh : c.summaryEn}</p>
                  <div className="pk-tile-foot">
                    <span>{dict.viewDetails}</span>
                    <Icon name="arrow-right-line" size={14} />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="pk-section">
            <div className="pk-section-head">
              <h2>{dict.homeGuidesTitle}</h2>
              <a href={bilingualHref('/guides', locale)} className="pk-btn pk-btn-ghost">
                <span>{dict.navGuides}</span>
                <Icon name="arrow-right-line" size={14} />
              </a>
            </div>
            <div className="pk-grid-2">
              {guideMetas.map((g) => (
                <a key={g.id} href={bilingualHref(`/guides/${g.slug}`, locale)} className="pk-tile">
                  <h3>{zh ? g.titleZh : g.titleEn}</h3>
                  <p>{zh ? g.summaryZh : g.summaryEn}</p>
                  <div className="pk-tile-foot">
                    <span className="pk-mono">{g.readMins} min · {g.updated}</span>
                    <Icon name="arrow-right-line" size={14} />
                  </div>
                </a>
              ))}
            </div>
          </section>

          <section className="pk-section">
            <div className="pk-section-head">
              <h2>{dict.homeFaqTitle}</h2>
            </div>
            <div className="pk-faq-list">
              {faqHome.map((f, i) => (
                <details key={i} className="pk-faq-item" open={i === 0}>
                  <summary>
                    <span>{zh ? f.qZh : f.qEn}</span>
                    <Icon name="arrow-down-s-line" size={16} />
                  </summary>
                  <p>{zh ? f.aZh : f.aEn}</p>
                </details>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
