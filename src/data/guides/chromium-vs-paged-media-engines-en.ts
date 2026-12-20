import type { GuideDoc } from '../questions'

export const guide: GuideDoc = {
  id: 'chromium-vs-paged-media-engines',
  title: 'Should Your Team Choose Chromium (Gotenberg/Puppeteer) or Dedicated Paged-Media Engines (PrinceXML/WeasyPrint)?',
  subtitle: 'A technical and procurement comparison covering W3C CSS Paged Media support, multi-page tables, footnotes, RAM budgets, compliance tags, and 3-year licensing math.',
  updated: '2026-12-20',
  readMins: 9,
  sections: [
    {
      heading: 'Two rendering philosophies—and why teams pick the wrong one first',
      paragraphs: [
        'Most engineering teams default to headless Chromium (through Puppeteer, Playwright, or Gotenberg) simply because their developers already write React, Tailwind, Flexbox, and Grid every day. That shortcut works brilliantly for single-page invoices, receipts, marketing one-pagers, and dashboard exports where the PDF mirrors a screen view.',
        'Trouble starts the moment a product moves to long regulated documents: 20-page insurance policies, multi-currency financial statements, academic-style clinical reports, or localized legal contracts. Browsers were engineered to paint an infinite vertical viewport, not fixed physical sheets governed by W3C CSS Paged Media Level 3. Teams end up writing brittle JavaScript pagination scripts, fighting clipped table borders, or maintaining duplicate front-end templates just to stop headings from separating from paragraphs.',
        'Dedicated paged-media engines—commercial leaders like PrinceXML and PDFreactor, alongside open-source WeasyPrint (and compiled newcomers like Typst for code-first layouts)—invert the model. They start from physical page boxes, margin boxes, running headers, cross-references, and structured PDF tag trees. This guide compares both families across real layout capabilities, container resource demands, compliance posture, and 3-year total cost using public pricing checked on 2026-12-20.',
      ],
    },
    {
      heading: 'CSS Paged Media & print typography feature matrix',
      paragraphs: [
        'Headless Chromium supports basic @page size and margin declarations, break-before and break-after hints, and headerTemplate/footerTemplate strings passed outside the document DOM via DevTools options. Those external templates run in an isolated mini-document without access to your main stylesheet, fonts, or section titles—so dynamic per-chapter headers or "Continued on next page" notices require fragile multi-pass hacks.',
        'Dedicated engines implement far more of W3C CSS Paged Media Module Level 3 and CSS Generated Content for Paged Media (GCPM). Named pages allow switching from portrait narrative to landscape financial schedules mid-document without merging separate PDFs. Margin boxes like @top-left and @bottom-right pull live chapter strings via string-set and evaluate counter(page) alongside counter(pages) natively inside the same CSS file.',
        'Cross-references with target-counter() automatically resolve table-of-contents page numbers in a single render pass, eliminating headless browser double-pass loops. PrinceXML additionally implements CSS float: footnote and rich CMYK color rules, making it the standard commercial benchmark for print-grade PDFs and DocRaptor managed cloud rendering.',
      ],
      table: {
        headers: ['Capability', 'Chromium (Puppeteer / Playwright / Gotenberg)', 'WeasyPrint (BSD · Python)', 'PrinceXML (Commercial / DocRaptor)'],
        rows: [
          ['Primary CSS layout model', 'Full Flexbox, Grid, JS charts, modern web CSS', 'CSS 2.1 + Flexbox/Grid (subset); no JS engine', 'Rich print CSS, tables, Flexbox, optional JS'],
          ['@page margin boxes (@top-left, etc.)', 'Not natively in DOM; separate DevTools templates', 'Native W3C margin boxes in CSS', 'Full native margin boxes & named pages'],
          ['Dynamic running headers (string-set)', 'Requires manual JS splitting or multi-pass merge', 'Native string-set & element()', 'Native string-set, element(), running()'],
          ['Table of contents (target-counter)', 'Not supported natively; needs 2-pass JS script', 'Native target-counter() & target-text()', 'Native target-counter(), target-text(), leaders'],
          ['Repeating <thead> & safe row breaks', 'Supported, though tall cells & borders can glitch', 'Mature repeating headers & caption handling', 'Best-in-class border collapse & break rules'],
          ['True print footnotes (float: footnote)', 'Not supported; must simulate manually', 'Limited / partial footnote support', 'Mature native footnote layout & numbering'],
          ['Live client-side JS charts (ECharts/D3)', 'Native full V8 execution', 'No JS runtime; pre-render SVG server-side', 'Limited JS; SVG server-side recommended'],
          ['Named portrait + landscape pages', 'Requires separate PDF renders + merge step', 'Native @page landscape named rules', 'Native @page named rules & orientation'],
        ],
      },
    },
    {
      heading: 'Footprint, speed, security surface, and compliance posture',
      paragraphs: [
        'Rendering costs extend well past syntax convenience. Every Chromium worker launches a multi-process browser sandbox carrying a large RAM baseline, a broad CVE patch cadence, and subtle crash-recovery edge cases under concurrent load. Gotenberg relieves much of the raw orchestration by packaging Chromium and LibreOffice behind a clean MIT-licensed Docker HTTP API, yet it still runs a full browser engine inside each container.',
        'WeasyPrint runs as a Python library backed by Pango, HarfBuzz, and Cairo—no browser process, no V8 JavaScript sandbox, and substantially lower RAM overhead. In PDF Kestrel cost modeling, base compute starts at $14/mo per node for WeasyPrint versus $24/mo for Gotenberg and $28/mo for direct Puppeteer or Playwright containers, with lower monthly ops-hour multipliers (0.75× for WeasyPrint vs 1.0×–1.15× for Chromium stacks). Note that teams wanting maximum speed with code-native templates rather than HTML/CSS can also benchmark Typst (Apache-2.0, Rust), modeled at $10/mo base compute and 0.65× ops factor.',
        'Compliance flags require careful honesty. In PDF Kestrel catalog records, PrinceXML, DocRaptor, PDFreactor, WeasyPrint, and Typst publish support for both PDF/A archival profiles and PDF/UA accessibility tagging. Gotenberg supports PDF/A output (via LibreOffice/post-processing options) but is not listed with native PDF/UA tagging. Raw Puppeteer and Playwright carry neither native PDF/A nor PDF/UA certification out of the box. Regardless of vendor claims, your QA team must always validate real generated sample files with tools like veraPDF or PAC before shipping regulated documents.',
      ],
      table: {
        headers: ['Operational Dimension', 'Gotenberg (Chromium)', 'Puppeteer / Playwright', 'WeasyPrint (OSS)', 'PrinceXML (Licensed)'],
        rows: [
          ['Software license', 'MIT ($0)', 'Apache-2.0 ($0)', 'BSD ($0)', '$3,800/server one-time*'],
          ['Est. container compute / node', '$24/mo', '$28/mo', '$14/mo', '$25/mo'],
          ['Modeled ops-hour factor', '1.00×', '1.15× / 1.10×', '0.75×', '0.50×'],
          ['Browser / JS attack surface', 'High (full V8 + Blink)', 'High (full V8 + Blink)', 'Low (no JS engine)', 'Low–medium (controlled)'],
          ['PDF/A archival (catalog flag)', 'Yes (conversion path)', 'No native flag', 'Yes', 'Yes'],
          ['PDF/UA tagging (catalog flag)', 'No native flag', 'No native flag', 'Yes', 'Yes'],
          ['Multi-language shaping (CJK/RTL)', 'Strong via Chromium fonts', 'Strong via Chromium fonts', 'Strong via Pango/HarfBuzz', 'Strong commercial shaping'],
          ['Typical best-fit workload', 'Dashboards, invoices, web HTML', 'Custom JS apps & SPA capture', 'Statements, policies, catalogs', 'Print books, regulated finance'],
        ],
      },
    },
    {
      heading: '3-year cost comparison: self-hosted engines vs commercial licenses & cloud',
      paragraphs: [
        'Because Chromium is free to download, teams often assume open-source Puppeteer or Gotenberg automatically beats commercial paged-media licensing. When you include realistic two-node high-availability compute, annual maintenance renewals, and modest monthly engineering maintenance (modeled here at 3 hours/mo × $75/hr base ops rate, scaled by each engine opsFactor from rates.ts), the picture shifts dramatically.',
        'Look closely at the 36-month totals below. On a 2-node HA setup with 3 base ops hours/mo at $75/hr, Gotenberg totals $9,828 over three years ($48/mo compute + $225/mo ops). Raw Puppeteer reaches $11,331 ($56/mo compute + $258.75/mo ops). WeasyPrint drops to $7,083 ($28/mo compute + $168.75/mo ops) thanks to smaller RAM demand and simpler patching. Typst drops further to $5,985 ($20/mo compute + $146.25/mo ops).',
        'Meanwhile, a licensed PrinceXML single server ($3,800 Year 1 + 20%/yr renewal for Years 2–3 + $25/mo compute + $112.50/mo ops at 0.5× factor) lands at $10,270 over three years—virtually tied with 2-node Gotenberg and cheaper than 2-node Puppeteer! A 2-node HA PrinceXML cluster totals $16,490 over three years, while managed DocRaptor (which runs PrinceXML in the cloud with zero server ops) costs $4,827.60 at 5,000 docs/mo, $12,927.60 at 15,000 docs/mo, and $32,400.00 at 25,000–40,000 docs/mo on annual billing (10% discount). PDFreactor ($2,990/server + 20%/yr maintenance) models at $9,136 for 1 node and $14,222 for 2 nodes HA over three years.',
      ],
      table: {
        headers: ['Deployment Option (3-Yr Model)', 'License / Cloud Fee (3-Yr)', 'Compute (36 mo)', 'Est. Ops Labor (36 mo)*', 'Total 3-Year Cost'],
        rows: [
          ['Typst OSS (2 nodes HA)', '$0', '$720.00', '$5,265.00 (0.65×)', '$5,985.00'],
          ['WeasyPrint OSS (2 nodes HA)', '$0', '$1,008.00', '$6,075.00 (0.75×)', '$7,083.00'],
          ['Gotenberg OSS (2 nodes HA)', '$0', '$1,728.00', '$8,100.00 (1.00×)', '$9,828.00'],
          ['Puppeteer OSS (2 nodes HA)', '$0', '$2,016.00', '$9,315.00 (1.15×)', '$11,331.00'],
          ['Playwright OSS (2 nodes HA)', '$0', '$2,016.00', '$8,910.00 (1.10×)', '$10,926.00'],
          ['PrinceXML (1 server license)', '$5,320.00 ($3,800 + 2×$760)', '$900.00', '$4,050.00 (0.50×)', '$10,270.00'],
          ['PDFreactor (2 nodes HA)', '$8,372.00 ($5,980 + 2×$1,196)', '$1,800.00', '$4,050.00 (0.50×)', '$14,222.00'],
          ['PrinceXML (2 nodes HA)', '$10,640.00 ($7,600 + 2×$1,520)', '$1,800.00', '$4,050.00 (0.50×)', '$16,490.00'],
          ['DocRaptor Cloud (15k/mo, -10% ann.)', '$12,927.60 ($359.10/mo)', '$0', '$0', '$12,927.60'],
          ['DocRaptor Cloud (25k–40k/mo, -10%)', '$32,400.00 ($900.00/mo)', '$0', '$0', '$32,400.00'],
        ],
      },
    },
    {
      heading: 'Break-even timing: DocRaptor cloud vs self-hosted PrinceXML',
      paragraphs: [
        'For teams sold on PrinceXML CSS quality, the decisive question is rarely "PrinceXML vs Chromium"—it is "managed DocRaptor API vs self-hosted PrinceXML server license." Because PrinceXML charges per server rather than per document, break-even depends entirely on your monthly document bracket and how many redundant nodes you run.',
        'At 5,000 docs/mo (DocRaptor Max, $134.10/mo annual), DocRaptor costs less than even the ongoing compute-plus-ops budget of a single self-hosted PrinceXML server ($137.50/mo), so DocRaptor wins indefinitely. At 15,000 docs/mo (DocRaptor Bronze, $359.10/mo annual / $399/mo list), a single PrinceXML server pays back its $3,800 Year-1 license in roughly 18 months (annual billing) or 15 months (monthly list). At 25,000–40,000 docs/mo (DocRaptor Silver, $900/mo annual / $1,000/mo list), even a 2-node HA PrinceXML cluster ($7,600 Year-1 license, $162.50/mo running) breaks even in 11 months on annual billing or 10 months on monthly list.',
      ],
      table: {
        headers: ['Monthly Volume (Annual DocRaptor)', 'DocRaptor Cloud / mo', 'PrinceXML Config', 'Running Cost / mo (Compute+Ops)', 'Est. License Break-Even'],
        rows: [
          ['5,000 docs/mo (Max -10%)', '$134.10', '1 server ($3,800 Y1)', '$137.50', 'Never (Cloud cheaper)'],
          ['15,000 docs/mo (Bronze -10%)', '$359.10', '1 server ($3,800 Y1)', '$137.50', '18 months (15 mo vs list)'],
          ['15,000 docs/mo (Bronze -10%)', '$359.10', '2 nodes HA ($7,600 Y1)', '$162.50', '39 months (too slow)'],
          ['25,000–40,000 docs/mo (Silver -10%)', '$900.00', '1 server ($3,800 Y1)', '$137.50', '5 months'],
          ['25,000–40,000 docs/mo (Silver -10%)', '$900.00', '2 nodes HA ($7,600 Y1)', '$162.50', '11 months (10 mo vs list)'],
          ['50,000 docs/mo (Silver+ov -10%)', '$1,125.00', '2 nodes HA ($7,600 Y1)', '$162.50', '8 months'],
        ],
      },
    },
    {
      heading: 'Worked decision case: 15,000 multi-page financial statements per month',
      paragraphs: [
        'Suppose a wealth-reporting SaaS generates 15,000 account statements every month averaging 12 pages each, with strict brand typography, repeating multi-column table headers, footnotes explaining fee calculations, an auto-generated table of contents on page 2, and a contractual client requirement for PDF/UA tagged output plus PDF/A archiving. Note that while CSS templates contain clean tables and inline SVG sparklines, zero live JavaScript animations are needed.',
        'Let us test every major candidate against both technical requirements and 3-year total spend before scheduling a proof-of-concept sprint.',
      ],
      caseBox: {
        title: 'Worked Case: 15,000 Statements/mo · 12 Pages · TOC, Footnotes & PDF/UA',
        points: [
          'Gotenberg / Puppeteer (eliminated on requirements): Even though 2-node Gotenberg costs $9,828 over 3 years, it lacks native @page margin boxes, target-counter() TOCs, float: footnote, and native PDF/UA tagging. Engineering would burn weeks rebuilding layout workarounds and still fail client accessibility checks.',
          'WeasyPrint (strong OSS finalist · $7,083 / 3 yr on 2-node HA): Handles @page margin boxes, running headers, target-counter() TOCs, repeating <thead>, PDF/A, and PDF/UA tagging at the lowest 3-year run cost. Main check: test complex footnote density and CJK/right-to-left table edge cases in POC; confirm all SVG charts render server-side.',
          'DocRaptor Cloud (lowest-risk managed finalist · $12,927.60 / 3 yr annual): Gives full PrinceXML footnote and table fidelity plus PDF/A and PDF/UA with zero ops maintenance. At $359.10/mo annual, it saves $3,562 over a 2-node HA PrinceXML cluster over 3 years while cutting deployment time to an afternoon.',
          'Self-hosted PrinceXML (2-node HA · $16,490 / 3 yr; 1-node · $10,270 / 3 yr): Single server beats DocRaptor slightly on 3-year math ($10,270 vs $12,927.60), though HA removes single-node risk at higher cost. Becomes the clear winner if volume grows past 25,000 statements/mo (DocRaptor Silver at $32,400/3 yr) or if data residency bans external APIs.',
          'Recommended POC plan: Run one identical 12-page stress-test statement (including 50+ ledger rows, footnotes, and inline SVGs) through WeasyPrint and DocRaptor trial keys. Validate both PDFs with veraPDF and PAC; pick WeasyPrint if layout and tags pass cleanly, or DocRaptor if PrinceXML footnote/CSS fidelity saves engineering weeks.',
        ],
      },
    },
    {
      heading: 'A practical five-step POC test before committing',
      paragraphs: [
        'Never select a PDF engine from a vendor landing page or a 1-page "Hello World" invoice. Feed each shortlisted engine the single nastiest document your product will ever emit: a 12-to-30-page payload featuring a table row near the page bottom, a multi-paragraph legal footnote, an embedded brand font with missing bold/italic fallback tests, a wide landscape appendix, and non-ASCII customer names (accented European characters, CJK, or Arabic scripts).',
        'Measure four concrete outputs: (1) total p95 render duration under 5× normal concurrency, (2) peak container RAM before OOM kills trigger, (3) visual clipping or blank orphan pages on manual spot-checks, and (4) automated PDF/A or PDF/UA error counts inside veraPDF or PAC if compliance applies. Also verify PrinceXML optional annual site licensing ($2,000/yr noted for qualifying setups—confirm exact eligibility on a written quote) versus per-server perpetual keys before purchasing.',
        'Disclaimer: Pricing, renewal rates (20%/yr modeled for PrinceXML and PDFreactor Years 2–3), compute baselines, and ops-hour multipliers reflect PDF Kestrel public estimates checked on 2026-12-20. Final licensing scope, SaaS redistribution terms, and compliance assertions must be verified directly with each vendor.',
      ],
    },
  ],
  faqs: [
    {
      q: 'Can I reuse React and Tailwind components directly in WeasyPrint or PrinceXML?',
      a: 'You can render static HTML server-side from React (for example, renderToStaticMarkup) and compile Tailwind CSS first, then pass pure HTML + CSS into WeasyPrint or PrinceXML. Note that WeasyPrint does not execute client-side JavaScript and supports a subset of the newest CSS Grid features, so test charts as pre-rendered SVGs and verify print stylesheets explicitly.',
    },
    {
      q: 'Why do developers still pick Gotenberg if Chromium lacks CSS Paged Media features?',
      a: 'For 1-to-4-page web-style outputs—receipts, dashboards, SaaS invoices, certificates, and dynamic JS-rendered charts—pixel parity with the browser UI matters far more than print footnotes or target-counter() tables of contents. Gotenberg wraps Chromium and LibreOffice in one MIT Docker container with clean HTTP endpoints and predictable scaling.',
    },
    {
      q: 'Does WeasyPrint really match PrinceXML quality?',
      a: 'For business statements, catalogs, running headers, repeating table headers, and basic table-of-contents links, WeasyPrint delivers surprisingly close results at zero license cost. PrinceXML still holds a clear edge in intricate multi-page footnotes, advanced CSS edge cases, complex table border collapsing, CMYK commercial print workflows, and dedicated commercial support SLAs.',
    },
    {
      q: 'How does Typst compare to HTML/CSS engines like WeasyPrint and Chromium?',
      a: 'Typst is an Apache-2.0 compiled Rust typesetter with its own concise markup syntax rather than HTML/CSS. It compiles multi-page documents much faster with minimal RAM ($10/mo modeled base compute) and produces clean typographic output plus PDF/A and PDF/UA support, but migrating existing HTML/CSS web templates requires a full rewrite into Typst templates.',
    },
    {
      q: 'Is PDF/UA output from any engine automatically legally compliant?',
      a: 'No. Engine support only provides the mechanism to emit PDF tag trees, embedded fonts, and language metadata. Your templates must still define proper heading hierarchy, alt text for images, table header scopes, and logical reading order—and your QA team must validate real sample files using veraPDF or PAC before publishing regulated documents.',
    },
    {
      q: 'When does PrinceXML beat DocRaptor on cost?',
      a: 'Using PDF Kestrel baseline estimates (20%/yr renewal, $25/server compute, 0.5× of 3 hrs/mo @ $75/hr ops), a single PrinceXML server breaks even against DocRaptor Bronze ($359.10/mo annual) at ~18 months. A 2-node HA PrinceXML cluster breaks even against DocRaptor Silver ($900/mo annual at 25k–40k docs/mo) in ~11 months. Below 5,000 docs/mo, DocRaptor is cheaper indefinitely.',
    },
    {
      q: 'Why do Puppeteer and Playwright carry a slightly higher ops factor than Gotenberg?',
      a: 'With raw Puppeteer or Playwright, your team owns browser lifecycle management, zombie process cleanup, Chromium sandbox flags, memory-leak restarts, font installation, and HTTP worker queuing. Gotenberg packages those operational chores inside an actively maintained Docker image, shaving ongoing maintenance hours.',
    },
  ],
  sources: [
    { label: 'W3C CSS Paged Media Module Level 3', url: 'https://www.w3.org/TR/css-page-3/' },
    { label: 'PrinceXML Official Licensing & Purchase', url: 'https://www.princexml.com/purchase/' },
    { label: 'DocRaptor Plans & Pricing (PrinceXML API)', url: 'https://docraptor.com/plans' },
    { label: 'PDFreactor Official Site', url: 'https://www.pdfreactor.com' },
    { label: 'WeasyPrint Official Documentation', url: 'https://weasyprint.org' },
    { label: 'Gotenberg Official Site', url: 'https://gotenberg.dev' },
    { label: 'Typst Pricing & Open Source', url: 'https://typst.app/pricing/' },
    { label: 'Puppeteer Official Documentation', url: 'https://pptr.dev' },
    { label: 'Playwright GitHub Repository', url: 'https://github.com/microsoft/playwright' },
  ],
}
