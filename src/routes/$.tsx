import { createFileRoute, notFound, useRouterState } from '@tanstack/react-router'
import { PageBody } from '../components/view'
import { GuideReader } from '../components/guides'
import { NotFoundView } from '../components/info'
import { resolvePage } from '../lib/pages'
import { extractLocaleFromPathname } from '../lib/i18n-prefix-seo'
import { loadGuide } from '../data/questions'

export const Route = createFileRoute('/$')({
  beforeLoad: ({ location }) => {
    const view = resolvePage(location.pathname, location.searchStr || '')
    if (view.kind === 'notfound') {
      throw notFound({ routeId: '/$' })
    }
  },
  loader: async ({ location, context }) => {
    const view = resolvePage(location.pathname, location.searchStr || '')
    if (view.kind === 'guide') {
      const loc =
        extractLocaleFromPathname(location.pathname) !== 'en'
          ? extractLocaleFromPathname(location.pathname)
          : context.getLocale()
      const lang = loc === 'zh' || loc === 'zh-tw' ? 'zh' : 'en'
      const initialDoc = await loadGuide(view.meta.id, lang)
      return { initialDoc }
    }
    return { initialDoc: null }
  },
  notFoundComponent: NotFoundView,
  component: CatchAllPage,
})

function CatchAllPage() {
  const { initialDoc } = Route.useLoaderData()
  const { pathname, searchStr } = useRouterState({
    select: (s) => ({ pathname: s.location.pathname, searchStr: s.location.searchStr || '' }),
  })
  const view = resolvePage(pathname, searchStr)
  if (view.kind === 'guide') {
    return <GuideReader meta={view.meta} initialDoc={initialDoc} />
  }
  return <PageBody view={view} />
}
