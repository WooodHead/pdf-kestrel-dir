import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { createLocaleRouterRewrite, type SiteLocale } from './lib/i18n-prefix-seo'
import { NotFoundView } from './components/info'

export interface RouterContext {
  getLocale: () => SiteLocale
}

export function getRouter() {
  let activeLocale: SiteLocale = 'en'
  return createRouter({
    routeTree,
    context: {
      getLocale: () => activeLocale,
    },
    rewrite: createLocaleRouterRewrite(
      () => activeLocale,
      (loc) => {
        activeLocale = loc
      },
    ),
    scrollRestoration: true,
    scrollRestorationBehavior: 'instant',
    notFoundMode: 'root',
    defaultNotFoundComponent: NotFoundView,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
