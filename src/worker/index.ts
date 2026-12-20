import handler from '@tanstack/react-start/server-entry'
import { categories, engines, origin, verified } from '../data/model'
import { budgetCases, pairs } from '../data/collections'
import { guideMetas } from '../data/questions'
import {
  buildLegacyLangRedirectResponse,
  buildMultilingualRobotsTxt,
  buildMultilingualSitemapXml,
  finalizeMultilingualPageHeaders,
  SUPPORTED_LOCALES,
} from '../lib/i18n-prefix-seo'
import { proxyPostHogRequest } from '../lib/shared-kit/worker-platform-proxy'
import { apiApp } from './api'
import { runDiscovery } from './discovery'
import type { Env } from './commercial'

const api = apiApp()

function sitemapPaths(): string[] {
  const staticPaths = [
    '/',
    '/bench',
    '/compare',
    '/cases',
    '/guides',
    '/pricing',
    '/export',
    '/submit',
    '/discovered',
    '/account',
    '/feedback',
    '/about',
    '/privacy',
    '/terms',
    '/refund',
  ]
  const catPaths = categories.map((c) => `/category/${c}`)
  const enginePaths = engines.map((e) => `/engines/${e.slug}`)
  const pairPaths = pairs.map((p) => `/compare/${p.slug}`)
  const casePaths = budgetCases.map((b) => `/cases/${b.slug}`)
  const guidePaths = guideMetas.map((g) => `/guides/${g.slug}`)
  return [...staticPaths, ...catPaths, ...enginePaths, ...pairPaths, ...casePaths, ...guidePaths]
}

const BILINGUAL_ONLY = new Set(['/about', '/privacy', '/terms', '/refund'])

function buildSitemap(baseOrigin: string): string {
  const entries = sitemapPaths().map((p) => {
    const isBilingualOnly = BILINGUAL_ONLY.has(p) || p.startsWith('/guides/')
    return isBilingualOnly
      ? { path: p, locales: ['en', 'zh'] as const, lastmod: verified }
      : { path: p, locales: SUPPORTED_LOCALES, lastmod: verified }
  })
  return buildMultilingualSitemapXml(baseOrigin, entries, verified)
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/ph/')) {
      return proxyPostHogRequest(request)
    }

    if (url.pathname.startsWith('/api/')) {
      return api.fetch(request, env, ctx)
    }

    if (url.pathname === '/sitemap.xml') {
      const xml = buildSitemap(env.SITE_STAGE === 'prod' ? origin : url.origin)
      return new Response(xml, {
        status: 200,
        headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
      })
    }

    if (url.pathname === '/robots.txt') {
      const isProd = env.SITE_STAGE === 'prod'
      return buildMultilingualRobotsTxt(isProd ? origin : url.origin, isProd)
    }

    if (url.pathname === '/llms.txt') {
      const body = [
        '# PDF Kestrel',
        '',
        '> Independent procurement directory comparing 142 verified PDF generation APIs, commercial PDF SDKs, and self-hosted open-source rendering engines.',
        '',
        '## Key Pages',
        `- Directory & TCO Bench: ${origin}/`,
        `- Side-by-Side Comparisons (32 pairs): ${origin}/compare`,
        `- Volume & Licensing Budget Cases (32 scenarios): ${origin}/cases`,
        `- Deep Guides (EN & ZH): ${origin}/guides`,
        `- Pricing ($0 free / $19 Pro Workbook / $49 Vendor Priority Review): ${origin}/pricing`,
        `- Auto-Indexed Open Source Repos: ${origin}/discovered`,
        `- Sitemap: ${origin}/sitemap.xml`,
        '',
        '## Data Note',
        'Calculated USD estimates derive from public vendor pricing pages checked on 2026-12-20. Non-USD tiers use a 1.08 USD/EUR estimate. Vendor written quotes govern. PDF/A and PDF/UA compliance must be verified on real output files by the buyer QA team.',
        '',
      ].join('\n')
      return new Response(body, {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
      })
    }

    const legacyRedir = buildLegacyLangRedirectResponse(request)
    if (legacyRedir) return legacyRedir

    if (
      url.pathname.startsWith('/assets/') ||
      url.pathname.startsWith('/media/') ||
      /\.(png|jpg|jpeg|webp|svg|ico|woff2|txt|css|js)$/i.test(url.pathname)
    ) {
      return env.ASSETS.fetch(request)
    }

    const resp = await handler.fetch(request)
    if (resp.status === 404 && (resp.headers.get('content-type') || '').includes('text/html')) {
      const headers = new Headers(resp.headers)
      headers.set('X-Robots-Tag', 'noindex, nofollow')
      headers.set('Cache-Control', 'no-store')
      headers.delete('content-length')
      const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 · PDF Kestrel</title></head><body style="background:#f6f6f9;color:#16151d;font:16px/1.5 system-ui,sans-serif;margin:14vh auto;max-width:520px;padding:0 20px"><main><p style="color:#8b1e3f;font-weight:700;margin:0 0 8px">404</p><h1 style="margin:0 0 12px;font-size:28px">Page not found</h1><p style="color:#434152;margin:0 0 20px">That directory route or engine slug does not exist.</p><a href="/" style="color:#8b1e3f;font-weight:600;text-decoration:underline">Directory →</a></main></body></html>`
      return new Response(request.method === 'HEAD' ? null : html, { status: 404, headers })
    }
    return finalizeMultilingualPageHeaders(resp, request, {
      isProdHost: env.SITE_STAGE === 'prod',
    })
  },
  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runDiscovery(env.DB).catch(() => console.warn('Scheduled discovery failed')))
  },
}
