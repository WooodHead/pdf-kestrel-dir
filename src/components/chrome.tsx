import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import {
  LOCALE_DESCRIPTORS,
  localizePath,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
  saveLocalePreference,
} from '../lib/i18n-prefix-seo'
import { bilingualHref } from '../lib/pages'
import { fmt } from '../lib/i18n'
import { bySlug } from '../data/model'
import { useStore } from './store'
import { Icon } from './ui'

export function Header() {
  const { locale, dict, searchQuery, setSearchQuery, account } = useStore()
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const bare = stripLocalePrefix(pathname).replace(/\/+$/, '') || '/'
  const [langOpen, setLangOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangOpen(false)
        setDrawerOpen(false)
      }
    }
    const onClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [])

  const homeHref = localizePath('/', locale)
  const benchHref = localizePath('/bench', locale)
  const compareHref = localizePath('/compare', locale)
  const casesHref = localizePath('/cases', locale)
  const guidesHref = bilingualHref('/guides', locale)
  const pricingHref = localizePath('/pricing', locale)
  const submitHref = localizePath('/submit', locale)
  const accountHref = localizePath('/account', locale)
  const exportHref = localizePath('/export', locale)

  const handleSearch = (value: string) => {
    setSearchQuery(value)
    if (bare !== '/' && !bare.startsWith('/category/')) {
      navigate({ to: homeHref })
    }
  }

  return (
    <header className="pk-header">
      <div className="pk-wrap pk-header-inner">
        <Link to={homeHref} className="pk-brand">
          <img src="/logo.png" alt="" width={30} height={30} />
          <span className="pk-brand-name">{dict.brand}</span>
        </Link>

        <div className="pk-header-search">
          <Icon name="search-line" size={16} />
          <label htmlFor="pk-global-search" className="pk-sr-only">
            {dict.searchLabel}
          </label>
          <input
            id="pk-global-search"
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder={dict.searchPlaceholder}
          />
        </div>

        <nav className="pk-nav" aria-label="Primary">
          <Link to={homeHref} className="pk-nav-link" data-active={bare === '/'}>
            {dict.navDirectory}
          </Link>
          <Link to={benchHref} className="pk-nav-link" data-active={bare === '/bench'}>
            {dict.navBench}
          </Link>
          <Link to={compareHref} className="pk-nav-link" data-active={bare.startsWith('/compare')}>
            {dict.navCompare}
          </Link>
          <Link to={casesHref} className="pk-nav-link" data-active={bare.startsWith('/cases')}>
            {dict.navCases}
          </Link>
          <a href={guidesHref} className="pk-nav-link" data-active={bare.startsWith('/guides')}>
            {dict.navGuides}
          </a>
          <Link to={pricingHref} className="pk-nav-link" data-active={bare === '/pricing'}>
            {dict.navPricing}
          </Link>
        </nav>

        <div className="pk-header-actions">
          <div className="pk-lang-wrap" ref={langRef}>
            <button
              type="button"
              className="pk-btn pk-btn-ghost"
              aria-expanded={langOpen}
              aria-label={dict.languageLabel}
              onClick={() => setLangOpen((o) => !o)}
            >
              <Icon name="global-line" size={16} />
              <span>{LOCALE_DESCRIPTORS[locale].shortLabel}</span>
            </button>
            {langOpen && (
              <div className="pk-lang-menu" role="menu">
                {SUPPORTED_LOCALES.map((loc) => {
                  const targetBare = bare.startsWith('/guides/') || ['/about', '/privacy', '/terms', '/refund'].includes(bare)
                    ? '/'
                    : bare
                  const href = localizePath(targetBare, loc)
                  return (
                    <a
                      key={loc}
                      href={href}
                      className="pk-lang-item"
                      aria-current={loc === locale ? 'true' : undefined}
                      onClick={() => saveLocalePreference('pk.locale', loc)}
                    >
                      <span>{LOCALE_DESCRIPTORS[loc].nativeLabel}</span>
                      <span className="pk-mono">{LOCALE_DESCRIPTORS[loc].shortLabel}</span>
                    </a>
                  )
                })}
              </div>
            )}
          </div>

          <Link to={submitHref} className="pk-btn pk-header-submit-btn">
            {dict.navSubmit}
          </Link>
          <Link to={accountHref} className="pk-btn pk-btn-ink">
            <Icon name="user-line" size={15} />
            <span>{account.loggedIn ? dict.navExport : dict.navAccount}</span>
          </Link>
          <button
            type="button"
            className="pk-btn pk-mobile-menu-btn"
            aria-label={dict.menuOpen}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Icon name="menu-line" size={18} />
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div
          className="pk-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false)
          }}
        >
          <div className="pk-drawer" role="dialog" aria-modal="true" aria-label={dict.brand}>
            <div className="pk-drawer-head">
              <strong>{dict.brand}</strong>
              <button
                type="button"
                className="pk-btn pk-btn-ghost"
                aria-label={dict.menuClose}
                onClick={() => setDrawerOpen(false)}
              >
                <Icon name="close-line" size={18} />
              </button>
            </div>
            <Link to={homeHref} onClick={() => setDrawerOpen(false)}>{dict.navDirectory}</Link>
            <Link to={benchHref} onClick={() => setDrawerOpen(false)}>{dict.navBench}</Link>
            <Link to={compareHref} onClick={() => setDrawerOpen(false)}>{dict.navCompare}</Link>
            <Link to={casesHref} onClick={() => setDrawerOpen(false)}>{dict.navCases}</Link>
            <a href={guidesHref} onClick={() => setDrawerOpen(false)}>{dict.navGuides}</a>
            <Link to={pricingHref} onClick={() => setDrawerOpen(false)}>{dict.navPricing}</Link>
            <Link to={exportHref} onClick={() => setDrawerOpen(false)}>{dict.navExport}</Link>
            <Link to={submitHref} onClick={() => setDrawerOpen(false)}>{dict.navSubmit}</Link>
            <Link to={localizePath('/discovered', locale)} onClick={() => setDrawerOpen(false)}>{dict.navDiscovered}</Link>
            <Link to={accountHref} onClick={() => setDrawerOpen(false)}>{dict.navAccount}</Link>
          </div>
        </div>
      )}
    </header>
  )
}

export function Footer() {
  const { locale, dict } = useStore()
  const feedbackHref = localizePath('/feedback', locale)
  const pricingHref = localizePath('/pricing', locale)
  const submitHref = localizePath('/submit', locale)
  const discoveredHref = localizePath('/discovered', locale)

  return (
    <footer className="pk-footer">
      <div className="pk-wrap">
        <div className="pk-footer-top">
          <div className="pk-footer-brand">
            <div className="pk-brand">
              <img src="/logo.png" alt="" width={26} height={26} />
              <span className="pk-brand-name">{dict.brand}</span>
            </div>
            <p>{dict.footerDisclaimer}</p>
          </div>
          <div className="pk-footer-links">
            <Link to={pricingHref}>{dict.navPricing}</Link>
            <Link to={submitHref}>{dict.navSubmit}</Link>
            <Link to={discoveredHref}>{dict.navDiscovered}</Link>
            <Link to={feedbackHref}>{dict.footerFeedback}</Link>
            <a href={bilingualHref('/about', locale)}>{dict.footerAbout}</a>
            <a href={bilingualHref('/privacy', locale)}>{dict.footerPrivacy}</a>
            <a href={bilingualHref('/terms', locale)}>{dict.footerTerms}</a>
            <a href={bilingualHref('/refund', locale)}>{dict.footerRefund}</a>
          </div>
        </div>

        <div className="pk-footer-langs">
          <span>{dict.footerLanguages}:</span>
          {SUPPORTED_LOCALES.map((loc) => (
            <a
              key={loc}
              href={localizePath('/', loc)}
              onClick={() => saveLocalePreference('pk.locale', loc)}
            >
              {LOCALE_DESCRIPTORS[loc].nativeLabel}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}

export function FloatingCompareBar() {
  const { compareSlugs, clearCompare, dict, locale } = useStore()
  const navigate = useNavigate()
  if (compareSlugs.length === 0) return null
  const names = compareSlugs.map((s) => bySlug[s]?.name || s).join(' · ')
  const goCompare = () => {
    const base = localizePath('/compare', locale)
    navigate({ to: `${base}?items=${encodeURIComponent(compareSlugs.join(','))}` })
  }

  return (
    <div className="pk-compare-bar" role="region" aria-label={dict.compareTitle}>
      <div className="pk-compare-bar-info">
        <strong>{fmt(dict.compareSelected, { n: compareSlugs.length })}</strong>
        {' — '}
        <span>{names}</span>
      </div>
      <div className="pk-compare-bar-actions">
        <button type="button" className="pk-compare-clear" onClick={clearCompare}>
          {dict.compareClear}
        </button>
        <button type="button" className="pk-btn pk-btn-primary" onClick={goCompare}>
          <Icon name="scales-3-line" size={15} />
          <span>{dict.compareNow}</span>
        </button>
      </div>
    </div>
  )
}
