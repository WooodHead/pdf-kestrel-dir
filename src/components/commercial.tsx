import { useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { categories, categoryLabels, engines } from '../data/model'
import { serializeScenario } from '../data/scenario'
import { localizePath } from '../lib/i18n-prefix-seo'
import { fmt } from '../lib/i18n'
import { trackEvent } from '../lib/telemetry'
import { useStore } from './store'
import { Icon, SelectWrap } from './ui'

function GoogleSignInButton() {
  const { account, dict } = useStore()
  const startLogin = () => {
    const returnTo = typeof window !== 'undefined' ? window.location.href : 'https://pdfkestrel.windseed.app/account'
    window.location.assign(`${account.windseedOrigin}/api/account/google/start?returnTo=${encodeURIComponent(returnTo)}`)
  }
  return (
    <button type="button" className="pk-btn pk-btn-primary" onClick={startLogin}>
      <Icon name="user-line" size={15} />
      <span>{dict.signInGoogle}</span>
    </button>
  )
}

async function startCheckout(planSlug: 'pro' | 'featured', submissionId?: string) {
  trackEvent('checkout_started', planSlug)
  const res = await fetch('/api/account/checkout', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submissionId ? { planSlug, submissionId } : { planSlug }),
  })
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; checkoutUrl?: string; error?: string }
  const target = data.checkoutUrl || data.url
  if (res.ok && target) {
    window.location.assign(target)
    return null
  }
  return data.error || 'Checkout unavailable right now.'
}

export function PricingPage() {
  const { locale, dict, account } = useStore()
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const handlePro = async () => {
    if (!account.loggedIn) {
      window.location.assign(`${account.windseedOrigin}/api/account/google/start?returnTo=${encodeURIComponent(window.location.href)}`)
      return
    }
    setBusy(true)
    setMsg('')
    const err = await startCheckout('pro')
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
          <div>
            <span className="pk-plan-price">{dict.planFreePrice}</span>
          </div>
          <p className="pk-row-summary">{dict.planFreeDesc}</p>
          <div className="pk-plan-action">
            <a href="/api/export/xlsx?sample=1" className="pk-btn" style={{ width: '100%' }}>
              <Icon name="file-excel-2-line" size={15} />
              <span>{dict.freeSample}</span>
            </a>
          </div>
        </div>

        <div className="pk-plan-card pk-plan-card-featured">
          <h2>{dict.planProTitle}</h2>
          <div>
            <span className="pk-plan-price">{dict.planProPrice}</span>
            <span className="pk-plan-unit">{dict.planProUnit}</span>
          </div>
          <p className="pk-row-summary">{dict.planProDesc}</p>
          <div className="pk-plan-action">
            {account.active || account.featuredActive ? (
              <Link to={localizePath('/export', locale)} className="pk-btn pk-btn-primary" style={{ width: '100%' }}>
                <span>{dict.proActive}</span>
                <Icon name="arrow-right-line" size={14} />
              </Link>
            ) : (
              <button type="button" className="pk-btn pk-btn-primary" style={{ width: '100%' }} disabled={busy} onClick={handlePro}>
                <span>{account.loggedIn ? dict.planProCta : dict.signInGoogle}</span>
              </button>
            )}
          </div>
        </div>

        <div className="pk-plan-card">
          <h2>{dict.planFeatTitle}</h2>
          <div>
            <span className="pk-plan-price">{dict.planFeatPrice}</span>
            <span className="pk-plan-unit">{dict.planFeatUnit}</span>
          </div>
          <p className="pk-row-summary">{dict.planFeatDesc}</p>
          <div className="pk-plan-action">
            <Link to={localizePath('/submit', locale)} className="pk-btn pk-btn-ink" style={{ width: '100%' }}>
              <span>{dict.planFeatCta}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ExportPage() {
  const { locale, dict, scenario, replaceScenario, account, presets, refreshPresets } = useStore()
  const zh = locale === 'zh' || locale === 'zh-tw'
  const qs = serializeScenario(scenario).toString()
  const suffix = `lang=${zh ? 'zh' : 'en'}${qs ? `&${qs}` : ''}`
  const unlocked = account.loggedIn && (account.active || account.featuredActive)
  const [presetName, setPresetName] = useState('')
  const [note, setNote] = useState('')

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
              <p className="pk-status-note">{dict.exportLockedNote}</p>
              <div className="pk-row-actions">
                {!account.loggedIn ? (
                  <GoogleSignInButton />
                ) : (
                  <Link to={localizePath('/pricing', locale)} className="pk-btn pk-btn-primary">
                    <span>{dict.planProCta}</span>
                  </Link>
                )}
              </div>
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
  const { locale, dict, account } = useStore()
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
      const err = await startCheckout('featured', data.id)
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
