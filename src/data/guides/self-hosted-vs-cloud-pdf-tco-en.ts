import type { GuideDoc } from '../questions'

export const guide: GuideDoc = {
  id: 'self-hosted-vs-cloud-pdf-tco',
  title: 'When Does Self-Hosting Gotenberg, WeasyPrint, or Typst Actually Beat Cloud PDF APIs on 3-Year Total Cost?',
  subtitle: 'A realistic break-even model incorporating container compute, dual-node high availability, font and CVE maintenance, migration labor, and monthly ops-hour rates.',
  updated: '2026-12-20',
  readMins: 10,
  sections: [
    {
      heading: 'The "free VPS" illusion behind self-hosted PDF pitches',
      paragraphs: [
        'Every few months, a team paying $99 or $249 a month for a cloud PDF API sees a post claiming you can replace it with a $10 or $24 container running Gotenberg, WeasyPrint, or Typst. On raw server rent alone, that math is undeniably true. Zero software license fee plus a modest Linux instance beats almost every managed SaaS subscription on paper.',
        'Yet finance leaders routinely watch "zero-cost" self-hosted projects turn more expensive than the cloud API they replaced. The missing line items are always the same: a second node for high availability and zero-downtime deploys, recurring font updates and Chromium CVE rebuilds, queue retry glue and monitoring alerts, and—largest of all—the one-time engineering hours spent migrating and regression-testing templates.',
        'This guide models 3-year total cost of ownership (TCO) honestly using the exact parameters published in PDF Kestrel (checked 2026-12-20). We separate compute-only cost from fully loaded cost (including ops labor and HA redundancy), so both bootstrap founders and mid-market engineering teams can identify their real break-even point.',
      ],
    },
    {
      heading: 'Three cost components of open-source PDF engines',
      paragraphs: [
        'PDF Kestrel models five core self-hosted open-source engines from their real architecture overhead: Gotenberg (MIT, Docker HTTP wrapper for Chromium + LibreOffice), WeasyPrint (BSD, Python CSS Paged Media library), Typst (Apache-2.0, compiled Rust typesetter), Puppeteer (Node.js Chromium automation), and Playwright (Apache-2.0 browser automation). Note that jsreport is also tracked separately—it is free self-hosted up to 5 templates, after which commercial licensing applies.',
        'Each engine carries two modeled infrastructure assumptions in our pricing table: (1) monthly cloud compute per node, reflecting realistic RAM headroom ($24/node for Gotenberg, $28/node for raw Puppeteer/Playwright, $14/node for WeasyPrint, and $10/node for Typst), and (2) an ops-hour multiplier applied to your baseline monthly maintenance hours (1.00× for Gotenberg, 1.15× for Puppeteer, 1.10× for Playwright, 0.75× for WeasyPrint, and 0.65× for Typst).',
        'Why multiply ops hours by engine? Chromium containers pull larger base images, ship frequent browser security patches, need careful sandbox flags, and accumulate zombie renderer tabs if timeouts misbehave. WeasyPrint eliminates the V8 browser attack surface entirely, trimming patching and crash recovery, though teams still maintain Pango/font libraries. Typst compiles to a fast single Rust binary with tiny memory use, requiring the least ongoing container care once templates are written.',
      ],
      table: {
        headers: ['Self-Hosted OSS Engine', 'License & Stack', 'Compute / Node', 'Ops Multiplier', '1-Node, 0h Ops (3-Yr)', '2-Node HA, 3h@$75 (3-Yr)'],
        rows: [
          ['Typst', 'Apache-2.0 · Rust', '$10.00/mo', '0.65×', '$360.00 ($10/mo)', '$5,985.00 ($166.25/mo)'],
          ['WeasyPrint', 'BSD · Python / Pango', '$14.00/mo', '0.75×', '$504.00 ($14/mo)', '$7,083.00 ($196.75/mo)'],
          ['Gotenberg', 'MIT · Docker (Chromium+LO)', '$24.00/mo', '1.00×', '$864.00 ($24/mo)', '$9,828.00 ($273.00/mo)'],
          ['Playwright', 'Apache-2.0 · Browser SDK', '$28.00/mo', '1.10×', '$1,008.00 ($28/mo)', '$10,926.00 ($303.50/mo)'],
          ['Puppeteer', 'MIT · Node Chromium SDK', '$28.00/mo', '1.15×', '$1,008.00 ($28/mo)', '$11,331.00 ($314.75/mo)'],
        ],
      },
    },
    {
      heading: 'How ops-hour assumptions completely flip the ranking',
      paragraphs: [
        'For a solo founder or lean startup whose opportunity cost of maintenance is low—or where DevOps already runs Kubernetes clusters with automated Dependabot container rebuilds—marginal ops time can sit near 0 to 1 hour per month. For a regulated SaaS company billing senior SRE time at $100/hr and running strict security patching SLAs, 4 to 8 hours per month across staging, font audits, and incident drills is completely normal.',
        'The sensitivity table below demonstrates how dramatic that lever is across a 2-node high-availability cluster over 36 months. Notice that moving Gotenberg from 0 ops hours/mo to 6 hours/mo at $100/hr lifts its 3-year cost from $1,728 to $23,328—more than a 13× jump on the exact same two servers! Compute never dominates self-hosted PDF TCO; human engineering hours do.',
      ],
      table: {
        headers: ['Cluster Configuration (36 Months)', 'Gotenberg (1.00×)', 'WeasyPrint (0.75×)', 'Typst (0.65×)', 'Puppeteer (1.15×)'],
        rows: [
          ['2 nodes HA · 0 hrs/mo (compute only)', '$1,728.00 ($48/mo)', '$1,008.00 ($28/mo)', '$720.00 ($20/mo)', '$2,016.00 ($56/mo)'],
          ['2 nodes HA · 2 hrs/mo @ $75/hr', '$7,128.00 ($198/mo)', '$5,058.00 ($140.50/mo)', '$4,230.00 ($117.50/mo)', '$8,226.00 ($228.50/mo)'],
          ['2 nodes HA · 3 hrs/mo @ $75/hr', '$9,828.00 ($273/mo)', '$7,083.00 ($196.75/mo)', '$5,985.00 ($166.25/mo)', '$11,331.00 ($314.75/mo)'],
          ['2 nodes HA · 4 hrs/mo @ $75/hr', '$12,528.00 ($348/mo)', '$9,108.00 ($253/mo)', '$7,740.00 ($215/mo)', '$14,436.00 ($401/mo)'],
          ['2 nodes HA · 6 hrs/mo @ $100/hr', '$23,328.00 ($648/mo)', '$17,208.00 ($478/mo)', '$14,760.00 ($410/mo)', '$26,856.00 ($746/mo)'],
          ['4 nodes HA · 8 hrs/mo @ $100/hr', '$32,256.00 ($896/mo)', '$23,616.00 ($656/mo)', '$20,160.00 ($560/mo)', '$37,152.00 ($1,032/mo)'],
        ],
      },
    },
    {
      heading: 'Head-to-head 3-year TCO: self-hosted vs cloud PDF APIs by volume',
      paragraphs: [
        'Now line those realistic self-hosted costs up against annual-billed cloud PDF APIs (4-page business document benchmark, excluding one-time migration labor for this initial baseline). At 1,000 to 5,000 documents per month, managed Chromium APIs (Doppio $518–$1,555 / 3 yr, PDFShift $778–$1,264 / 3 yr, PDFBolt $581–$2,417 / 3 yr) easily undercut any properly staffed 2-node HA self-hosted setup ($5,985–$9,828 / 3 yr). Even DocRaptor (PrinceXML cloud) costs only $4,827.60 over three years at 5,000 docs/mo—cheaper than self-hosting Gotenberg with realistic ops hours!',
        'The crossover zone depends entirely on which cloud API you are replacing. Against premium PrinceXML/managed-compliance APIs like DocRaptor ($40,500 / 3 yr at 50k/mo; $81,000 at 100k/mo; $202,500 at 250k/mo), self-hosting wins decisively past 15,000–25,000 documents per month. Against low-cost commodity Chromium APIs like PDFBolt ($7,619.40 / 3 yr at 100k/mo, assuming files stay under 5 MB) or Doppio ($10,659.60 / 3 yr at 100k/mo), a 2-node self-hosted Gotenberg cluster ($9,828 / 3 yr) barely breaks even at 100,000 docs/mo—and only clearly dominates once volume pushes past 150,000 to 250,000 documents per month!',
        'At 250,000 documents per month (annual billing), every cloud API climbs steeply: PDFBolt hits $21,389.40, CraftMyPDF reaches $26,862.12, Doppio hits $30,099.60, PDFShift reaches $39,657.60, APITemplate.io hits $56,851.20, PDFMonkey reaches $59,745.60, and DocRaptor exceeds $202,500. Meanwhile, even a robust 4-node HA self-hosted Typst or WeasyPrint cluster stays at $15,480–$18,216 (4-node, 6h@$100/hr) or far less if your platform team runs efficient containers.',
      ],
      table: {
        headers: ['Engine / API (Annual Billing, 4p)', '5,000/mo · 3-Yr', '15,000/mo · 3-Yr', '50,000/mo · 3-Yr', '100,000/mo · 3-Yr', '250,000/mo · 3-Yr'],
        rows: [
          ['Typst HA (2–4 nodes, est. ops)*', '$5,985.00', '$5,985.00', '$5,985.00', '$8,100.00 (3n)', '$15,480.00 (4n)'],
          ['WeasyPrint HA (2–4 nodes, est. ops)*', '$7,083.00', '$7,083.00', '$7,083.00', '$9,612.00 (3n)', '$18,216.00 (4n)'],
          ['Gotenberg HA (2–4 nodes, est. ops)*', '$9,828.00', '$9,828.00', '$9,828.00', '$13,392.00 (3n)', '$25,056.00 (4n)'],
          ['PDFBolt Cloud (-15%, <5 MB)', '$2,417.40', '$2,417.40', '$7,619.40', '$7,619.40', '$21,389.40'],
          ['Doppio Cloud (-10%)', '$1,555.20', '$4,179.60', '$4,179.60', '$10,659.60', '$30,099.60'],
          ['PDFShift Cloud (-10%)', '$1,263.60', '$3,207.60', '$7,257.60', '$15,357.60', '$39,657.60'],
          ['CraftMyPDF Cloud (-17%)', '$2,958.12', '$8,934.12', '$14,910.12', '$14,910.12', '$26,862.12'],
          ['APITemplate.io Cloud (-20%)', '$2,476.80', '$5,011.20', '$10,771.20', '$22,291.20', '$56,851.20'],
          ['PDFMonkey Cloud** (-10%, EUR)', '$2,099.52', '$10,497.60', '$10,497.60', '$20,865.60', '$59,745.60'],
          ['DocRaptor Cloud (-10%, Prince)', '$4,827.60', '$12,927.60', '$40,500.00', '$81,000.00', '$202,500.00'],
        ],
      },
    },
    {
      heading: 'Worked migration case: including one-time rewrite costs at 50,000 docs/mo',
      paragraphs: [
        'One-time migration effort is the single factor buyers most often omit when pitching a move off a cloud API. Moving HTML directly from a Chromium cloud API into Gotenberg requires light wrapper work (API client swap, queue worker, S3 upload, monitoring, and font parity checks—modeled conservatively at 60 engineering hours × $75/hr = $4,500). Porting layouts to WeasyPrint takes more CSS regression testing (80 hours = $6,000), and rewriting templates into Typst markup takes more still (100 hours = $7,500).',
        'Let us test a real-world company generating 50,000 4-page invoices and statements per month (currently choosing between DocRaptor, CraftMyPDF, APITemplate.io, PDFBolt, and Doppio) with a 2-node HA cluster and 3 base ops hours/mo at $75/hr.',
      ],
      caseBox: {
        title: 'Worked Case: 50,000 Docs/mo (Annual Cloud vs Self-Hosted Including Migration)',
        points: [
          'Gotenberg HA + $4,500 migration: Ongoing run rate = $273.00/mo ($48 compute + $225 ops). Year 1 = $7,776; Year 3 = $14,328 total.',
          'WeasyPrint HA + $6,000 template port: Ongoing run rate = $196.75/mo ($28 compute + $168.75 ops). Year 1 = $8,361; Year 3 = $13,083 total.',
          'Typst HA + $7,500 template rewrite: Ongoing run rate = $166.25/mo ($20 compute + $146.25 ops). Year 1 = $9,495; Year 3 = $13,485 total.',
          'Versus DocRaptor ($1,125/mo annual, $40,500 / 3 yr): Gotenberg saves $26,172 over 3 years and recovers its $4,500 migration cost in just 6 months! (If PDF/UA is mandatory, remember Gotenberg lacks native PDF/UA—use WeasyPrint instead, which saves $27,417 over 3 years.)',
          'Versus CraftMyPDF ($414.17/mo annual, $14,910.12 / 3 yr): Gotenberg barely edges ahead by $582 over 3 years, recovering its $4,500 migration in 32 months. Only migrate if volume is growing rapidly past 50k or you need full VPC privacy.',
          'Versus PDFBolt ($211.65/mo annual, $7,619.40 / 3 yr) or Doppio ($116.10/mo annual, $4,179.60 / 3 yr): Self-hosting with paid ops hours loses decisively over 3 years. Even with 0h/mo ops ($48/mo compute only), Gotenberg plus a $4,500 migration takes 28 months just to break even against PDFBolt.',
        ],
      },
    },
    {
      heading: 'Non-financial triggers that justify self-hosting earlier',
      paragraphs: [
        'TCO spreadsheets do not capture every engineering constraint. Three legitimate non-cost reasons routinely justify self-hosting Gotenberg, WeasyPrint, or Typst even below 50,000 documents per month. First is strict data residency or zero-third-party PII policies common in European banking, healthcare-adjacent administrative billing (not clinical diagnosis), and government procurement, where keeping documents inside your own private VPC eliminates a lengthy vendor security review.',
        'Second is predictable batch throughput and custom font assets. High-burst exports—such as generating 30,000 monthly payroll slips in 15 minutes—frequently hit cloud rate limits or per-file 5 MB credit multipliers. A local queue feeding horizontal WeasyPrint or Typst workers finishes fast without calling an external vendor to unlock concurrency. Third is proprietary licensed fonts whose desktop or server redistribution rules forbid uploading TTF/OTF binaries to multi-tenant cloud APIs.',
        'Conversely, stay on a managed cloud API when your team has fewer than two backend engineers, when your volume swings wildly between seasonal lows and spikes, or when PDF output is not a core product differentiator. Keep an eye on hybrid architectures too: generate 90% of simple receipts in WeasyPrint or Typst inside your cluster, while keeping a low-tier managed API backup only for legacy edge templates until retired.',
      ],
    },
    {
      heading: 'Deployment checklist and pricing methodology notes',
      paragraphs: [
        'If your math points to self-hosting, budget these four guardrails into sprint one: run containers unprivileged with read-only filesystems and disabled external URL SSRF access (never let untrusted HTML fetch internal cloud metadata endpoints!); pin exact font packages inside the Docker image so CJK glyphs and bold weights never change across rebuilds; recycle Chromium worker processes periodically to bound memory growth; and enforce hard per-request render timeouts with dead-letter retry queues.',
        'Model note: Baseline tables assume $24/$28/$14/$10 per-node compute for Gotenberg, Puppeteer/Playwright, WeasyPrint, and Typst with ops multipliers of 1.00×/1.15×/1.10×/0.75×/0.65× matching PDF Kestrel source parameters. The 100k/mo 3-node row uses 4 base hrs/mo @ $75/hr; the 250k/mo 4-node row uses 6 base hrs/mo @ $100/hr. *One-time migration costs are shown separately in the worked case study. **PDFMonkey EUR tiers are converted at 1.08 USD/EUR estimate.',
        'Disclaimer: All cloud prices reflect public vendor pages checked on 2026-12-20. Real infrastructure bills vary by cloud region, egress bandwidth, Kubernetes overhead, and engineering salaries; always verify enterprise cloud discounts via written vendor quote before deciding to migrate.',
      ],
    },
  ],
  faqs: [
    {
      q: 'What if we set engineering ops hours to $0 because our platform team already exists?',
      a: 'With 0 marginal ops hours, compute-only 2-node HA costs drop to $20/mo for Typst, $28/mo for WeasyPrint, and $48/mo for Gotenberg—beating nearly every paid API above 5,000 docs/mo. However, treat $0 ops as an optimistic floor: someone still responds when Chromium CVE alerts fire, a font update breaks wrapping, or an OOM kill stalls an invoice batch.',
    },
    {
      q: 'Why does Typst cost so much less to host than Gotenberg?',
      a: 'Typst compiles to a fast native Rust binary with minimal RAM overhead ($10/mo modeled compute per node, 0.65× ops factor) and no headless browser sandbox or JavaScript runtime. The trade-off is upfront migration labor: existing HTML/CSS templates must be rewritten in Typst markup rather than dropped in as-is.',
    },
    {
      q: 'At what monthly volume does self-hosting Gotenberg beat low-cost cloud APIs like PDFBolt or Doppio?',
      a: 'Including 2-node HA and modest ops labor ($273/mo at 3h@$75/hr), Gotenberg costs $9,828 over 3 years. Against Doppio ($10,659.60/3 yr at 100k/mo) and PDFBolt ($7,619.40/3 yr at 100k/mo for files under 5 MB), Gotenberg only breaks even clearly above 100,000 to 150,000 docs/mo—unless files exceed 5 MB or data residency forbids external APIs.',
    },
    {
      q: 'Does running a single self-hosted node suffice for production?',
      a: 'For internal back-office exports where a 30-minute outage during deployments is acceptable, yes—single-node Gotenberg drops to $24/mo compute plus ops. For customer-facing invoices, checkout receipts, or regulated reports, budget at least 2 nodes across failure domains so container updates and memory crashes never take downloads offline.',
    },
    {
      q: 'What is the biggest security risk of self-hosting HTML-to-PDF containers?',
      a: 'Server-side request forgery (SSRF) and arbitrary local file reads. If user-supplied HTML contains iframes, images, or CSS pointing to internal network addresses or cloud metadata endpoints, a misconfigured Chromium container can render secrets straight into the output PDF. Always block egress to private IP ranges and strip untrusted script execution.',
    },
    {
      q: 'Should we self-host WeasyPrint or Gotenberg if we need PDF/UA accessibility?',
      a: 'Choose WeasyPrint (or Typst if rewriting templates). In PDF Kestrel catalog records, WeasyPrint and Typst publish support for both PDF/A and PDF/UA tagging, whereas Gotenberg supports PDF/A conversion paths but is not listed with native PDF/UA tagging. Always verify actual sample outputs in veraPDF or PAC before launch.',
    },
    {
      q: 'Can we run jsreport self-hosted for free at any scale?',
      a: 'No. According to jsreport published licensing, self-hosting is free only up to 5 templates; exceeding that cap triggers commercial server licensing. Check exact template limits on jsreport.net/buy before standardizing your reporting stack around it.',
    },
  ],
  sources: [
    { label: 'Gotenberg Official Site & Documentation', url: 'https://gotenberg.dev' },
    { label: 'Gotenberg GitHub Repository (MIT)', url: 'https://github.com/gotenberg/gotenberg' },
    { label: 'WeasyPrint Official Site', url: 'https://weasyprint.org' },
    { label: 'Typst Pricing & Open Source', url: 'https://typst.app/pricing/' },
    { label: 'PDFBolt Pricing', url: 'https://pdfbolt.com/pricing' },
    { label: 'Doppio Pricing', url: 'https://doppio.sh/pricing' },
    { label: 'DocRaptor Plans & Pricing', url: 'https://docraptor.com/plans' },
    { label: 'CraftMyPDF Pricing', url: 'https://craftmypdf.com/pricing/' },
    { label: 'jsreport Licensing & Buy Page', url: 'https://jsreport.net/buy' },
  ],
}
