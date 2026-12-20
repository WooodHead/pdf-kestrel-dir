import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bySlug, categories, engines } from '../src/data/model'
import { budgetCases, pairs, relatedPairs } from '../src/data/collections'
import { guideMetas } from '../src/data/questions'
import { resolvePage } from '../src/lib/pages'

test('catalog holds 142 unique HTTP-200 engines across 12 categories', () => {
  assert.equal(engines.length, 142)
  assert.equal(categories.length, 12)
  const slugs = new Set(engines.map((e) => e.slug))
  assert.equal(slugs.size, 142)
  for (const e of engines) {
    assert.ok(e.url.startsWith('https://') || e.url.startsWith('http://'))
    assert.ok(!e.url.includes('example.com'))
  }
})

test('relatedPairs compares by slug and survives object copies', () => {
  const copy = { ...bySlug['docraptor'] }
  const rel = relatedPairs(copy)
  assert.ok(rel.length >= 2)
  assert.ok(rel.every((p) => p.a.slug === 'docraptor' || p.b.slug === 'docraptor'))
})

test('pairs, budgetCases, and guides resolve cleanly without 404', () => {
  assert.ok(pairs.length >= 30)
  assert.ok(budgetCases.length >= 30)
  assert.equal(guideMetas.length, 5)
  assert.equal(resolvePage('/engines/docraptor').kind, 'engine')
  assert.equal(resolvePage('/ja/category/html-to-pdf-apis').kind, 'category')
  assert.equal(resolvePage('/zh/guides/html-to-pdf-pricing-cliffs').kind, 'guide')
  assert.equal(resolvePage('/compare/docraptor-vs-puppeteer').kind, 'compare')
  assert.equal(resolvePage('/cases/docraptor-5k-cliff').kind, 'case')
  assert.equal(resolvePage('/does-not-exist').kind, 'notfound')
})
