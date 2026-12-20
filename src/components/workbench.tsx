import { Link } from '@tanstack/react-router'
import { bySlug, engines, modes, type Mode } from '../data/model'
import { computeBreakEven, rankedEstimates, usd } from '../data/cost'
import { presets, serializeScenario } from '../data/scenario'
import { localizePath } from '../lib/i18n-prefix-seo'
import { fmt } from '../lib/i18n'
import { trackEvent } from '../lib/telemetry'
import { useStore } from './store'
import { Icon, LogoMark } from './ui'

export function Bench({ showHeroHeading = true }: { showHeroHeading?: boolean }) {
  const { locale, dict, scenario, setScenario } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const ranked = rankedEstimates(engines, scenario).slice(0, 8)
  const breakEven = computeBreakEven(scenario)
  const sampleQs = serializeScenario(scenario).toString()
  const sampleUrl = `/api/export/xlsx?sample=1&lang=${zh ? 'zh' : 'en'}${sampleQs ? `&${sampleQs}` : ''}`
  const exportHref = localizePath('/export', locale)

  const modeLabelMap: Record<'any' | Mode, string> = {
    any: dict.modeAny,
    html: dict.modeHtml,
    visual: dict.modeVisual,
    office: dict.modeOffice,
    code: dict.modeCode,
    form: dict.modeForm,
  }

  return (
    <section className="pk-hero">
      <div className="pk-wrap">
        {showHeroHeading && (
          <div className="pk-hero-head">
            <span className="pk-kicker">{dict.tagline}</span>
            <h1 className="pk-h1">{dict.h1}</h1>
            <p className="pk-hero-sub">{dict.subtitle}</p>
          </div>
        )}

        <div className="pk-bench">
          <div className="pk-bench-controls">
            <div className="pk-bench-title-row">
              <h2>{dict.benchTitle}</h2>
              <button
                type="button"
                className="pk-step-btn"
                onClick={() =>
                  setScenario({
                    billing: scenario.billing === 'annual' ? 'monthly' : 'annual',
                  })
                }
              >
                {scenario.billing === 'annual' ? dict.billingAnnual : dict.billingMonthly}
              </button>
            </div>

            <div className="pk-preset-strip">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="pk-chip"
                  aria-pressed={
                    scenario.pdfsPerMonth === p.scenario.pdfsPerMonth &&
                    scenario.pagesPerPdf === (p.scenario.pagesPerPdf ?? scenario.pagesPerPdf)
                  }
                  onClick={() => {
                    setScenario(p.scenario)
                    trackEvent('budget_changed', p.id)
                  }}
                >
                  {zh ? p.labelZh : p.labelEn}
                </button>
              ))}
            </div>

            <div className="pk-field">
              <label htmlFor="pk-pdfs-input">{dict.pdfsPerMonth}</label>
              <input
                id="pk-pdfs-input"
                type="number"
                min={0}
                max={2000000}
                step={100}
                className="pk-input pk-mono"
                value={scenario.pdfsPerMonth}
                onChange={(e) => setScenario({ pdfsPerMonth: Math.max(0, Math.min(2000000, Number(e.target.value) || 0)) })}
              />
              <div className="pk-step-row">
                {[500, 3000, 5000, 15000, 50000, 150000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="pk-step-btn"
                    onClick={() => setScenario({ pdfsPerMonth: v })}
                  >
                    {v >= 1000 ? `${v / 1000}k` : v}
                  </button>
                ))}
              </div>
            </div>

            <div className="pk-field-grid">
              <div className="pk-field">
                <label htmlFor="pk-pages-input">{dict.pagesPerPdf}</label>
                <input
                  id="pk-pages-input"
                  type="number"
                  min={1}
                  max={200}
                  className="pk-input pk-mono"
                  value={scenario.pagesPerPdf}
                  onChange={(e) => setScenario({ pagesPerPdf: Math.max(1, Math.min(200, Number(e.target.value) || 1)) })}
                />
              </div>
              <div className="pk-field">
                <label htmlFor="pk-devs-input">{dict.developers}</label>
                <input
                  id="pk-devs-input"
                  type="number"
                  min={1}
                  max={100}
                  className="pk-input pk-mono"
                  value={scenario.developers}
                  onChange={(e) => setScenario({ developers: Math.max(1, Math.min(100, Number(e.target.value) || 1)) })}
                />
              </div>
              <div className="pk-field">
                <label htmlFor="pk-servers-input">{dict.servers}</label>
                <input
                  id="pk-servers-input"
                  type="number"
                  min={1}
                  max={50}
                  className="pk-input pk-mono"
                  value={scenario.servers}
                  onChange={(e) => setScenario({ servers: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })}
                />
              </div>
              <div className="pk-field">
                <label htmlFor="pk-ops-input">{dict.opsHours}</label>
                <input
                  id="pk-ops-input"
                  type="number"
                  min={0}
                  max={80}
                  className="pk-input pk-mono"
                  value={scenario.opsHoursPerMonth}
                  onChange={(e) => setScenario({ opsHoursPerMonth: Math.max(0, Math.min(80, Number(e.target.value) || 0)) })}
                />
              </div>
            </div>

            <div className="pk-field">
              <label>{dict.templateMode}</label>
              <div className="pk-preset-strip">
                {(['any', ...modes] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="pk-chip"
                    aria-pressed={scenario.mode === m}
                    onClick={() => setScenario({ mode: m })}
                  >
                    {modeLabelMap[m]}
                  </button>
                ))}
              </div>
            </div>

            <div className="pk-toggle-list">
              <label className="pk-check">
                <input
                  type="checkbox"
                  checked={scenario.includeOss}
                  onChange={(e) => setScenario({ includeOss: e.target.checked })}
                />
                <span>{dict.toggleOss}</span>
              </label>
              <label className="pk-check">
                <input
                  type="checkbox"
                  checked={scenario.revenueAtLeast1M}
                  onChange={(e) => setScenario({ revenueAtLeast1M: e.target.checked })}
                />
                <span>{dict.toggleRev1m}</span>
              </label>
              <label className="pk-check">
                <input
                  type="checkbox"
                  checked={scenario.requireCompliant}
                  onChange={(e) => setScenario({ requireCompliant: e.target.checked })}
                />
                <span>{dict.toggleCompliant}</span>
              </label>
            </div>
          </div>

          <div className="pk-proof-stage">
            <div className="pk-proof-head">
              <div>
                <p className="pk-proof-head-sub">{dict.benchLead}</p>
              </div>
              <div className="pk-proof-actions">
                <a
                  href={sampleUrl}
                  className="pk-btn"
                  onClick={() => trackEvent('sample_download', 'bench')}
                >
                  <Icon name="file-excel-2-line" size={15} />
                  <span>{dict.freeSample}</span>
                </a>
                <Link to={exportHref} className="pk-btn pk-btn-primary">
                  <Icon name="download-line" size={15} />
                  <span>{dict.fullWorkbook}</span>
                </Link>
              </div>
            </div>

            <div className="pk-table-scroll">
              <table className="pk-rate-table">
                <thead>
                  <tr>
                    <th>{dict.colEngine}</th>
                    <th>{dict.colTier}</th>
                    <th className="num">{dict.colPer1k}</th>
                    <th className="num">{dict.colYear1}</th>
                    <th className="num">{dict.colYear3}</th>
                    <th>{dict.colSource}</th>
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((est) => {
                    const item = bySlug[est.slug]
                    if (!item) return null
                    const detailHref = localizePath(`/engines/${item.slug}`, locale)
                    return (
                      <tr key={item.slug}>
                        <td>
                          <Link to={detailHref} className="pk-rate-engine">
                            <LogoMark slug={item.slug} name={item.name} className="pk-rate-mini-logo" />
                            <span>{item.name}</span>
                          </Link>
                        </td>
                        <td>
                          <span>{est.planLabel}</span>
                          {item.oss && (
                            <>
                              {' '}
                              <span className="pk-tag pk-tag-signal">{dict.badgeOss}</span>
                            </>
                          )}
                        </td>
                        <td className="num">{usd(est.perThousandUsd)}</td>
                        <td className="num">
                          <strong>{usd(est.year1Usd)}</strong>
                        </td>
                        <td className="num">{usd(est.year3Usd)}</td>
                        <td>
                          <a
                            href={est.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pk-btn pk-btn-ghost"
                            style={{ minHeight: 28, padding: '0 8px', fontSize: 12 }}
                          >
                            <Icon name="external-link-line" size={13} />
                          </a>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {breakEven && (
              <div className="pk-breakeven">
                <span>
                  <strong>{dict.breakEvenTitle}:</strong>{' '}
                  {breakEven.months !== null
                    ? fmt(dict.breakEvenHit, { m: breakEven.months })
                    : dict.breakEvenMiss}
                </span>
                <Link to={exportHref} className="pk-btn pk-btn-ghost" style={{ minHeight: 30, padding: '0 8px' }}>
                  <span>{dict.saveScenario}</span>
                  <Icon name="arrow-right-line" size={14} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
