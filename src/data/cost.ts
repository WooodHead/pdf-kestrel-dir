import { bySlug, type Engine } from './model'
import { engineRates, type EngineRate, type Tier } from './rates'
import type { Scenario } from './scenario'

export interface Estimate {
  slug: string
  planLabel: string
  monthlyUsd: number
  year1Usd: number
  year3Usd: number
  perThousandUsd: number
  basis: 'calculated' | 'starting' | 'oss' | 'quote'
  cliffWarning: string
  sourceUrl: string
  opsUsdMonthly: number
  licenseUsdYear1: number
  computeUsdMonthly: number
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function evalTiers(tiers: Tier[], volume: number, annualDiscount: number, billing: 'annual' | 'monthly'): { monthly: number; plan: string; cliff: string } {
  const mult = billing === 'annual' ? 1 - annualDiscount : 1
  if (volume <= 0) {
    return { monthly: round2(tiers[0].monthlyUsd * mult), plan: tiers[0].plan, cliff: '' }
  }
  const fitting = tiers.find((t) => volume <= t.maxDocs)
  if (fitting) {
    const nearUpper = volume >= fitting.maxDocs * 0.9 && fitting !== tiers[tiers.length - 1]
    const next = nearUpper ? tiers[tiers.indexOf(fitting) + 1] : null
    const cliff = next
      ? `Near cap (${fitting.maxDocs.toLocaleString()}); next tier ${next.plan} is $${round2(next.monthlyUsd * mult).toFixed(2)}/mo.`
      : ''
    return { monthly: round2(fitting.monthlyUsd * mult), plan: fitting.plan, cliff }
  }
  const top = tiers[tiers.length - 1]
  const extra = Math.max(0, volume - top.maxDocs)
  const overageRate = top.overagePerDoc ?? (top.monthlyUsd / Math.max(1, top.maxDocs))
  return {
    monthly: round2((top.monthlyUsd + extra * overageRate) * mult),
    plan: `${top.plan} + overage`,
    cliff: `Exceeds ${top.maxDocs.toLocaleString()}/mo cap; includes est. overage.`,
  }
}

export function estimateEngine(item: Engine, s: Scenario): Estimate | null {
  const rate: EngineRate | undefined = engineRates[item.slug]
  if (!rate) return null

  const docs = Math.max(0, s.pdfsPerMonth)
  const pages = Math.max(1, s.pagesPerPdf)
  const devs = Math.max(1, s.developers)
  const servers = Math.max(1, s.servers)
  const mult = s.billing === 'annual' ? 1 - rate.annualDiscount : 1

  if (rate.unit === 'per_doc_tier' && rate.tiers) {
    const r = evalTiers(rate.tiers, docs, rate.annualDiscount, s.billing)
    const y1 = round2(r.monthly * 12)
    return {
      slug: item.slug,
      planLabel: r.plan,
      monthlyUsd: r.monthly,
      year1Usd: y1,
      year3Usd: round2(y1 * 3),
      perThousandUsd: docs > 0 ? round2((r.monthly / docs) * 1000) : 0,
      basis: 'calculated',
      cliffWarning: r.cliff,
      sourceUrl: rate.sourceUrl,
      opsUsdMonthly: 0,
      licenseUsdYear1: y1,
      computeUsdMonthly: 0,
    }
  }

  if (rate.unit === 'per_credit_doc') {
    const creditsNeeded = docs * (rate.creditsPerDoc ?? 1)
    if (rate.tiers) {
      const r = evalTiers(rate.tiers, creditsNeeded, rate.annualDiscount, s.billing)
      const y1 = round2(r.monthly * 12)
      return {
        slug: item.slug,
        planLabel: r.plan,
        monthlyUsd: r.monthly,
        year1Usd: y1,
        year3Usd: round2(y1 * 3),
        perThousandUsd: docs > 0 ? round2((r.monthly / docs) * 1000) : 0,
        basis: 'calculated',
        cliffWarning: r.cliff,
        sourceUrl: rate.sourceUrl,
        opsUsdMonthly: 0,
        licenseUsdYear1: y1,
        computeUsdMonthly: 0,
      }
    }
    const billable = Math.max(0, creditsNeeded - (rate.freeCredits ?? 0))
    const monthly = round2(billable * (rate.unitUsd ?? 0))
    const y1 = round2(monthly * 12)
    return {
      slug: item.slug,
      planLabel: billable === 0 ? 'Free allowance' : 'Pay-as-you-go',
      monthlyUsd: monthly,
      year1Usd: y1,
      year3Usd: round2(y1 * 3),
      perThousandUsd: docs > 0 ? round2((monthly / docs) * 1000) : 0,
      basis: 'calculated',
      cliffWarning: rate.freeCredits ? `First ${rate.freeCredits.toLocaleString()} tx/mo free, then est. $${rate.unitUsd}/tx.` : '',
      sourceUrl: rate.sourceUrl,
      opsUsdMonthly: 0,
      licenseUsdYear1: y1,
      computeUsdMonthly: 0,
    }
  }

  if (rate.unit === 'per_page_credit' && rate.tiers) {
    const units = Math.ceil(docs * pages * (rate.creditsPerPage ?? 1))
    const r = evalTiers(rate.tiers, units, rate.annualDiscount, s.billing)
    const y1 = round2(r.monthly * 12)
    return {
      slug: item.slug,
      planLabel: `${r.plan} (${pages}p)`,
      monthlyUsd: r.monthly,
      year1Usd: y1,
      year3Usd: round2(y1 * 3),
      perThousandUsd: docs > 0 ? round2((r.monthly / docs) * 1000) : 0,
      basis: 'calculated',
      cliffWarning: pages >= 10 ? `Multi-page multiplier active (${pages} pages/doc).` : r.cliff,
      sourceUrl: rate.sourceUrl,
      opsUsdMonthly: 0,
      licenseUsdYear1: y1,
      computeUsdMonthly: 0,
    }
  }

  if (rate.unit === 'per_server_license') {
    const licenseY1 = round2((rate.perServerOneTime ?? 0) * servers)
    const maintenanceY = round2(licenseY1 * (rate.maintenanceRate ?? 0.2))
    const computeMo = round2(25 * servers)
    const opsMo = round2(s.opsHoursPerMonth * 0.5 * s.opsHourlyUsd)
    const y1 = round2(licenseY1 + (computeMo + opsMo) * 12)
    const y3 = round2(licenseY1 + maintenanceY * 2 + (computeMo + opsMo) * 36)
    const moEq = round2(y1 / 12)
    return {
      slug: item.slug,
      planLabel: `${servers} server${servers > 1 ? 's' : ''}`,
      monthlyUsd: moEq,
      year1Usd: y1,
      year3Usd: y3,
      perThousandUsd: docs > 0 ? round2((moEq / docs) * 1000) : 0,
      basis: 'calculated',
      cliffWarning: rate.annualSiteUsd ? `Optional annual site license: $${rate.annualSiteUsd.toLocaleString()}/yr.` : '',
      sourceUrl: rate.sourceUrl,
      opsUsdMonthly: opsMo,
      licenseUsdYear1: licenseY1,
      computeUsdMonthly: computeMo,
    }
  }

  if (rate.unit === 'per_dev_license') {
    let licenseY1 = 0
    let planLabel = `${devs} dev${devs > 1 ? 's' : ''}`
    if (rate.devBundles) {
      const b = rate.devBundles.find((x) => devs <= x.maxDevs) ?? rate.devBundles[rate.devBundles.length - 1]
      licenseY1 = b.firstYearUsd
      planLabel = b.plan
    } else {
      licenseY1 = round2((rate.perDevFirstYear ?? 0) * devs)
    }
    const renewal = round2(licenseY1 * (rate.maintenanceRate ?? 0.35))
    const y3 = round2(licenseY1 + renewal * 2)
    const moEq = round2(licenseY1 / 12)
    return {
      slug: item.slug,
      planLabel,
      monthlyUsd: moEq,
      year1Usd: licenseY1,
      year3Usd: y3,
      perThousandUsd: docs > 0 ? round2((moEq / docs) * 1000) : 0,
      basis: 'calculated',
      cliffWarning: 'SaaS redistribution or OEM terms may add separate fees.',
      sourceUrl: rate.sourceUrl,
      opsUsdMonthly: 0,
      licenseUsdYear1: licenseY1,
      computeUsdMonthly: 0,
    }
  }

  if (rate.unit === 'revenue_cliff_sdk') {
    if (!s.revenueAtLeast1M) {
      return {
        slug: item.slug,
        planLabel: 'Community (<$1M rev)',
        monthlyUsd: 0,
        year1Usd: 0,
        year3Usd: 0,
        perThousandUsd: 0,
        basis: 'calculated',
        cliffWarning: 'Triggers paid commercial seat license at $1M+ annual revenue.',
        sourceUrl: rate.sourceUrl,
        opsUsdMonthly: 0,
        licenseUsdYear1: 0,
        computeUsdMonthly: 0,
      }
    }
    const licenseY1 = round2((rate.perDevFirstYear ?? 999) * devs * mult)
    const moEq = round2(licenseY1 / 12)
    return {
      slug: item.slug,
      planLabel: `Commercial (${devs} dev)`,
      monthlyUsd: moEq,
      year1Usd: licenseY1,
      year3Usd: round2(licenseY1 * 3),
      perThousandUsd: docs > 0 ? round2((moEq / docs) * 1000) : 0,
      basis: 'calculated',
      cliffWarning: '$1M revenue threshold active: commercial seats required.',
      sourceUrl: rate.sourceUrl,
      opsUsdMonthly: 0,
      licenseUsdYear1: licenseY1,
      computeUsdMonthly: 0,
    }
  }

  // oss_compute
  const computeMo = round2((rate.baseComputeUsd ?? 20) + Math.max(0, servers - 1) * (rate.extraServerComputeUsd ?? 20))
  const opsMo = round2(s.opsHoursPerMonth * (rate.opsFactor ?? 1) * s.opsHourlyUsd)
  const monthly = round2(computeMo + opsMo)
  const y1 = round2(monthly * 12)
  return {
    slug: item.slug,
    planLabel: `Self-hosted (${servers} node${servers > 1 ? 's' : ''})`,
    monthlyUsd: monthly,
    year1Usd: y1,
    year3Usd: round2(y1 * 3),
    perThousandUsd: docs > 0 ? round2((monthly / docs) * 1000) : 0,
    basis: 'calculated',
    cliffWarning: opsMo > 0 ? `Includes $${opsMo}/mo est. ops maintenance.` : 'Compute only ($0 software license).',
    sourceUrl: rate.sourceUrl,
    opsUsdMonthly: opsMo,
    licenseUsdYear1: 0,
    computeUsdMonthly: computeMo,
  }
}

export function rankedEstimates(items: Engine[], s: Scenario): Estimate[] {
  const out: Estimate[] = []
  for (const item of items) {
    if (!s.includeOss && item.oss) continue
    if (s.mode !== 'any' && item.mode !== s.mode) continue
    if (s.requireCompliant && !item.pdfA && !item.pdfUA) continue
    const e = estimateEngine(item, s)
    if (e) out.push(e)
  }
  return out.sort((a, b) => a.year1Usd - b.year1Usd || a.slug.localeCompare(b.slug))
}

export interface BreakEvenNote {
  licenseSlug: string
  cloudSlug: string
  months: number | null
  cloudMonthly: number
  licenseYear1: number
}

export function computeBreakEven(s: Scenario): BreakEvenNote | null {
  const docraptor = bySlug['docraptor']
  const prince = bySlug['princexml']
  if (!docraptor || !prince) return null
  const cloud = estimateEngine(docraptor, s)
  const lic = estimateEngine(prince, s)
  if (!cloud || !lic || cloud.monthlyUsd <= lic.computeUsdMonthly + lic.opsUsdMonthly) {
    return {
      licenseSlug: 'princexml',
      cloudSlug: 'docraptor',
      months: null,
      cloudMonthly: cloud?.monthlyUsd ?? 0,
      licenseYear1: lic?.year1Usd ?? 0,
    }
  }
  const monthlySaving = cloud.monthlyUsd - (lic.computeUsdMonthly + lic.opsUsdMonthly)
  const months = Math.max(1, Math.ceil(lic.licenseUsdYear1 / monthlySaving))
  return {
    licenseSlug: 'princexml',
    cloudSlug: 'docraptor',
    months,
    cloudMonthly: cloud.monthlyUsd,
    licenseYear1: lic.year1Usd,
  }
}

export function usd(n: number): string {
  if (n >= 1000) return `$${Math.round(n).toLocaleString('en-US')}`
  if (n === Math.floor(n)) return `$${n}`
  return `$${n.toFixed(2)}`
}
