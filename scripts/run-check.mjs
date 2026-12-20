import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const mode = process.argv[2] || 'verify'
const runner = fileURLToPath(
  new URL('../../directory-sites-docs/shared/site-verify-runner.mjs', import.meta.url),
)
const pw = fileURLToPath(new URL('../node_modules/playwright-core', import.meta.url))
const origin = process.env.SITE_ORIGIN || 'https://pdfkestrel.windseed.app'

const opts =
  mode === 'integration'
    ? [
        '--search-term',
        'DocRaptor',
        '--card-selector',
        'article.pk-row',
        '--compare-btn',
        'Compare',
        '--compare-bar',
        'Compare now',
        '--extra-route',
        '/engines/docraptor',
        '--notfound-link',
        'Directory',
        '--playwright-path',
        pw,
      ]
    : [
        '--product-id',
        'pdf-kestrel-dir',
        '--brand',
        'PDF Kestrel',
        '--routes',
        '/,/zh,/ja/category/html-to-pdf-apis,/de/compare/docraptor-vs-puppeteer,/es/cases/docraptor-5k-cliff,/bench,/compare,/cases,/pricing,/export,/submit,/guides,/guides/html-to-pdf-pricing-cliffs,/account,/discovered,/about,/privacy,/terms,/refund,/feedback',
      ]

const result = spawnSync(process.execPath, [runner, mode, '--origin', origin, ...opts, ...process.argv.slice(3)], {
  stdio: 'inherit',
})
process.exitCode = result.status ?? 1
