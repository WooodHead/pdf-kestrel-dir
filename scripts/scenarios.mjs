import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const origin = (process.env.SITE_ORIGIN || 'https://pdfkestrel.windseed.app').replace(/\/$/, '')

const execPath = '/root/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const locales = ['zh', 'zh-tw', 'es', 'de', 'fr', 'ja', 'ko', 'pt', 'it', 'nl', 'ru', 'pl', 'tr', 'vi', 'id']

async function httpChecks() {
  // Legacy ?lang=zh 301 redirect
  const redir = await fetch(`${origin}/?lang=zh`, { redirect: 'manual' })
  assert.equal(redir.status, 301, `Expected 301 for /?lang=zh, got ${redir.status}`)
  assert.ok((redir.headers.get('location') || '').endsWith('/zh'), 'Location must end with /zh')

  // All 16 locales SSR HTTP 200 with translated H1 distinct from EN for non-English
  const enHtml = await fetch(`${origin}/`).then((r) => r.text())
  const enH1 = (enHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '').replace(/<[^>]+>/g, '').trim()
  for (const loc of locales) {
    const r = await fetch(`${origin}/${loc}`)
    assert.equal(r.status, 200, `Locale /${loc} returned HTTP ${r.status}`)
    const html = await r.text()
    const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '').replace(/<[^>]+>/g, '').trim()
    assert.ok(h1 && h1 !== enH1, `Locale /${loc} H1 was not translated (got "${h1}")`)
  }

  // Sample workbook download
  const xlsx = await fetch(`${origin}/api/export/xlsx?sample=1`)
  assert.equal(xlsx.status, 200, `Sample xlsx returned ${xlsx.status}`)
  assert.match(xlsx.headers.get('content-type') || '', /spreadsheetml\.sheet/)

  // Empty POST logout returns 200 + expired cookie
  const out = await fetch(`${origin}/api/account/logout`, {
    method: 'POST',
    headers: { Origin: origin, Cookie: 'pk_session=sample' },
  })
  assert.equal(out.status, 200, `Empty POST logout returned ${out.status}`)
  assert.match(out.headers.get('set-cookie') || '', /Max-Age=0|Expires=/i)
}

async function browserChecks() {
  const browser = await chromium.launch({ executablePath: execPath, headless: true, args: ['--no-sandbox'] })
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', (e) => errs.push(e.message))

    // DocRaptor 5,000 -> 5,001 cliff
    await page.goto(`${origin}/?pdfs=5000&billing=monthly`, { waitUntil: 'networkidle' })
    await page.getByLabel('PDFs / month').waitFor({ state: 'visible' })
    await page.goto(`${origin}/engines/docraptor?pdfs=5000&billing=monthly`, { waitUntil: 'networkidle' })
    const txt5k = await page.locator('main').innerText()
    assert.ok(txt5k.includes('$149'), `Expected $149 at 5000/mo on DocRaptor, got snippet: ${txt5k.slice(0, 400)}`)

    await page.goto(`${origin}/engines/docraptor?pdfs=5001&billing=monthly`, { waitUntil: 'networkidle' })
    const txt5001 = await page.locator('main').innerText()
    assert.ok(txt5001.includes('$399'), `Expected $399 at 5001/mo on DocRaptor, got snippet: ${txt5001.slice(0, 400)}`)

    // QuestPDF $1M revenue cliff
    await page.goto(`${origin}/engines/questpdf?devs=3&rev1m=0`, { waitUntil: 'networkidle' })
    const qFree = await page.locator('main').innerText()
    assert.ok(qFree.includes('Community'), 'Expected QuestPDF Community under $1M')
    await page.goto(`${origin}/engines/questpdf?devs=3&rev1m=1&billing=monthly`, { waitUntil: 'networkidle' })
    const qPaid = await page.locator('main').innerText()
    assert.ok(qPaid.includes('2,997'), 'Expected QuestPDF $2,997 at 3 devs >= $1M')
    await ctx.close()

    // Mobile drawer Escape close
    const mctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const mpage = await mctx.newPage()
    mpage.on('pageerror', (e) => errs.push(e.message))
    await mpage.goto(`${origin}/`, { waitUntil: 'networkidle' })
    await mpage.getByRole('button', { name: 'Open navigation menu' }).click()
    await mpage.getByRole('dialog').waitFor({ state: 'visible' })
    await mpage.keyboard.press('Escape')
    await mpage.getByRole('dialog').waitFor({ state: 'hidden' })
    await mctx.close()

    assert.equal(errs.length, 0, `Browser page errors: ${errs.join('; ')}`)
  } finally {
    await browser.close()
  }
}

await httpChecks()
await browserChecks()
console.log('ALL SCENARIOS PASSED')
