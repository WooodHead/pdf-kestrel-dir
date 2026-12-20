import { createRootRouteWithContext, HeadContent, Outlet, Scripts, useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { AppProvider } from '../components/store'
import { FloatingCompareBar, Footer, Header } from '../components/chrome'
import { NotFoundView } from '../components/info'
import { loadDict, getCachedDict } from '../lib/i18n'
import {
  extractLocaleFromPathname,
  LOCALE_DESCRIPTORS,
  localizePath,
  type SiteLocale,
} from '../lib/i18n-prefix-seo'
import { pageSeo } from '../lib/pages'
import { afterTrustedInteraction } from '../lib/trusted-interaction'
import { initThirdPartyTelemetryOnce, trackPageUse } from '../lib/telemetry'
import type { RouterContext } from '../router'
import '../styles/site.css'

export const Route = createRootRouteWithContext<RouterContext>()({
  loader: async ({ location, context }) => {
    const locale: SiteLocale =
      extractLocaleFromPathname(location.pathname) !== 'en'
        ? extractLocaleFromPathname(location.pathname)
        : context.getLocale()
    const dict = await loadDict(locale)
    const fullPath = localizePath(location.pathname, locale)
    const seo = pageSeo(fullPath, location.searchStr || '')
    return { locale, dict, seo }
  },
  head: ({ loaderData }) => {
    const seo = loaderData?.seo
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#8b1e3f' },
        ...(seo?.meta ?? []),
      ],
      links: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        ...(seo?.links ?? []),
      ],
      scripts: seo?.scripts ?? [],
    }
  },
  component: RootLayout,
  notFoundComponent: () => (
    <AppProvider locale="en" initialDict={getCachedDict('en')}>
      <Header />
      <main id="main">
        <NotFoundView />
      </main>
      <Footer />
    </AppProvider>
  ),
})

function RootLayout() {
  const { locale, dict } = Route.useLoaderData()
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  useEffect(() => {
    document.documentElement.lang = LOCALE_DESCRIPTORS[locale].htmlLang
  }, [locale])

  useEffect(() => {
    const stopInteract = afterTrustedInteraction(() => {
      initThirdPartyTelemetryOnce()
    })
    const stopPage = trackPageUse(pathname)
    return () => {
      stopInteract()
      stopPage()
    }
  }, [pathname])

  return (
    <html lang={LOCALE_DESCRIPTORS[locale].htmlLang}>
      <head>
        <HeadContent />
      </head>
      <body>
        <AppProvider locale={locale} initialDict={dict}>
          <Header />
          <main id="main">
            <Outlet />
          </main>
          <Footer />
          <FloatingCompareBar />
        </AppProvider>
        <Scripts />
      </body>
    </html>
  )
}
