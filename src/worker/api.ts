import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { z } from 'zod'
import { engines, origin, productId, verified } from '../data/model'
import { isHumanAnalyticsRequest } from '../lib/shared-kit/worker-platform-proxy'
import { fetchWindseedUpstream } from '../lib/shared-kit/directory-account-routes'
import { commercial, type Bindings } from './commercial'
import { discoverOnVisit, recentDiscovered } from './discovery'

const responseForm = z
  .object({
    submissionId: z.uuid(),
    message: z.string().trim().min(5).max(2500),
    email: z.union([z.email().max(254), z.literal('')]).default(''),
    locale: z.string().max(16).default('en'),
    category: z.enum(['bug', 'feature_request', 'usability', 'other']).default('other'),
    website: z.literal('').default(''),
  })
  .strict()

const events = [
  'directory_visit',
  'tool_opened',
  'price_opened',
  'search_used',
  'compare_added',
  'compare_opened',
  'shortlist_saved',
  'sample_download',
  'export_download',
  'export_paywall',
  'checkout_started',
  'vendor_submitted',
  'claim_clicked',
  'sponsor_clicked',
  'feedback_sent',
  'pricing_view',
  'budget_changed',
  'budget_saved',
  'comparison_shared',
] as const

const metric = z.object({
  eventName: z.enum(events),
  targetSlug: z.string().regex(/^[a-z0-9_-]{0,96}$/),
  entryPoint: z.string().regex(/^\/[a-zA-Z0-9/_-]{0,165}$/),
  visitorId: z.uuid().optional(),
})

export function apiApp() {
  const app = new Hono<Bindings>()
  app.use('*', async (c, next) => {
    c.header('Cache-Control', 'private, no-store')
    c.header('X-Content-Type-Options', 'nosniff')
    const source = c.req.header('origin')
    if (c.req.method === 'POST') {
      if (
        (source && source !== new URL(c.req.url).origin) ||
        c.req.header('sec-fetch-site') === 'cross-site'
      ) {
        return c.json({ ok: false, error: 'Cross-site request' }, 403)
      }
      // Accept zero-length sign-out POST bodies sent by Cloudflare fetch runtime while keeping CSRF origin check above.
      const mime = c.req.header('content-type')?.split(';', 1)[0].trim().toLowerCase()
      const emptyLogout =
        c.req.path === '/api/account/logout' && !mime && (c.req.header('content-length') ?? '0') === '0'
      if (!emptyLogout && mime !== 'application/json') {
        return c.json({ ok: false, error: 'Expected JSON' }, 415)
      }
    }
    await next()
  })

  app.use(
    '*',
    bodyLimit({
      maxSize: 16 * 1024,
      onError: (c) => c.json({ ok: false, error: 'Request too large' }, 413),
    }),
  )

  app.onError((err, c) => {
    console.warn('PDF Kestrel API', c.req.method, c.req.routePath, err.name)
    return c.json({ ok: false, error: 'Service unavailable' }, 503)
  })

  app.get('/api/health', (c) => c.json({ ok: true, productId, count: engines.length, verified }))

  app.use('/api/*', async (c, next) => {
    if (
      c.env.SITE_STAGE !== 'local' &&
      c.req.method === 'GET' &&
      ['/api/listings', '/api/discovery/items'].includes(c.req.path)
    ) {
      const update = discoverOnVisit(c.env.DB).catch(() => console.warn('Discovery skipped'))
      c.executionCtx.waitUntil(update)
    }
    await next()
  })

  commercial(app)

  app.get('/api/discovery/items', async (c) => {
    const items = await recentDiscovered(c.env.DB)
    return c.json({ ok: true, items })
  })

  app.post('/api/metrics', async (c) => {
    if (!isHumanAnalyticsRequest(c.req.raw, new URL(origin).hostname)) return c.json({ ok: true, skipped: true })
    const parsed = metric.safeParse(await c.req.json().catch(() => null))
    if (!parsed.success) return c.json({ ok: false, error: 'invalid' }, 400)
    const { eventName, targetSlug, entryPoint, visitorId } = parsed.data
    await c.env.DB.prepare(
      `INSERT INTO analytics_events (event_name, target_slug, entry_point) VALUES (?, ?, ?)`,
    )
      .bind(eventName, targetSlug, entryPoint)
      .run()
    if (visitorId) {
      await c.env.DB.prepare(
        `INSERT INTO analytics_visitors (visitor_id, visit_count, last_seen_at) VALUES (?, 1, unixepoch())
         ON CONFLICT(visitor_id) DO UPDATE SET visit_count = visit_count + 1, last_seen_at = unixepoch()`,
      )
        .bind(visitorId)
        .run()
    }
    return c.json({ ok: true })
  })

  app.post('/api/feedback', async (c) => {
    const result = responseForm.safeParse(await c.req.json().catch(() => null))
    if (!result.success) return c.json({ ok: false, error: 'invalid' }, 400)
    const { submissionId, message, email, category, locale, website } = result.data
    if (website) return c.json({ ok: false, error: 'invalid' }, 400)
    if (c.env.SITE_STAGE !== 'prod' || new URL(c.req.url).hostname !== new URL(origin).hostname) {
      return c.json({ ok: false, error: 'Local preview' }, 503)
    }
    const payload = {
      schemaVersion: 1,
      submissionId,
      projectId: productId,
      projectName: 'PDF Kestrel',
      projectType: 'web_app',
      projectVersion: '1.0.0',
      surface: 'directory',
      category,
      message,
      contactEmail: email,
      locale,
      metadata: { sourceUrl: `${origin}/feedback` },
    }
    const upstream = await fetchWindseedUpstream(c.env, '/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return c.json({ ok: upstream.ok }, upstream.ok ? 200 : 502)
  })

  return app
}
