import { z } from 'zod'
import { bySlug, pickEngines, type Engine } from './model'
import { parseScenario, type Scenario } from './scenario'

export const presetLimit = 12

export const sampleSlugs = [
  'docraptor',
  'pdfmonkey',
  'craftmypdf',
  'apitemplate',
  'princexml',
  'ironpdf',
  'questpdf',
  'gotenberg',
]

export const samples: Engine[] = pickEngines(sampleSlugs)

export function knownSlugs(keys: string[]): boolean {
  if (keys.length === 0) return true
  if (keys.length > 40) return false
  return keys.every((k) => Boolean(bySlug[k]))
}

export function strictScenario(params: URLSearchParams): Scenario | null {
  const numCheck = (k: string, min: number, max: number) => {
    const v = params.get(k)
    if (v === null || v === '') return true
    const n = Number(v)
    return Number.isInteger(n) && n >= min && n <= max
  }
  if (!numCheck('pdfs', 0, 2_000_000)) return null
  if (!numCheck('pages', 1, 200)) return null
  if (!numCheck('devs', 1, 100)) return null
  if (!numCheck('servers', 1, 50)) return null
  if (!numCheck('opsHrs', 0, 80)) return null
  if (!numCheck('opsRate', 0, 300)) return null
  return parseScenario(params)
}

export const planForm = z
  .object({
    name: z.string().trim().min(1).max(60),
    scenario: z.object({
      pdfsPerMonth: z.number().int().min(0).max(2_000_000),
      pagesPerPdf: z.number().int().min(1).max(200),
      developers: z.number().int().min(1).max(100),
      servers: z.number().int().min(1).max(50),
      includeOss: z.boolean(),
      opsHoursPerMonth: z.number().int().min(0).max(80),
      opsHourlyUsd: z.number().int().min(0).max(300),
      revenueAtLeast1M: z.boolean(),
      requireCompliant: z.boolean(),
      billing: z.enum(['annual', 'monthly']),
      mode: z.enum(['any', 'html', 'visual', 'office', 'code', 'form']),
    }),
  })
  .strict()
