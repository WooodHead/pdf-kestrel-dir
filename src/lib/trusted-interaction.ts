// 只在当前文档内保存真人交互状态，避免自动化或爬虫提前触发统计脚本。
const productionHost = 'pdfkestrel.windseed.app'
const gestures = ['pointerdown', 'touchstart', 'keydown', 'wheel'] as const
const activated = new WeakSet<Document>()

export function acceptsGesture(event: Pick<Event, 'type' | 'isTrusted'>, visibility: string) {
  return event.isTrusted === true && visibility === 'visible' && gestures.some((type) => type === event.type)
}

function eligible(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof navigator === 'undefined' ||
    import.meta.env?.DEV
  )
    return false
  try {
    const { hostname, search } = window.location
    if (
      hostname !== productionHost ||
      navigator.webdriver ||
      !navigator.userAgent ||
      /bot\b|spider|crawl|headless|lighthouse|pagespeed|playwright|puppeteer|selenium|phantomjs|bingpreview|facebookexternalhit|chatgpt-user|python-requests|curl\/|wget\//i.test(
        navigator.userAgent,
      )
    )
      return false
    const w = window as unknown as Record<string, unknown>
    if (
      w.__playwright ||
      w.__puppeteer ||
      w._phantom ||
      w.callPhantom ||
      (window.outerWidth === 0 && window.outerHeight === 0) ||
      navigator.hardwareConcurrency === 384 ||
      (window.innerWidth === 1920 && window.innerHeight === 870)
    )
      return false
    const params = new URLSearchParams(search)
    if (params.get('ignore_monitor') === '1' || params.get('ignore_telemetry') === '1') return false
    for (const key of ['ws_ignore_visitor_monitor', 'windseed_ignore_telemetry']) {
      if (
        (document.cookie || '').split(';').some((entry) => entry.trim() === key + '=1') ||
        window.localStorage?.getItem(key) === '1'
      )
        return false
    }
    return true
  } catch {
    return false
  }
}

export function hasTrustedInteraction(): boolean {
  return eligible() && activated.has(document)
}

export function afterTrustedInteraction(start: () => void | (() => void)): () => void {
  if (!eligible()) return () => {}
  let dispose: void | (() => void)
  let stopped = false
  const detach = () => {
    for (const type of gestures) window.removeEventListener(type, accept, true)
    document.removeEventListener('visibilitychange', resume)
  }
  const run = () => {
    if (stopped || document.visibilityState !== 'visible' || !eligible()) return
    detach()
    activated.add(document)
    dispose = start()
  }
  function accept(event: Event) {
    if (acceptsGesture(event, document.visibilityState)) run()
  }
  function resume() {
    if (activated.has(document)) run()
  }
  if (activated.has(document)) {
    if (document.visibilityState === 'visible') run()
    else document.addEventListener('visibilitychange', resume)
  } else {
    for (const type of gestures) window.addEventListener(type, accept, { capture: true, passive: true })
  }
  return () => {
    stopped = true
    detach()
    dispose?.()
  }
}
