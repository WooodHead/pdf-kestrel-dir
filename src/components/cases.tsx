import { Link } from '@tanstack/react-router'
import { pickEngines } from '../data/model'
import { estimateEngine, usd } from '../data/cost'
import { budgetCases, type BudgetCase } from '../data/collections'
import { localizePath } from '../lib/i18n-prefix-seo'
import { useStore } from './store'
import { Icon } from './ui'

export function CasesIndex() {
  const { locale, dict } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <span>{dict.navCases}</span>
        </div>
        <h1>{dict.casesTitle}</h1>
        <p>{dict.casesSub}</p>
      </div>
      <div className="pk-grid-3">
        {budgetCases.map((c) => (
          <Link key={c.slug} to={localizePath(`/cases/${c.slug}`, locale)} className="pk-tile">
            <h3>{zh ? c.titleZh : c.titleEn}</h3>
            <p>{zh ? c.summaryZh : c.summaryEn}</p>
            <div className="pk-tile-foot">
              <span className="pk-mono">
                {c.before.pdfsPerMonth.toLocaleString()} → {c.after.pdfsPerMonth.toLocaleString()}/mo
              </span>
              <Icon name="arrow-right-line" size={14} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function CaseDetail({ item }: { item: BudgetCase }) {
  const { locale, dict, replaceScenario } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const watched = pickEngines(item.watchSlugs)

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <Link to={localizePath('/cases', locale)}>{dict.navCases}</Link>
          <span>/</span>
          <span>{item.slug}</span>
        </div>
        <h1>{zh ? item.titleZh : item.titleEn}</h1>
        <p>{zh ? item.summaryZh : item.summaryEn}</p>
        <div className="pk-row-actions">
          <Link
            to={localizePath('/bench', locale)}
            className="pk-btn pk-btn-primary"
            onClick={() => replaceScenario(item.after)}
          >
            <Icon name="calculator-line" size={15} />
            <span>{dict.navBench}</span>
          </Link>
        </div>
      </div>

      <div className="pk-proof-stage">
        <div className="pk-table-scroll">
          <table className="pk-rate-table">
            <thead>
              <tr>
                <th>{dict.colEngine}</th>
                <th className="num">Before / yr</th>
                <th className="num">After / yr</th>
                <th className="num">Delta</th>
                <th>{dict.colTier}</th>
              </tr>
            </thead>
            <tbody>
              {watched.map((eng) => {
                const b = estimateEngine(eng, item.before)
                const a = estimateEngine(eng, item.after)
                if (!b || !a) return null
                const delta = a.year1Usd - b.year1Usd
                return (
                  <tr key={eng.slug}>
                    <td>
                      <Link to={localizePath(`/engines/${eng.slug}`, locale)} className="pk-rate-engine">
                        <span>{eng.name}</span>
                      </Link>
                    </td>
                    <td className="num">{usd(b.year1Usd)}</td>
                    <td className="num"><strong>{usd(a.year1Usd)}</strong></td>
                    <td className="num">{delta >= 0 ? `+${usd(delta)}` : `-${usd(Math.abs(delta))}`}</td>
                    <td>{b.planLabel} → {a.planLabel}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
