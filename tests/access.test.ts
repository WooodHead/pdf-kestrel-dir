import assert from 'node:assert/strict'
import { test } from 'node:test'
import { apiApp } from '../src/worker/api'
import type { Env } from '../src/worker/commercial'

function fakeEnv(queries: string[] = []): Env {
  const stmt = (sql: string) => ({
    bind: () => stmt(sql),
    first: async () => null,
    all: async () => ({ results: [] }),
    run: async () => ({ success: true }),
  })
  return {
    SITE_STAGE: 'local',
    WINDSEED_ACCOUNT_ORIGIN: 'https://windseed.app',
    ASSETS: { fetch: async () => new Response('not found', { status: 404 }) } as unknown as Fetcher,
    DB: {
      prepare: (sql: string) => {
        queries.push(sql)
        return stmt(sql)
      },
    } as unknown as D1Database,
  }
}

test('guest POST /api/account/checkout returns 401', async () => {
  const app = apiApp()
  const res = await app.request(
    'https://pdfkestrel.windseed.app/api/account/checkout',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://pdfkestrel.windseed.app' },
      body: JSON.stringify({ planSlug: 'pro' }),
    },
    fakeEnv(),
  )
  assert.equal(res.status, 401)
})

test('guest GET /api/export/xlsx returns 401 without sample=1, and 200 with sample=1', async () => {
  const app = apiApp()
  const locked = await app.request('https://pdfkestrel.windseed.app/api/export/xlsx', {}, fakeEnv())
  assert.equal(locked.status, 401)
  const sample = await app.request('https://pdfkestrel.windseed.app/api/export/xlsx?sample=1', {}, fakeEnv())
  assert.equal(sample.status, 200)
  assert.match(sample.headers.get('content-type') || '', /spreadsheetml\.sheet/)
})

test('empty POST /api/account/logout succeeds and expires session cookie while rejecting cross-site POST', async () => {
  const app = apiApp()
  const ok = await app.request(
    'https://pdfkestrel.windseed.app/api/account/logout',
    {
      method: 'POST',
      headers: { Origin: 'https://pdfkestrel.windseed.app', Cookie: 'pk_session=abc' },
    },
    fakeEnv(),
  )
  assert.equal(ok.status, 200)
  assert.match(ok.headers.get('set-cookie') || '', /Max-Age=0|Expires=/i)

  const csrf = await app.request(
    'https://pdfkestrel.windseed.app/api/account/logout',
    {
      method: 'POST',
      headers: { Origin: 'https://other.example' },
    },
    fakeEnv(),
  )
  assert.equal(csrf.status, 403)
})

test('/api/discovery/items queries discovered_pdf_engines table', async () => {
  const queries: string[] = []
  const app = apiApp()
  const res = await app.request('https://pdfkestrel.windseed.app/api/discovery/items', {}, fakeEnv(queries))
  assert.equal(res.status, 200)
  assert.ok(queries.some((q) => q.includes('discovered_pdf_engines')), `Expected discovered_pdf_engines query, got: ${queries}`)
})
