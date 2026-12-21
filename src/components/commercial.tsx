import { useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { categories, categoryLabels, engines, productId } from '../data/model'
import { serializeScenario } from '../data/scenario'
import { localizePath } from '../lib/i18n-prefix-seo'
import { fmt } from '../lib/i18n'
import { trackEvent } from '../lib/telemetry'
import { useStore } from './store'
import { Icon, SelectWrap } from './ui'

// 与主站目录对齐的常规定价及折后价（Pro: WELCOME25 减 25%；Featured: FOUNDER30 减 30%）
const PRO_REGULAR_USD = 12
const PRO_SALE_USD = 9
const FEATURED_REGULAR_USD = 29
const FEATURED_SALE_USD = 20.3
const fmtUsd = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`)
const ALL_ACCESS_URL = `https://windseed.app/pricing?from=${productId}`

function GoogleSignInButton({ secondary = false }: { secondary?: boolean }) {
  const { account, dict } = useStore()
  const startLogin = () => {
    const returnTo = typeof window !== 'undefined' ? window.location.href : 'https://pdfkestrel.windseed.app/account'
    window.location.assign(`${account.windseedOrigin}/api/account/google/start?returnTo=${encodeURIComponent(returnTo)}`)
  }
  return (
    <button type="button" className={secondary ? 'pk-btn' : 'pk-btn pk-btn-primary'} onClick={startLogin}>
      <Icon name="user-line" size={15} />
      <span>{dict.signInGoogle}</span>
    </button>
  )
}

// 免前置登录直接跳转主站结账接口，按套餐自动附带优惠码（WELCOME25 / FOUNDER30）
async function startCheckout(
  planSlug: 'pro' | 'featured',
  windseedOrigin: string,
  submissionId?: string,
  onAlreadyOwned?: () => Promise<void>,
) {
  trackEvent('checkout_started', planSlug)
  const origin = (windseedOrigin || 'https://windseed.app').replace(/\/$/, '')
  const discountCode = planSlug === 'featured' ? 'FOUNDER30' : 'WELCOME25'
  const res = await fetch(`${origin}/api/account/guest-checkout`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId,
      planSlug,
      ...(submissionId ? { referenceId: submissionId } : {}),
      discountCode,
      source: `${productId}-${planSlug}`,
    }),
  })
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean
    url?: string
    checkoutUrl?: string
    alreadyOwned?: boolean
    error?: string
  }
  if (data.alreadyOwned) {
    if (onAlreadyOwned) await onAlreadyOwned()
    return null
  }
  const target = data.checkoutUrl || data.url
  if (res.ok && target) {
    try {
      const host = new URL(target).hostname.toLowerCase()
      if (host === 'dodopayments.com' || host.endsWith('.dodopayments.com')) {
        window.location.assign(target)
        return null
      }
    } catch {
      // 忽略异常结账地址
    }
  }
  return data.error || 'Checkout unavailable right now.'
}

export function PricingPage() {
  const { locale, dict, account, refreshAccount } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  // 直接进入结账，不再要求先登录 Google
  const handlePro = async () => {
    setBusy(true)
    setMsg('')
    const err = await startCheckout('pro', account.windseedOrigin, undefined, refreshAccount)
    if (err) setMsg(err)
    setBusy(false)
  }

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <span>{dict.navPricing}</span>
        </div>
        <h1>{dict.pricingTitle}</h1>
        <p>{dict.pricingSub}</p>
      </div>

      {msg && <p className="pk-error-note" style={{ marginBottom: 16 }}>{msg}</p>}

      <div className="pk-pricing-grid">
        <div className="pk-plan-card">
          <h2>{dict.planFreeTitle}</h2>
          <div className="pk-price-row">
            <span className="pk-plan-price">{dict.planFreePrice}</span>
          </div>
          <p className="pk-row-summary">{dict.planFreeDesc}</p>
          <ul className="pk-plan-list">
            <li>
              <Icon name="check-line" size={15} />
              <span>{zh ? `浏览全部 ${engines.length} 款 PDF 生成引擎与核验报价` : `Browse all ${engines.length} verified PDF generation engines`}</span>
            </li>
            <li>
              <Icon name="check-line" size={15} />
              <span>{zh ? '按月生成量与页数实时测算年度总成本' : 'Live TCO calculator by monthly PDFs & page count'}</span>
            </li>
            <li>
              <Icon name="check-line" size={15} />
              <span>{zh ? '免费下载 10 款引擎 XLSX 样本工作簿' : 'Free 10-engine XLSX sample workbook'}</span>
            </li>
          </ul>
          <div className="pk-plan-action">
            <a href="/api/export/xlsx?sample=1" className="pk-btn" style={{ width: '100%' }}>
              <Icon name="file-excel-2-line" size={15} />
              <span>{dict.freeSample}</span>
            </a>
          </div>
        </div>

        {/* Pro 档：展示原价划线、WELCOME25 自动减 25% 折后价、具体交付物与 14 天退款保障 */}
        <div className="pk-plan-card pk-plan-card-featured">
          <div className="pk-plan-head">
            <h2>{dict.planProTitle}</h2>
            <span className="pk-promo-pill">WELCOME25 · 25% OFF</span>
          </div>
          <div className="pk-price-row">
            <del className="pk-price-was">{fmtUsd(PRO_REGULAR_USD)}</del>
            <span className="pk-plan-price">{fmtUsd(PRO_SALE_USD)}</span>
            <span className="pk-plan-unit">{dict.planProUnit}</span>
          </div>
          <p className="pk-row-summary">{dict.planProDesc}</p>
          <ul className="pk-plan-list">
            <li>
              <Icon name="check-line" size={15} />
              <span>{zh ? `完整 ${engines.length} 款引擎采购工作簿（含可编辑报价公式）` : `Full ${engines.length}-engine Excel workbook with editable TCO formulas`}</span>
            </li>
            <li>
              <Icon name="check-line" size={15} />
              <span>{zh ? '支持全目录与筛选结果导出 XLSX、CSV、JSON' : 'Full catalog & filtered exports in XLSX, CSV, and JSON'}</span>
            </li>
            <li>
              <Icon name="check-line" size={15} />
              <span>{zh ? '保存多组月度 PDF 用量预算方案随时回载' : 'Save & reload custom PDF volume budget scenarios'}</span>
            </li>
            <li>
              <Icon name="shield-check-line" size={15} />
              <span>{zh ? '14 天退款保障 · 结账前无需先登录账号' : '14-day refund guarantee · No sign-in needed before checkout'}</span>
            </li>
          </ul>
          <div className="pk-plan-action">
            {account.active || account.featuredActive ? (
              <Link to={localizePath('/export', locale)} className="pk-btn pk-btn-primary" style={{ width: '100%' }}>
                <span>{dict.proActive}</span>
                <Icon name="arrow-right-line" size={14} />
              </Link>
            ) : (
              <button type="button" className="pk-btn pk-btn-primary" style={{ width: '100%' }} disabled={busy} onClick={handlePro}>
                <span>{zh ? `解锁 Pro 工作簿 · ${fmtUsd(PRO_SALE_USD)}` : `Buy Pro Workbook · ${fmtUsd(PRO_SALE_USD)}`}</span>
              </button>
            )}
          </div>
        </div>

        {/* Featured 档：展示原价划线、FOUNDER30 自动减 30% 折后价、B2B 交付物与退款保障 */}
        <div className="pk-plan-card">
          <div className="pk-plan-head">
            <h2>{dict.planFeatTitle}</h2>
            <span className="pk-promo-pill pk-promo-pill-ink">FOUNDER30 · 30% OFF</span>
          </div>
          <div className="pk-price-row">
            <del className="pk-price-was">{fmtUsd(FEATURED_REGULAR_USD)}</del>
            <span className="pk-plan-price">{fmtUsd(FEATURED_SALE_USD)}</span>
            <span className="pk-plan-unit">{dict.planFeatUnit}</span>
          </div>
          <p className="pk-row-summary">{dict.planFeatDesc}</p>
          <ul className="pk-plan-list">
            <li>
              <Icon name="check-line" size={15} />
              <span>{zh ? '48 小时内优先人工审核与核验徽章' : '48-hour priority editorial review & verified badge'}</span>
            </li>
            <li>
              <Icon name="check-line" size={15} />
              <span>{zh ? '获批后 30 天标注推广位 + 永久 dofollow 外链' : '30-day labeled Sponsored slot upon approval + dofollow listing'}</span>
            </li>
            <li>
              <Icon name="check-line" size={15} />
              <span>{zh ? '附赠完整 Pro 工作簿权限（全引擎导出）' : 'Includes full Pro Workbook access for your team'}</span>
            </li>
            <li>
              <Icon name="shield-check-line" size={15} />
              <span>{zh ? '14 天退款保障 · 未通过审核全额原路退回' : '14-day refund guarantee · Full refund if declined'}</span>
            </li>
          </ul>
          <div className="pk-plan-action">
            <Link to={localizePath('/submit', locale)} className="pk-btn pk-btn-ink" style={{ width: '100%' }}>
              <span>{zh ? `申请优先收录 · ${fmtUsd(FEATURED_SALE_USD)}` : `Submit Priority Listing · ${fmtUsd(FEATURED_SALE_USD)}`}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 无边框浅底 WindSeed 全站通年卡提示区 */}
      <section className="pk-all-access" aria-label="WindSeed All-Access Membership">
        <div className="pk-all-access-copy">
          <span className="pk-promo-pill">WELCOME25 · SAVE 57%</span>
          <h2>WindSeed All-Access Membership — $6.19/mo</h2>
          <p>
            {zh
              ? '使用 WELCOME25 按年计费（原价 $99/yr · 立省 57% · 解锁价值 $2,548 的 128 款 Pro 产品，包含 PDF Kestrel Pro）。'
              : 'Billed yearly with WELCOME25 ($99/yr regular · Save 57% · unlocks 128 Pro products worth $2,548, including PDF Kestrel Pro).'}
          </p>
        </div>
        <a
          href={ALL_ACCESS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="pk-btn pk-btn-primary"
        >
          <span>{zh ? '查看全站通会员' : 'Explore All-Access'}</span>
          <Icon name="arrow-right-up-line" size={15} />
        </a>
      </section>

      {/* 未登录用户保留次级 Google 登录入口，便于已购用户恢复权限 */}
      {!account.loggedIn && (
        <div className="pk-row-actions" style={{ marginTop: 24, alignItems: 'center', gap: 12 }}>
          <span className="pk-rail-sub" style={{ margin: 0 }}>
            {zh ? '已有 Pro？使用 Google 登录恢复权限。' : 'Already own Pro? Sign in to restore access.'}
          </span>
          <GoogleSignInButton secondary />
        </div>
      )}
    </div>
  )
}

export function ExportPage() {
  const { locale, dict, scenario, replaceScenario, account, refreshAccount, presets, refreshPresets } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const qs = serializeScenario(scenario).toString()
  const suffix = `lang=${zh ? 'zh' : 'en'}${qs ? `&${qs}` : ''}`
  const unlocked = account.loggedIn && (account.active || account.featuredActive)
  const [presetName, setPresetName] = useState('')
  const [note, setNote] = useState('')
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [checkoutErr, setCheckoutErr] = useState('')

  // 导出页未解锁时可直接发起结账，不强迫先登录
  const handlePro = async () => {
    setCheckoutBusy(true)
    setCheckoutErr('')
    const err = await startCheckout('pro', account.windseedOrigin, undefined, refreshAccount)
    if (err) setCheckoutErr(err)
    setCheckoutBusy(false)
  }

  const savePreset = async (e: FormEvent) => {
    e.preventDefault()
    if (!presetName.trim()) return
    const res = await fetch('/api/presets', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: presetName.trim(), scenario }),
    })
    if (res.ok) {
      setPresetName('')
      setNote('Saved.')
      refreshPresets()
      trackEvent('budget_saved', 'export')
    } else {
      setNote('Could not save preset.')
    }
  }

  const removePreset = async (id: string) => {
    await fetch('/api/presets/delete', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    refreshPresets()
  }

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <span>{dict.navExport}</span>
        </div>
        <h1>{dict.exportTitle}</h1>
        <p>{dict.exportSub}</p>
      </div>

      <div className="pk-grid-2">
        <div className="pk-panel pk-panel-strong">
          <h2>{dict.fullWorkbook}</h2>
          <p className="pk-rail-sub">
            {engines.length} verified engines · {scenario.pdfsPerMonth.toLocaleString()} PDFs/mo · {scenario.pagesPerPdf} pages/doc
          </p>
          <div className="pk-row-actions">
            <a href={`/api/export/xlsx?sample=1&${suffix}`} className="pk-btn" onClick={() => trackEvent('sample_download', 'export')}>
              <Icon name="file-excel-2-line" size={15} />
              <span>{dict.exportSampleBtn}</span>
            </a>
          </div>
          {unlocked ? (
            <div className="pk-row-actions">
              <a href={`/api/export/xlsx?${suffix}`} className="pk-btn pk-btn-primary" onClick={() => trackEvent('export_download', 'xlsx')}>
                <Icon name="download-line" size={15} />
                <span>{dict.exportFullXlsx}</span>
              </a>
              <a href={`/api/export/csv?${suffix}`} className="pk-btn" onClick={() => trackEvent('export_download', 'csv')}>
                {dict.exportFullCsv}
              </a>
              <a href={`/api/export/json?${suffix}`} className="pk-btn" onClick={() => trackEvent('export_download', 'json')}>
                {dict.exportFullJson}
              </a>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="pk-price-row">
                <span className="pk-promo-pill">WELCOME25 · 25% OFF</span>
                <del className="pk-price-was-inline">{fmtUsd(PRO_REGULAR_USD)}</del>
                <strong>{fmtUsd(PRO_SALE_USD)}</strong>
                <span className="pk-plan-unit">
                  {zh ? '一次买断 · 14 天退款保障 · 无需先登录' : 'one-time · 14-day refund · no sign-in needed'}
                </span>
              </div>
              <p className="pk-status-note">{dict.exportLockedNote}</p>
              <div className="pk-row-actions">
                <button type="button" className="pk-btn pk-btn-primary" disabled={checkoutBusy} onClick={handlePro}>
                  <span>{zh ? `解锁 Pro 工作簿 · ${fmtUsd(PRO_SALE_USD)}` : `Buy Pro Workbook · ${fmtUsd(PRO_SALE_USD)}`}</span>
                </button>
                {!account.loggedIn && <GoogleSignInButton secondary />}
              </div>
              {checkoutErr && <p className="pk-error-note">{checkoutErr}</p>}
            </div>
          )}
        </div>

        <div className="pk-panel">
          <h2>{dict.presetSavedTitle}</h2>
          {unlocked ? (
            <>
              <form onSubmit={savePreset} className="pk-row-actions">
                <input
                  type="text"
                  className="pk-input"
                  style={{ flex: 1, minWidth: 160 }}
                  placeholder={dict.presetNamePlaceholder}
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                />
                <button type="submit" className="pk-btn pk-btn-ink">
                  <Icon name="save-line" size={15} />
                  <span>{dict.presetSaveBtn}</span>
                </button>
              </form>
              {note && <p className="pk-status-note">{note}</p>}
              <ul className="pk-rail-list">
                {presets.map((p) => (
                  <li key={p.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong>{p.name}</strong>
                      <div className="pk-row-actions">
                        <button type="button" className="pk-step-btn" onClick={() => replaceScenario(p.scenario)}>
                          {dict.presetLoad}
                        </button>
                        <button type="button" className="pk-step-btn" onClick={() => removePreset(p.id)}>
                          {dict.presetDelete}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="pk-rail-sub">{dict.presetSignInNote}</p>
          )}
        </div>
      </div>
    </div>
  )
}

export function SubmitPage() {
  const { locale, dict, account, refreshAccount } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const [name, setName] = useState('')
  const [website, setWebsite] = useState('https://')
  const [topic, setTopic] = useState<string>(categories[0])
  const [summary, setSummary] = useState('')
  const [offer, setOffer] = useState('')
  const [tier, setTier] = useState<'standard' | 'badge' | 'featured'>('featured')
  const [statusMsg, setStatusMsg] = useState('')
  const [errMsg, setErrMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!account.loggedIn) return
    setBusy(true)
    setErrMsg('')
    setStatusMsg('')
    const res = await fetch('/api/submissions', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, website, topic, summary, offer, tier, companyFax: '' }),
    })
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string }
    if (!res.ok || !data.id) {
      setErrMsg(data.error || 'Submission failed. Check HTTPS URL and summary length (20–500 chars).')
      setBusy(false)
      return
    }
    trackEvent('vendor_submitted', tier)
    if (tier === 'featured') {
      const err = await startCheckout('featured', account.windseedOrigin, data.id, refreshAccount)
      if (err) setErrMsg(err)
    } else {
      setStatusMsg('Submitted to the editorial review queue.')
    }
    setBusy(false)
  }

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <span>{dict.navSubmit}</span>
        </div>
        <h1>{dict.submitTitle}</h1>
        <p>{dict.submitSub}</p>
      </div>

      {!account.loggedIn ? (
        <div className="pk-panel" style={{ maxWidth: 520 }}>
          <p className="pk-row-summary">{dict.accountSub}</p>
          <GoogleSignInButton />
        </div>
      ) : (
        <form onSubmit={submit} className="pk-form">
          {errMsg && <p className="pk-error-note">{errMsg}</p>}
          {statusMsg && <p className="pk-status-note">{statusMsg}</p>}
          <div className="pk-field">
            <label htmlFor="sub-name">{dict.fieldName}</label>
            <input id="sub-name" required minLength={2} maxLength={84} className="pk-input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="pk-field">
            <label htmlFor="sub-url">{dict.fieldWebsite}</label>
            <input id="sub-url" required type="url" className="pk-input" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
          <div className="pk-field">
            <label htmlFor="sub-cat">{dict.fieldCategory}</label>
            <SelectWrap id="sub-cat" label={dict.fieldCategory} value={topic} onChange={setTopic}>
              {categories.map((c) => (
                <option key={c} value={c}>{categoryLabels[c][zh ? 'zh' : 'en']}</option>
              ))}
            </SelectWrap>
          </div>
          <div className="pk-field">
            <label htmlFor="sub-sum">{dict.fieldSummary}</label>
            <textarea id="sub-sum" required minLength={20} maxLength={500} className="pk-textarea" value={summary} onChange={(e) => setSummary(e.target.value)} />
          </div>
          <div className="pk-field">
            <label htmlFor="sub-offer">{dict.fieldOffer}</label>
            <input id="sub-offer" maxLength={150} className="pk-input" value={offer} onChange={(e) => setOffer(e.target.value)} />
          </div>
          <div className="pk-field">
            <label htmlFor="sub-tier">{dict.fieldTier}</label>
            <SelectWrap id="sub-tier" label={dict.fieldTier} value={tier} onChange={(v) => setTier(v as 'standard' | 'badge' | 'featured')}>
              <option value="featured">{dict.tierFeatured}</option>
              <option value="badge">{dict.tierBadge}</option>
              <option value="standard">{dict.tierStandard}</option>
            </SelectWrap>
          </div>
          <button type="submit" className="pk-btn pk-btn-primary" disabled={busy}>
            <span>{dict.submitBtn}</span>
          </button>
        </form>
      )}
    </div>
  )
}

export function DiscoveredPage() {
  const { locale, dict, discovered } = useStore()
  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <div className="pk-breadcrumb">
          <Link to={localizePath('/', locale)}>{dict.navDirectory}</Link>
          <span>/</span>
          <span>{dict.navDiscovered}</span>
        </div>
        <h1>{dict.discoveredTitle}</h1>
        <p>{dict.discoveredSub}</p>
      </div>
      <div className="pk-proof-stage">
        <div className="pk-table-scroll">
          <table className="pk-rate-table">
            <thead>
              <tr>
                <th>Repository</th>
                <th>Category</th>
                <th className="num">Stars</th>
                <th>Updated</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {discovered.map((r) => (
                <tr key={r.slug}>
                  <td>
                    <a href={r.website} target="_blank" rel="nofollow noopener noreferrer" className="pk-rate-engine">
                      <span>{r.name}</span>
                    </a>
                  </td>
                  <td><span className="pk-tag">{r.topic}</span></td>
                  <td className="num">{r.stars.toLocaleString()}</td>
                  <td className="pk-mono">{r.source_updated_at}</td>
                  <td>
                    <Link to={localizePath('/submit', locale)} className="pk-btn pk-btn-ghost">
                      {dict.claimListing}
                    </Link>
                  </td>
                </tr>
              ))}
              {discovered.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: 24, textAlign: 'center' }}>{dict.loading}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export function AccountPage() {
  const { locale, dict, account, refreshAccount } = useStore()
  const signOut = async () => {
    await fetch('/api/account/logout', { method: 'POST', credentials: 'include' })
    await refreshAccount()
  }

  return (
    <div className="pk-wrap">
      <div className="pk-page-head">
        <h1>{dict.accountTitle}</h1>
        <p>{dict.accountSub}</p>
      </div>
      <div className="pk-panel" style={{ maxWidth: 560 }}>
        {!account.loggedIn ? (
          <GoogleSignInButton />
        ) : (
          <>
            <p className="pk-row-summary">{fmt(dict.signedInAs, { email: account.email || '' })}</p>
            <div className="pk-row-tags">
              {account.active && <span className="pk-tag pk-tag-signal">{dict.proActive}</span>}
              {account.featuredActive && <span className="pk-tag pk-tag-accent">{dict.featuredActive}</span>}
            </div>
            <div className="pk-row-actions">
              <Link to={localizePath('/export', locale)} className="pk-btn pk-btn-primary">
                <span>{dict.navExport}</span>
              </Link>
              <Link to={localizePath('/submit', locale)} className="pk-btn">
                <span>{dict.navSubmit}</span>
              </Link>
              <button type="button" className="pk-btn pk-btn-ghost" onClick={signOut}>
                <span>{dict.signOut}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
