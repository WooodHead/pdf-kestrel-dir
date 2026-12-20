export interface DiscoveredEngine {
  slug: string
  name: string
  website: string
  topic: string
  stars: number
  source_updated_at: string
  discovered_at: number
  status: 'auto_indexed' | 'hidden' | 'reviewed'
}

export function isUnsafeText(value: string): boolean {
  return /<script|javascript:|data:|vbscript:|on\w+\s*=/i.test(value)
}

function slugifyRepo(fullName: string): string {
  return fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72)
}

function detectTopic(desc: string, name: string): string {
  const s = `${name} ${desc}`.toLowerCase()
  if (/typst|latex|tex/.test(s)) return 'code-typesetting-engines'
  if (/pdf\/a|pdf\/ua|accessib|verapdf/.test(s)) return 'accessible-archival-pdf'
  if (/form|acroform|sign/.test(s)) return 'pdf-form-filling-apis'
  if (/invoice|receipt|factur|zugferd/.test(s)) return 'invoice-statement-engines'
  if (/report|bi |jasper/.test(s)) return 'report-bi-print-engines'
  if (/docx|office|libreoffice|merge/.test(s)) return 'docx-office-merge'
  if (/html|chromium|puppeteer|playwright|gotenberg|weasy/.test(s)) return 'oss-browser-containers'
  return 'code-typesetting-engines'
}

export async function recentDiscovered(db: D1Database, limit = 24): Promise<DiscoveredEngine[]> {
  const safeLimit = Math.min(60, Math.max(1, limit))
  const res = await db
    .prepare(
      `SELECT slug, name, website, topic, stars, source_updated_at, discovered_at, status
       FROM discovered_pdf_engines
       WHERE status = 'auto_indexed'
       ORDER BY discovered_at DESC, stars DESC
       LIMIT ?`,
    )
    .bind(safeLimit)
    .all<DiscoveredEngine>()
  return res.results ?? []
}

export async function runDiscovery(db: D1Database): Promise<number> {
  const day = new Date().toISOString().slice(0, 10)
  const existing = await db
    .prepare(`SELECT day, finished_at, attempts FROM discovery_runs WHERE day = ?`)
    .bind(day)
    .first<{ day: string; finished_at: number | null; attempts: number }>()
  if (existing?.finished_at || (existing?.attempts ?? 0) >= 3) {
    return 0
  }
  await db
    .prepare(
      `INSERT INTO discovery_runs (day, started_at, attempts) VALUES (?, unixepoch(), 1)
       ON CONFLICT(day) DO UPDATE SET attempts = attempts + 1`,
    )
    .bind(day)
    .run()

  const q = encodeURIComponent('(pdf generation OR html-to-pdf OR typst OR weasyprint OR gotenberg) stars:>120 archived:false')
  const res = await fetch(`https://api.github.com/search/repositories?q=${q}&sort=updated&per_page=25`, {
    headers: {
      'User-Agent': 'PDFKestrelDiscovery/1.0 (+https://pdfkestrel.windseed.app)',
      Accept: 'application/vnd.github+json',
    },
  })
  if (!res.ok) return 0
  const json = (await res.json()) as {
    items?: { full_name?: string; html_url?: string; description?: string; stargazers_count?: number; pushed_at?: string }[]
  }
  const items = json.items ?? []
  let inserted = 0
  for (const item of items) {
    const fullName = (item.full_name || '').trim()
    const htmlUrl = (item.html_url || '').trim()
    if (!fullName || !htmlUrl.startsWith('https://github.com/') || isUnsafeText(fullName)) continue
    const slug = slugifyRepo(fullName)
    const stars = Math.max(0, Math.round(item.stargazers_count ?? 0))
    const topic = detectTopic(item.description || '', fullName)
    const updatedAt = (item.pushed_at || day).slice(0, 10)
    await db
      .prepare(
        `INSERT INTO discovered_pdf_engines (slug, name, website, topic, stars, source_updated_at, status)
         VALUES (?, ?, ?, ?, ?, ?, 'auto_indexed')
         ON CONFLICT(website) DO UPDATE SET stars = excluded.stars, source_updated_at = excluded.source_updated_at`,
      )
      .bind(slug, fullName, htmlUrl, topic, stars, updatedAt)
      .run()
    inserted += 1
  }
  await db
    .prepare(`UPDATE discovery_runs SET finished_at = unixepoch(), result_count = ? WHERE day = ?`)
    .bind(inserted, day)
    .run()
  return inserted
}

export async function discoverOnVisit(db: D1Database): Promise<void> {
  const day = new Date().toISOString().slice(0, 10)
  const row = await db
    .prepare(`SELECT finished_at, attempts FROM discovery_runs WHERE day = ?`)
    .bind(day)
    .first<{ finished_at: number | null; attempts: number }>()
  if (row?.finished_at || (row?.attempts ?? 0) >= 3) return
  await runDiscovery(db)
}
