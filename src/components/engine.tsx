import { Link } from '@tanstack/react-router'
import { categoryLabels, type Engine } from '../data/model'
import { estimateEngine, usd } from '../data/cost'
import { relatedPairs } from '../data/collections'
import { engineRates } from '../data/rates'
import { localizePath } from '../lib/i18n-prefix-seo'
import { fmt } from '../lib/i18n'
import { trackEvent } from '../lib/telemetry'
import { itemText } from './catalog'
import { useStore } from './store'
import { getMedia, Icon, LogoMark } from './ui'

export function EngineDetail({ item }: { item: Engine }) {
  const { locale, dict, scenario, compareSlugs, toggleCompare } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const est = estimateEngine(item, scenario)
  const rate = engineRates[item.slug]
  const text = itemText(item.slug, locale)
  const media = getMedia(item.slug)
  const rel = relatedPairs(item)
  const compared = compareSlugs.includes(item.slug)
  const homeHref = localizePath('/', locale)
  const catHref = localizePath(`/category/${item.category}`, locale)
  const submitHref = localizePath('/submit', locale)

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={homeHref}>{dict.navDirectory}</Link>
          <span>/</span>
          <Link to={catHref}>{categoryLabels[item.category][zh ? 'zh' : 'en']}</Link>
          <span>/</span>
          <span>{item.name}</span>
        </div>
        <div className="pk-row-top">
          <LogoMark slug={item.slug} name={item.name} />
          <h1>{item.name}</h1>
        </div>
        <p>{text.summary}</p>
        <div className="pk-row-actions">
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="pk-btn pk-btn-primary">
            <Icon name="external-link-line" size={14} />
            <span>{dict.visitSite}</span>
          </a>
          <a href={item.priceUrl} target="_blank" rel="noopener noreferrer" className="pk-btn">
            <span>{dict.checkPricing}</span>
          </a>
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
          <span className="pk-tag">{fmt(dict.verifiedOn, { d: item.verified })}</span>
        </div>
      </div>

      <div className="pk-detail-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {media.preview && (
            <div className="pk-detail-shot">
              <img src={media.preview} alt={item.name} width={640} height={380} />
            </div>
          )}

          <div className="pk-panel">
            <h2>{dict.detailSpecs}</h2>
            <table className="pk-spec-table">
              <tbody>
                <tr>
                  <th>{dict.detailMode}</th>
                  <td>{item.mode.toUpperCase()}</td>
                </tr>
                <tr>
                  <th>{dict.detailCore}</th>
                  <td>{item.engine.toUpperCase()}</td>
                </tr>
                <tr>
                  <th>{dict.detailDeploy}</th>
                  <td>{item.deploy}</td>
                </tr>
                <tr>
                  <th>{dict.detailLicense}</th>
                  <td>{item.oss ? dict.openSource : dict.proprietary}</td>
                </tr>
                <tr>
                  <th>{dict.detailCountry}</th>
                  <td className="pk-mono">{item.country}</td>
                </tr>
                <tr>
                  <th>PDF/A</th>
                  <td>{item.pdfA ? dict.yes : dict.no}</td>
                </tr>
                <tr>
                  <th>PDF/UA</th>
                  <td>{item.pdfUA ? dict.yes : dict.no}</td>
                </tr>
                <tr>
                  <th>SOC 2</th>
                  <td>{item.soc2 ? dict.yes : dict.no}</td>
                </tr>
              </tbody>
            </table>
            <p className="pk-rail-sub">{text.note}</p>
          </div>

          {rel.length > 0 && (
            <div className="pk-panel">
              <h2>{dict.detailRelated}</h2>
              <div className="pk-grid-2">
                {rel.map((p) => (
                  <Link key={p.slug} to={localizePath(`/compare/${p.slug}`, locale)} className="pk-tile">
                    <h3>
                      {p.a.name} vs {p.b.name}
                    </h3>
                    <p>{zh ? p.focusZh : p.focusEn}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="pk-panel pk-panel-strong">
            <h2>{dict.detailPricing}</h2>
            {est ? (
              <>
                <table className="pk-spec-table">
                  <tbody>
                    <tr>
                      <th>{dict.detailTierMatch}</th>
                      <td><strong>{est.planLabel}</strong></td>
                    </tr>
                    <tr>
                      <th>{dict.detailMonthly}</th>
                      <td className="pk-mono">{usd(est.monthlyUsd)}</td>
                    </tr>
                    <tr>
                      <th>{dict.detailYear1}</th>
                      <td className="pk-mono"><strong>{usd(est.year1Usd)}</strong></td>
                    </tr>
                    <tr>
                      <th>{dict.detailYear3}</th>
                      <td className="pk-mono">{usd(est.year3Usd)}</td>
                    </tr>
                    <tr>
                      <th>{dict.detailPer1k}</th>
                      <td className="pk-mono">{usd(est.perThousandUsd)}</td>
                    </tr>
                  </tbody>
                </table>
                {rate && <p className="pk-rail-sub">{zh ? rate.noteZh : rate.noteEn}</p>}
                {est.cliffWarning && <p className="pk-status-note">{est.cliffWarning}</p>}
              </>
            ) : (
              <p className="pk-row-summary">
                {item.priceBasis === 'oss'
                  ? dict.ossLicense
                  : item.startUsd !== null
                    ? fmt(dict.fromPrice, { p: `$${item.startUsd}/${item.startUnit}` })
                    : dict.quoteOnly}
              </p>
            )}
            <Link to={localizePath('/export', locale)} className="pk-btn pk-btn-primary">
              <Icon name="file-excel-2-line" size={15} />
              <span>{dict.fullWorkbook}</span>
            </Link>
          </div>

          <div className="pk-panel">
            <h2>{dict.detailClaim}</h2>
            <p className="pk-rail-sub">{dict.submitSub}</p>
            <Link to={submitHref} className="pk-btn">
              <span>{dict.claimListing}</span>
              <Icon name="arrow-right-line" size={14} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
