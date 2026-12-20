import { modes, type Mode } from './model'

export interface Scenario {
  pdfsPerMonth: number
  pagesPerPdf: number
  developers: number
  servers: number
  includeOss: boolean
  opsHoursPerMonth: number
  opsHourlyUsd: number
  revenueAtLeast1M: boolean
  requireCompliant: boolean
  billing: 'annual' | 'monthly'
  mode: 'any' | Mode
}

export const defaultScenario: Scenario = {
  pdfsPerMonth: 5000,
  pagesPerPdf: 4,
  developers: 2,
  servers: 1,
  includeOss: true,
  opsHoursPerMonth: 3,
  opsHourlyUsd: 75,
  revenueAtLeast1M: false,
  requireCompliant: false,
  billing: 'annual',
  mode: 'any',
}

export const presets: { id: string; labelEn: string; labelZh: string; scenario: Partial<Scenario> }[] = [
  {
    id: 'saas-invoicing',
    labelEn: 'SaaS Invoicing · 5k/mo',
    labelZh: 'SaaS 发票 · 5千/月',
    scenario: { pdfsPerMonth: 5000, pagesPerPdf: 2, developers: 2, servers: 1, includeOss: true, revenueAtLeast1M: false, requireCompliant: false, mode: 'any' },
  },
  {
    id: 'multipage-statements',
    labelEn: 'Statements · 25k/mo',
    labelZh: '对账单 · 2.5万/月',
    scenario: { pdfsPerMonth: 25000, pagesPerPdf: 12, developers: 3, servers: 2, includeOss: true, revenueAtLeast1M: true, requireCompliant: true, mode: 'any' },
  },
  {
    id: 'enterprise-batch',
    labelEn: 'Enterprise · 150k/mo',
    labelZh: '企业批处理 · 15万/月',
    scenario: { pdfsPerMonth: 150000, pagesPerPdf: 8, developers: 5, servers: 4, includeOss: true, revenueAtLeast1M: true, requireCompliant: true, mode: 'any' },
  },
  {
    id: 'oss-tco-check',
    labelEn: 'Self-Hosted OSS Check',
    labelZh: '开源自托管测算',
    scenario: { pdfsPerMonth: 40000, pagesPerPdf: 4, developers: 2, servers: 2, includeOss: true, opsHoursPerMonth: 4, opsHourlyUsd: 75, mode: 'html' },
  },
]

function clampInt(raw: string | null, fallback: number, min: number, max: number): number {
  if (raw === null || raw.trim() === '') return fallback
  const n = Number(raw)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, Math.round(n)))
}

export function parseScenario(params: URLSearchParams): Scenario {
  const rawMode = params.get('mode')
  const mode: 'any' | Mode = rawMode && (modes as readonly string[]).includes(rawMode) ? (rawMode as Mode) : 'any'
  return {
    pdfsPerMonth: clampInt(params.get('pdfs'), defaultScenario.pdfsPerMonth, 0, 2_000_000),
    pagesPerPdf: clampInt(params.get('pages'), defaultScenario.pagesPerPdf, 1, 200),
    developers: clampInt(params.get('devs'), defaultScenario.developers, 1, 100),
    servers: clampInt(params.get('servers'), defaultScenario.servers, 1, 50),
    includeOss: params.get('oss') !== '0',
    opsHoursPerMonth: clampInt(params.get('opsHrs'), defaultScenario.opsHoursPerMonth, 0, 80),
    opsHourlyUsd: clampInt(params.get('opsRate'), defaultScenario.opsHourlyUsd, 0, 300),
    revenueAtLeast1M: params.get('rev1m') === '1',
    requireCompliant: params.get('ua') === '1',
    billing: params.get('billing') === 'monthly' ? 'monthly' : 'annual',
    mode,
  }
}

export function serializeScenario(s: Scenario): URLSearchParams {
  const p = new URLSearchParams()
  if (s.pdfsPerMonth !== defaultScenario.pdfsPerMonth) p.set('pdfs', String(s.pdfsPerMonth))
  if (s.pagesPerPdf !== defaultScenario.pagesPerPdf) p.set('pages', String(s.pagesPerPdf))
  if (s.developers !== defaultScenario.developers) p.set('devs', String(s.developers))
  if (s.servers !== defaultScenario.servers) p.set('servers', String(s.servers))
  if (!s.includeOss) p.set('oss', '0')
  if (s.opsHoursPerMonth !== defaultScenario.opsHoursPerMonth) p.set('opsHrs', String(s.opsHoursPerMonth))
  if (s.opsHourlyUsd !== defaultScenario.opsHourlyUsd) p.set('opsRate', String(s.opsHourlyUsd))
  if (s.revenueAtLeast1M) p.set('rev1m', '1')
  if (s.requireCompliant) p.set('ua', '1')
  if (s.billing !== defaultScenario.billing) p.set('billing', s.billing)
  if (s.mode !== 'any') p.set('mode', s.mode)
  return p
}
