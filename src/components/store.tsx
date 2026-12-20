import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { defaultScenario, parseScenario, type Scenario } from '../data/scenario'
import { getCachedDict, loadDict, type Dict } from '../lib/i18n'
import type { SiteLocale } from '../lib/i18n-prefix-seo'

export interface AccountState {
  loggedIn: boolean
  email: string | null
  active: boolean
  featuredActive: boolean
  windseedOrigin: string
  loaded: boolean
}

export interface DiscoveredRow {
  slug: string
  name: string
  website: string
  topic: string
  stars: number
  source_updated_at: string
}

export interface SponsorRow {
  id: string
  name: string
  website: string
  topic: string
  summary: string
  offer: string
}

export interface PresetRow {
  id: string
  name: string
  scenario: Scenario
  updatedAt: number
}

interface StoreValue {
  locale: SiteLocale
  dict: Dict
  scenario: Scenario
  setScenario: (patch: Partial<Scenario>) => void
  replaceScenario: (next: Scenario) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
  compareSlugs: string[]
  toggleCompare: (slug: string) => void
  clearCompare: () => void
  account: AccountState
  refreshAccount: () => Promise<void>
  discovered: DiscoveredRow[]
  sponsors: SponsorRow[]
  presets: PresetRow[]
  refreshPresets: () => Promise<void>
}

const Ctx = createContext<StoreValue | null>(null)

export function AppProvider({
  locale,
  initialDict,
  children,
}: {
  locale: SiteLocale
  initialDict: Dict
  children: ReactNode
}) {
  const [dict, setDict] = useState<Dict>(initialDict)
  const [scenario, setScenarioState] = useState<Scenario>(defaultScenario)
  const [searchQuery, setSearchQuery] = useState('')
  const [compareSlugs, setCompareSlugs] = useState<string[]>([])
  const [discovered, setDiscovered] = useState<DiscoveredRow[]>([])
  const [sponsors, setSponsors] = useState<SponsorRow[]>([])
  const [presets, setPresets] = useState<PresetRow[]>([])
  const [account, setAccount] = useState<AccountState>({
    loggedIn: false,
    email: null,
    active: false,
    featuredActive: false,
    windseedOrigin: 'https://windseed.app',
    loaded: false,
  })

  useEffect(() => {
    const cached = getCachedDict(locale)
    if (locale === 'en' || cached !== initialDict) {
      setDict(cached)
    }
    let alive = true
    loadDict(locale).then((loaded) => {
      if (alive) setDict(loaded)
    })
    return () => {
      alive = false
    }
  }, [locale, initialDict])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const p = new URLSearchParams(window.location.search)
    if (p.toString()) {
      setScenarioState(parseScenario(p))
    }
    try {
      const saved = JSON.parse(localStorage.getItem('pk.compare') || '[]')
      if (Array.isArray(saved)) setCompareSlugs(saved.filter((x): x is string => typeof x === 'string').slice(0, 4))
    } catch {
      // Ignore storage failures
    }
  }, [])

  const setScenario = useCallback((patch: Partial<Scenario>) => {
    setScenarioState((prev) => ({ ...prev, ...patch }))
  }, [])

  const replaceScenario = useCallback((next: Scenario) => {
    setScenarioState(next)
  }, [])

  const toggleCompare = useCallback((slug: string) => {
    setCompareSlugs((prev) => {
      const next = prev.includes(slug) ? prev.filter((x) => x !== slug) : prev.length < 4 ? [...prev, slug] : prev
      try {
        localStorage.setItem('pk.compare', JSON.stringify(next))
      } catch {
        // Ignore storage failures
      }
      return next
    })
  }, [])

  const clearCompare = useCallback(() => {
    setCompareSlugs([])
    try {
      localStorage.removeItem('pk.compare')
    } catch {
      // Ignore
    }
  }, [])

  const refreshAccount = useCallback(async () => {
    try {
      const [cfgRes, meRes] = await Promise.all([
        fetch('/api/account/config', { credentials: 'include' }),
        fetch('/api/account/me', { credentials: 'include' }),
      ])
      const cfg = cfgRes.ok ? ((await cfgRes.json()) as { windseedOrigin?: string }) : {}
      const me = meRes.ok
        ? ((await meRes.json()) as { loggedIn?: boolean; email?: string | null; active?: boolean; featuredActive?: boolean })
        : {}
      setAccount({
        loggedIn: Boolean(me.loggedIn),
        email: me.email ?? null,
        active: Boolean(me.active),
        featuredActive: Boolean(me.featuredActive),
        windseedOrigin: cfg.windseedOrigin || 'https://windseed.app',
        loaded: true,
      })
    } catch {
      setAccount((prev) => ({ ...prev, loaded: true }))
    }
  }, [])

  const refreshPresets = useCallback(async () => {
    try {
      const res = await fetch('/api/presets', { credentials: 'include' })
      if (!res.ok) {
        setPresets([])
        return
      }
      const data = (await res.json()) as { presets?: PresetRow[] }
      setPresets(data.presets ?? [])
    } catch {
      setPresets([])
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const hash = window.location.hash || ''
    const match = hash.match(/(?:^#|&)ws_session=([^&]+)/)
    const hashToken = match ? decodeURIComponent(match[1]) : null
    if (hashToken) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    const run = async () => {
      if (hashToken) {
        await fetch('/api/account/session', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: hashToken }),
        }).catch(() => {})
      }
      await refreshAccount()
    }
    run()
    fetch('/api/discovery/items')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setDiscovered(((d as { items?: DiscoveredRow[] }).items) ?? []))
      .catch(() => {})
    fetch('/api/sponsors')
      .then((r) => (r.ok ? r.json() : { sponsors: [] }))
      .then((d) => setSponsors(((d as { sponsors?: SponsorRow[] }).sponsors) ?? []))
      .catch(() => {})
  }, [refreshAccount])

  useEffect(() => {
    if (account.loggedIn && (account.active || account.featuredActive)) {
      refreshPresets()
    }
  }, [account.loggedIn, account.active, account.featuredActive, refreshPresets])

  const value = useMemo<StoreValue>(
    () => ({
      locale,
      dict,
      scenario,
      setScenario,
      replaceScenario,
      searchQuery,
      setSearchQuery,
      compareSlugs,
      toggleCompare,
      clearCompare,
      account,
      refreshAccount,
      discovered,
      sponsors,
      presets,
      refreshPresets,
    }),
    [locale, dict, scenario, setScenario, replaceScenario, searchQuery, compareSlugs, toggleCompare, clearCompare, account, refreshAccount, discovered, sponsors, presets, refreshPresets],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore must be used inside AppProvider')
  return ctx
}
