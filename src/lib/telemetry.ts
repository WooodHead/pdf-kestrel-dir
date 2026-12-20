import { hasTrustedInteraction } from './trusted-interaction'
import {
  attachPageBehaviorListeners,
  emitPageBehaviorEvent,
  isProdHumanBrowser,
} from './shared-kit/bot-and-behavior'

export const PROD_HOST = 'pdfkestrel.windseed.app'
export const SITE_ID = 'pdf-kestrel-dir'
export const SITE_NAME = 'PDF Kestrel'

const viteEnv = (import.meta as { env?: Record<string, string | undefined> }).env
const GA_ID = (viteEnv?.VITE_GA_MEASUREMENT_ID || '').trim()
const CLARITY_ID = (viteEnv?.VITE_CLARITY_PROJECT_ID || '').trim()
const POSTHOG_KEY = (viteEnv?.VITE_POSTHOG_KEY || '').trim()
const POSTHOG_HOST = (viteEnv?.VITE_POSTHOG_HOST || '/ph').trim()

let thirdPartyLoaded = false

/** 仅在生产真人浏览器完成首次真实交互后加载 GA4、Clarity 与同源代理 PostHog */
export function initThirdPartyTelemetryOnce(): void {
  if (!hasTrustedInteraction()) return
  if (thirdPartyLoaded || !isProdHumanBrowser(PROD_HOST)) return
  thirdPartyLoaded = true

  try {
    if (GA_ID && !document.querySelector(`script[src*="gtag/js?id=${GA_ID}"]`)) {
      const s = document.createElement('script')
      s.async = true
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`
      document.head.appendChild(s)

      const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
      w.dataLayer = w.dataLayer || []
      w.gtag = function gtag(...args: unknown[]) {
        w.dataLayer?.push(args)
      }
      w.gtag('js', new Date())
      w.gtag('config', GA_ID, { anonymize_ip: true })
    }

    if (CLARITY_ID && !document.querySelector(`script[src*="clarity.ms/tag/${CLARITY_ID}"]`)) {
      const w = window as unknown as Record<string, unknown>
      if (!w.clarity) {
        const fn = function (...args: unknown[]) {
          ;((fn as unknown as { q: unknown[][] }).q =
            (fn as unknown as { q?: unknown[][] }).q || []).push(args)
        }
        w.clarity = fn
      }
      const s = document.createElement('script')
      s.async = true
      s.src = `https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`
      document.head.appendChild(s)
    }

    if (POSTHOG_KEY && POSTHOG_HOST) {
      const s = document.createElement('script')
      s.async = true
      s.src = `${POSTHOG_HOST.replace(/\/$/, '')}/static/array.js`
      s.onload = () => {
        const ph = (
          window as unknown as {
            posthog?: { init?: (k: string, cfg: Record<string, unknown>) => void }
          }
        ).posthog
        ph?.init?.(POSTHOG_KEY, {
          api_host: POSTHOG_HOST,
          capture_pageview: true,
          capture_pageleave: true,
          persistence: 'memory',
        })
      }
      document.head.appendChild(s)
    }
  } catch {
    // 统计初始化失败不影响页面主功能
  }
}

export function trackPageUse(route: string): () => void {
  if (!isProdHumanBrowser(PROD_HOST)) return () => {}
  return attachPageBehaviorListeners({
    siteId: SITE_ID,
    siteName: SITE_NAME,
    prodHost: PROD_HOST,
    route,
  })
}

function visitorId(): string | undefined {
  try {
    const key = 'pk.visit'
    const id = localStorage.getItem(key) || crypto.randomUUID()
    localStorage.setItem(key, id)
    return id
  } catch {
    return undefined
  }
}

export function trackEvent(eventName: string, targetSlug = '', entryPoint = '/'): void {
  if (typeof window === 'undefined' || !isProdHumanBrowser(PROD_HOST)) return
  const safePath = (entryPoint || window.location.pathname || '/').replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 160) || '/'
  const safeSlug = targetSlug.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 96)
  try {
    emitPageBehaviorEvent(
      {
        siteId: SITE_ID,
        siteName: SITE_NAME,
        prodHost: PROD_HOST,
        route: safePath,
      },
      eventName,
      { targetSlug: safeSlug },
    )
  } catch {
    // Ignore client telemetry failures
  }
  fetch('/api/metrics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      eventName,
      targetSlug: safeSlug,
      entryPoint: safePath,
      visitorId: visitorId(),
    }),
  }).catch(() => {})
}
