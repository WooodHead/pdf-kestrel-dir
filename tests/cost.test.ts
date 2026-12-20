import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bySlug, engines } from '../src/data/model'
import { computeBreakEven, estimateEngine, rankedEstimates } from '../src/data/cost'
import { defaultScenario } from '../src/data/scenario'

test('DocRaptor 5,000 -> 5,001 docs/mo steps cleanly from Max to Bronze', () => {
  const item = bySlug['docraptor']
  assert.ok(item)
  const at5k = estimateEngine(item, { ...defaultScenario, pdfsPerMonth: 5000, billing: 'monthly' })!
  const at5001 = estimateEngine(item, { ...defaultScenario, pdfsPerMonth: 5001, billing: 'monthly' })!
  assert.equal(at5k.monthlyUsd, 149)
  assert.equal(at5k.planLabel, 'Max')
  assert.equal(at5001.monthlyUsd, 399)
  assert.equal(at5001.planLabel, 'Bronze')
})

test('CraftMyPDF 3,000 -> 3,001 docs/mo steps from Plus ($49) to Professional ($99)', () => {
  const item = bySlug['craftmypdf']
  assert.ok(item)
  const at3k = estimateEngine(item, { ...defaultScenario, pdfsPerMonth: 3000, billing: 'monthly' })!
  const at3001 = estimateEngine(item, { ...defaultScenario, pdfsPerMonth: 3001, billing: 'monthly' })!
  assert.equal(at3k.monthlyUsd, 49)
  assert.equal(at3001.monthlyUsd, 99)
})

test('QuestPDF switches from $0 Community (<$1M) to commercial seats (>=$1M)', () => {
  const item = bySlug['questpdf']
  assert.ok(item)
  const under = estimateEngine(item, { ...defaultScenario, developers: 3, revenueAtLeast1M: false, billing: 'monthly' })!
  const over = estimateEngine(item, { ...defaultScenario, developers: 3, revenueAtLeast1M: true, billing: 'monthly' })!
  assert.equal(under.year1Usd, 0)
  assert.equal(over.year1Usd, 2997)
})

test('Adobe PDF Services gives 500 free transactions then estimates $0.05/tx', () => {
  const item = bySlug['adobe-pdf-services']
  assert.ok(item)
  const free = estimateEngine(item, { ...defaultScenario, pdfsPerMonth: 500 })!
  const paid = estimateEngine(item, { ...defaultScenario, pdfsPerMonth: 1500 })!
  assert.equal(free.monthlyUsd, 0)
  assert.equal(paid.monthlyUsd, 50)
})

test('PDF.co scales with multi-page documents', () => {
  const item = bySlug['pdf-co']
  assert.ok(item)
  const shortDoc = estimateEngine(item, { ...defaultScenario, pdfsPerMonth: 1000, pagesPerPdf: 1, billing: 'monthly' })!
  const longDoc = estimateEngine(item, { ...defaultScenario, pdfsPerMonth: 1000, pagesPerPdf: 15, billing: 'monthly' })!
  assert.ok(longDoc.monthlyUsd > shortDoc.monthlyUsd)
})

test('Self-hosted OSS ops hours toggle changes Gotenberg TCO transparently', () => {
  const item = bySlug['gotenberg']
  assert.ok(item)
  const computeOnly = estimateEngine(item, { ...defaultScenario, servers: 1, opsHoursPerMonth: 0 })!
  const withOps = estimateEngine(item, { ...defaultScenario, servers: 1, opsHoursPerMonth: 6, opsHourlyUsd: 75 })!
  assert.equal(computeOnly.monthlyUsd, 24)
  assert.equal(withOps.monthlyUsd, 474)
})

test('PrinceXML break-even beats DocRaptor at 15k monthly invoices', () => {
  const be = computeBreakEven({ ...defaultScenario, pdfsPerMonth: 15000, servers: 1, opsHoursPerMonth: 1, opsHourlyUsd: 50, billing: 'monthly' })
  assert.ok(be && be.months !== null && be.months <= 12)
})

test('rankedEstimates honors exclude-OSS and PDF/UA/A compliance filters', () => {
  const all = rankedEstimates(engines, defaultScenario)
  const noOss = rankedEstimates(engines, { ...defaultScenario, includeOss: false })
  assert.ok(all.length >= 25)
  assert.ok(noOss.length < all.length)
  assert.ok(noOss.every((e) => !bySlug[e.slug]?.oss))
})
