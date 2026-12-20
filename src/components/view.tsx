import { Bench } from './workbench'
import { CategoryStrip, DirectoryList } from './catalog'
import { EngineDetail } from './engine'
import { ComparePage } from './compare'
import { CaseDetail, CasesIndex } from './cases'
import { GuideReader, GuidesIndex } from './guides'
import { AccountPage, DiscoveredPage, ExportPage, PricingPage, SubmitPage } from './commercial'
import { FeedbackPage, NotFoundView, StaticPolicyPage } from './info'
import type { PageView } from '../lib/pages'

export function PageBody({ view }: { view: PageView }) {
  switch (view.kind) {
    case 'home':
      return (
        <>
          <Bench showHeroHeading />
          <CategoryStrip active={null} />
          <DirectoryList activeCategory={null} showExtras />
        </>
      )
    case 'bench':
      return (
        <>
          <Bench showHeroHeading />
          <CategoryStrip active={null} />
        </>
      )
    case 'category':
      return (
        <>
          <CategoryStrip active={view.category} />
          <DirectoryList activeCategory={view.category} showExtras={false} />
        </>
      )
    case 'engine':
      return <EngineDetail item={view.engine} />
    case 'compare':
      return <ComparePage slugs={view.slugs} pair={view.pair} />
    case 'cases':
      return <CasesIndex />
    case 'case':
      return <CaseDetail item={view.item} />
    case 'guides':
      return <GuidesIndex />
    case 'guide':
      return <GuideReader meta={view.meta} />
    case 'pricing':
      return <PricingPage />
    case 'export':
      return <ExportPage />
    case 'submit':
      return <SubmitPage />
    case 'discovered':
      return <DiscoveredPage />
    case 'account':
      return <AccountPage />
    case 'feedback':
      return <FeedbackPage />
    case 'about':
    case 'privacy':
    case 'terms':
    case 'refund':
      return <StaticPolicyPage kind={view.kind} />
    case 'notfound':
      return <NotFoundView />
  }
}
