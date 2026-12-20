import { Link } from '@tanstack/react-router'
import { categoryLabels, pickEngines } from '../data/model'
import { estimateEngine, usd } from '../data/cost'
import { pairs, type PairItem } from '../data/collections'
import { localizePath } from '../lib/i18n-prefix-seo'
import { useStore } from './store'
import { Icon, LogoMark } from './ui'

export function ComparePage({ slugs, pair }: { slugs: string[]; pair?: PairItem }) {
  const { locale, dict, scenario, compareSlugs } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const chosen = pickEngines(slugs.length > 0 ? slugs : compareSlugs)

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <span>{dict.navCompare}</span>
        </div>
        <h1>{pair ? `${pair.a.name} vs ${pair.b.name}` : dict.compareTitle}</h1>
        <p>{pair ? (zh ? pair.focusZh : pair.focusEn) : dict.compareSub}</p>
      </div>

      {chosen.length >= 2 ? (
        <div className="pk-proof-stage" style={{ marginBottom: 32 }}>
          <div className="pk-table-scroll">
            <table className="pk-rate-table">
              <thead>
                <tr>
                  <th>{dict.detailSpecs}</th>
                  {chosen.map((e) => (
                    <th key={e.slug}>
                      <Link to={localizePath(`/engines/${e.slug}`, locale)} className="pk-rate-engine">
                        <LogoMark slug={e.slug} name={e.name} className="pk-rate-mini-logo" />
                        <span>{e.name}</span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>{dict.detailYear1}</strong></td>
                  {chosen.map((e) => {
                    const est = estimateEngine(e, scenario)
                    return <td key={e.slug} className="pk-mono"><strong>{est ? usd(est.year1Usd) : e.startUsd !== null ? `$${e.startUsd}+` : dict.quoteOnly}</strong></td>
                  })}
                </tr>
                <tr>
                  <td><strong>{dict.detailYear3}</strong></td>
                  {chosen.map((e) => {
                    const est = estimateEngine(e, scenario)
                    return <td key={e.slug} className="pk-mono">{est ? usd(est.year3Usd) : '—'}</td>
                  })}
                </tr>
                <tr>
                  <td>{dict.detailTierMatch}</td>
                  {chosen.map((e) => {
                    const est = estimateEngine(e, scenario)
                    return <td key={e.slug}>{est ? est.planLabel : e.priceBasis}</td>
                  })}
                </tr>
                <tr>
                  <td>{dict.detailMode}</td>
                  {chosen.map((e) => <td key={e.slug}>{categoryLabels[e.category][zh ? 'zh' : 'en']}</td>)}
                </tr>
                <tr>
                  <td>{dict.detailCore}</td>
                  {chosen.map((e) => <td key={e.slug}>{e.engine.toUpperCase()}</td>)}
                </tr>
                <tr>
                  <td>{dict.detailDeploy}</td>
                  {chosen.map((e) => (
                    <td key={e.slug}>
                      {e.deploy === 'cloud'
                        ? dict.deployCloud
                        : e.deploy === 'hybrid'
                          ? dict.deployHybrid
                          : e.deploy === 'self_hosted'
                            ? dict.deploySelf
                            : dict.deploySdk}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>PDF/A</td>
                  {chosen.map((e) => <td key={e.slug}>{e.pdfA ? dict.yes : dict.no}</td>)}
                </tr>
                <tr>
                  <td>PDF/UA</td>
                  {chosen.map((e) => <td key={e.slug}>{e.pdfUA ? dict.yes : dict.no}</td>)}
                </tr>
                <tr>
                  <td>SOC 2</td>
                  {chosen.map((e) => <td key={e.slug}>{e.soc2 ? dict.yes : dict.no}</td>)}
                </tr>
                <tr>
                  <td>{dict.detailLicense}</td>
                  {chosen.map((e) => <td key={e.slug}>{e.oss ? dict.openSource : dict.proprietary}</td>)}
                </tr>
                <tr>
                  <td>{dict.colSource}</td>
                  {chosen.map((e) => (
                    <td key={e.slug}>
                      <a href={e.priceUrl} target="_blank" rel="noopener noreferrer" className="pk-btn pk-btn-ghost">
                        <span>{dict.checkPricing}</span>
                        <Icon name="external-link-line" size={13} />
                      </a>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="pk-panel" style={{ marginBottom: 28 }}>
          <p>{dict.comparePickHint}</p>
        </div>
      )}

      <div className="pk-section-head">
        <h2>{dict.railCompareTitle}</h2>
      </div>
      <div className="pk-grid-3">
        {pairs.map((p) => (
          <Link key={p.slug} to={localizePath(`/compare/${p.slug}`, locale)} className="pk-tile">
            <h3>
              {p.a.name} vs {p.b.name}
            </h3>
            <p>{zh ? p.focusZh : p.focusEn}</p>
            <div className="pk-tile-foot">
              <span>{dict.compareNow}</span>
              <Icon name="arrow-right-line" size={14} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
