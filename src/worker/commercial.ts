import type { Context, Hono } from 'hono'
import { z } from 'zod'
import { categories, engines, fee, pickEngines, productId } from '../data/model'
import { knownSlugs, planForm, presetLimit, samples, strictScenario } from '../data/buyer'
import { isValidSubmissionId, normalizeWebsiteDomain } from '../lib/shared-kit/directory-core'
import {
  loadDirectoryAccountOverview,
  readCookieValue,
  registerDirectoryAccountRoutes,
} from '../lib/shared-kit/directory-account-routes'
import type { PlatformProxyEnv } from '../lib/shared-kit/worker-platform-proxy'
import { isUnsafeText } from './discovery'
import { buildRecords, buildWorkbook, serializeCsv, type ExportOptions } from './workbook'

export interface Env extends PlatformProxyEnv {
  DB: D1Database
  SITE_STAGE: 'dev' | 'prod' | 'local'
  ASSETS: Fetcher
  INDEXNOW_KEY?: string
}

export type Bindings = { Bindings: Env }

export const SESSION_COOKIE = 'pk_session'

async function account(c: Context<Bindings>) {
  let token: string | null = null
  try {
    token = readCookieValue(c.req.raw, SESSION_COOKIE)
  } catch {
    return loadDirectoryAccountOverview(c.env, null, productId)
  }
  return loadDirectoryAccountOverview(c.env, token, productId)
}

export function validWebsite(raw: string): boolean {
  try {
    const u = new URL(raw)
    const h = u.hostname.toLowerCase()
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      !u.port &&
      !u.search &&
      !u.hash &&
      /^(?!-)(?:[a-z0-9-]+\.)+[a-z]{2,24}$/i.test(h) &&
      !/(^|\.)(local|localhost|internal|test|invalid|example|onion)$/.test(h)
    )
  } catch {
    return false
  }
}

const vendorForm = z
  .object({
    name: z.string().trim().min(2).max(84),
    website: z.string().trim().max(260).refine(validWebsite),
    topic: z.enum(categories),
    summary: z.string().trim().min(20).max(500),
    offer: z.string().trim().max(150).default(''),
    tier: z.enum(['standard', 'badge', 'featured']),
    companyFax: z.literal('').optional(),
  })
  .strict()

const projection = 'id,name,website,topic,summary,offer,tier,status,created_at,paid_at,approved_at'

export function commercial(app: Hono<Bindings>) {
  app.use('/api/account/checkout', async (c, next) => {
    if (c.req.method !== 'POST') return next()
    const who = await account(c)
    if (!who.loggedIn || !who.accountId) {
      return c.json({ ok: false, error: 'Sign in with Google required' }, 401)
    }
    const form = await c.req.json().catch(() => null)
    if (!form || !['featured', 'pro'].includes(form.planSlug)) {
      return c.json({ ok: false, error: 'Invalid plan' }, 400)
    }
    if (form.planSlug === 'featured') {
      if (who.featuredActive) return c.json({ ok: false, error: 'Review already purchased' }, 409)
      if (!isValidSubmissionId(form.submissionId)) {
        return c.json({ ok: false, error: 'Submission required' }, 400)
      }
      const owned = await c.env.DB.prepare(
        `SELECT id FROM directory_submissions WHERE id=? AND account_id=? AND tier='featured' AND status='awaiting_payment'`,
      )
        .bind(form.submissionId, who.accountId)
        .first()
      if (!owned) return c.json({ ok: false, error: 'Review request not found' }, 404)
    } else if (who.active || who.featuredActive || form.submissionId) {
      return c.json({ ok: false, error: 'Check existing access' }, 409)
    }
    await next()
  })

  registerDirectoryAccountRoutes(app, {
    productId,
    brandName: 'PDF Kestrel',
    sessionCookieName: SESSION_COOKIE,
    proPriceUsd: fee.pro,
    featuredPriceUsd: fee.featured,
  })

  app.get('/api/export/:format', async (c) => {
    const format = c.req.param('format')
    if (!['xlsx', 'json', 'csv'].includes(format)) return c.json({ ok: false }, 404)
    const demo = c.req.query('sample') === '1'
    if (!demo) {
      const who = await account(c)
      if (!who.loggedIn || !who.accountId) {
        return c.json({ ok: false, error: 'Sign in with Google required' }, 401)
      }
      if (!who.active && !who.featuredActive) {
        return c.json({ ok: false, error: 'Pro Workbook required' }, 403)
      }
    }
    const params = new URL(c.req.url).searchParams
    const requested = params.get('items')
    const keys = requested ? requested.split(',').filter(Boolean) : []
    if (!knownSlugs(keys) || params.getAll('items').length > 1) {
      return c.json({ ok: false, error: 'Invalid items' }, 400)
    }
    const scenario = strictScenario(params)
    if (!scenario) return c.json({ ok: false, error: 'Invalid scenario' }, 400)
    const opts: ExportOptions = {
      items: demo ? samples : keys.length ? pickEngines(keys) : engines,
      scenario,
      lang: c.req.query('lang') === 'zh' ? 'zh' : 'en',
      isSample: demo,
    }
    const filename = `PDF-Kestrel-${demo ? 'sample' : keys.length ? 'shortlist' : 'directory'}-${opts.lang}-${scenario.pdfsPerMonth}.${format}`
    const mime =
      format === 'xlsx'
        ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        : format === 'csv'
          ? 'text/csv; charset=utf-8'
          : 'application/json; charset=utf-8'
    const body =
      format === 'xlsx'
        ? buildWorkbook(opts)
        : format === 'csv'
          ? serializeCsv(opts)
          : JSON.stringify({ generated: new Date().toISOString(), scenario, items: buildRecords(opts) }, null, 2)
    return new Response(body as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  })

  app.get('/api/presets', async (c) => {
    const who = await account(c)
    if (!who.loggedIn || !who.accountId) return c.json({ ok: false, error: 'Unauthorized' }, 401)
    const res = await c.env.DB.prepare(
      `SELECT id, name, request_json, updated_at FROM budget_presets WHERE account_id=? ORDER BY updated_at DESC LIMIT ?`,
    )
      .bind(who.accountId, presetLimit)
      .all<{ id: string; name: string; request_json: string; updated_at: number }>()
    return c.json({
      ok: true,
      presets: (res.results ?? []).map((r) => ({
        id: r.id,
        name: r.name,
        scenario: JSON.parse(r.request_json),
        updatedAt: r.updated_at,
      })),
    })
  })

  app.post('/api/presets', async (c) => {
    const who = await account(c)
    if (!who.loggedIn || !who.accountId) return c.json({ ok: false, error: 'Unauthorized' }, 401)
    if (!who.active && !who.featuredActive) return c.json({ ok: false, error: 'Pro required' }, 403)
    const parsed = planForm.safeParse(await c.req.json().catch(() => null))
    if (!parsed.success) return c.json({ ok: false, error: 'Invalid preset' }, 400)
    const countRow = await c.env.DB.prepare(`SELECT COUNT(*) AS cnt FROM budget_presets WHERE account_id=?`)
      .bind(who.accountId)
      .first<{ cnt: number }>()
    if ((countRow?.cnt ?? 0) >= presetLimit) {
      return c.json({ ok: false, error: 'Preset limit reached' }, 409)
    }
    const id = crypto.randomUUID()
    await c.env.DB.prepare(
      `INSERT INTO budget_presets (account_id, id, name, request_json, updated_at)
       VALUES (?, ?, ?, ?, unixepoch())
       ON CONFLICT(account_id, name) DO UPDATE SET request_json=excluded.request_json, updated_at=unixepoch()`,
    )
      .bind(who.accountId, id, parsed.data.name, JSON.stringify(parsed.data.scenario))
      .run()
    return c.json({ ok: true, id })
  })

  app.post('/api/presets/delete', async (c) => {
    const who = await account(c)
    if (!who.loggedIn || !who.accountId) return c.json({ ok: false, error: 'Unauthorized' }, 401)
    const body = (await c.req.json().catch(() => null)) as { id?: string } | null
    if (!body?.id || !/^[a-z0-9-]{8,64}$/i.test(body.id)) {
      return c.json({ ok: false, error: 'Invalid id' }, 400)
    }
    await c.env.DB.prepare(`DELETE FROM budget_presets WHERE account_id=? AND id=?`)
      .bind(who.accountId, body.id)
      .run()
    return c.json({ ok: true })
  })

  app.get('/api/submissions', async (c) => {
    const who = await account(c)
    if (!who.loggedIn || !who.accountId) return c.json({ ok: false, error: 'Unauthorized' }, 401)
    const rows = await c.env.DB.prepare(
      `SELECT ${projection} FROM directory_submissions WHERE account_id=? ORDER BY created_at DESC LIMIT 30`,
    )
      .bind(who.accountId)
      .all()
    return c.json({ ok: true, items: rows.results ?? [] })
  })

  app.post('/api/submissions', async (c) => {
    const who = await account(c)
    if (!who.loggedIn || !who.accountId || !who.email) {
      return c.json({ ok: false, error: 'Sign in with Google required' }, 401)
    }
    const parsed = vendorForm.safeParse(await c.req.json().catch(() => null))
    if (!parsed.success) return c.json({ ok: false, error: 'Check required fields' }, 400)
    const d = parsed.data
    if (d.companyFax) return c.json({ ok: false, error: 'Invalid request' }, 400)
    if (isUnsafeText(d.name) || isUnsafeText(d.summary) || isUnsafeText(d.offer)) {
      return c.json({ ok: false, error: 'Unsupported content' }, 400)
    }
    const domain = normalizeWebsiteDomain(d.website)
    if (!domain) return c.json({ ok: false, error: 'Invalid website domain' }, 400)
    const status = d.tier === 'featured' ? 'awaiting_payment' : 'pending'
    const id = crypto.randomUUID()
    try {
      await c.env.DB.prepare(
        `INSERT INTO directory_submissions (id, account_id, email, name, website, domain, topic, summary, offer, tier, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(id, who.accountId, who.email, d.name, d.website, domain, d.topic, d.summary, d.offer, d.tier, status)
        .run()
    } catch {
      return c.json({ ok: false, error: 'Submission for this domain or featured slot already exists' }, 409)
    }
    return c.json({ ok: true, id, status, tier: d.tier })
  })

  app.get('/api/sponsors', async (c) => {
    const res = await c.env.DB.prepare(
      `SELECT sp.id, sub.name, sub.website, sub.topic, sub.summary, sub.offer
       FROM directory_sponsors sp
       JOIN directory_submissions sub ON sub.id = sp.submission_id
       WHERE sp.start_time <= unixepoch() AND sp.end_time >= unixepoch() AND sub.status = 'approved'
       LIMIT 4`,
    ).all()
    return c.json({ ok: true, sponsors: res.results ?? [] })
  })
}
