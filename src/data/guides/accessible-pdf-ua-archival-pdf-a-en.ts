import type { GuideDoc } from '../questions'

export const guide: GuideDoc = {
  id: 'accessible-pdf-ua-archival-pdf-a',
  title: 'What Do PDF/UA Accessibility and PDF/A Archival Requirements Actually Change in Your Document Pipeline?',
  subtitle: 'A practical engineering and procurement breakdown of ISO 19005 (PDF/A-1/2/3/4), ISO 14289 (PDF/UA-1/2), engine tagging trade-offs, veraPDF automated checks, manual QA duties, and real 3-year compliance costs.',
  updated: '2026-12-20',
  readMins: 9,
  sections: [
    {
      heading: 'Two separate standards that teams routinely mix up',
      paragraphs: [
        'Procurement questionnaires often lump "PDF/A" and "PDF/UA" into a single checkbox, as if flipping one export flag satisfies both. In practice, they solve opposite problems. PDF/A (ISO 19005) guarantees long-term visual fidelity—ensuring an archived contract or tax statement still renders identically twenty years later without external fonts, device-specific colors, or active scripts.',
        'PDF/UA (ISO 14289) guarantees universal accessibility—ensuring blind, low-vision, or keyboard-only readers using assistive technologies can read headings, navigate data tables, hear alternative text for charts, and follow the intended reading order without visual guesswork. A scanned contract wrapped inside a compliant PDF/A-1b container looks flawless forever, yet remains completely invisible to a screen reader until tagged properly.',
        'Conversely, a visually sharp invoice exported from headless Chromium may look spotless on screen while failing every single PDF/A and PDF/UA rule because fonts lack clean subsetting or Unicode mappings, color spaces omit ICC output intents, transparency violates PDF/A-1, or CSS grid positioning scrambles the tag reading order.',
        'Teams building regulated SaaS exports—public-sector notices, university transcripts, healthcare billing, EU e-invoices, insurance policies, or pension statements—usually have to satisfy both standards simultaneously (most commonly PDF/A-2a combined with PDF/UA-1). Legal applicability depends on your industry and jurisdiction, so confirm exact target profiles with your legal or accessibility officer before selecting an engine.',
      ],
      table: {
        headers: ['Standard (ISO)', 'Year & Base PDF', 'Conformance Levels', 'Key Technical Rules & Allowances', 'Primary Real-World Use Case'],
        rows: [
          ['PDF/A-1 (ISO 19005-1)', '2005 · PDF 1.4', '1b (visual), 1a (visual + tagged)', 'Embedded fonts, device-independent color; NO transparency, NO layers, NO attachments', 'Legacy scanned paper archives'],
          ['PDF/A-2 (ISO 19005-2)', '2011 · PDF 1.7', '2b, 2u (Unicode), 2a (tagged)', 'Adds transparency, JPEG 2000, layers (OCG), nested PDF/A attachments', 'Modern born-digital contracts & reports'],
          ['PDF/A-3 (ISO 19005-3)', '2012 · PDF 1.7', '3b, 3u, 3a', 'Same core as PDF/A-2 plus arbitrary embedded files (XML, CSV, XLSX)', 'Hybrid e-invoicing (ZUGFeRD / Factur-X)'],
          ['PDF/A-4 (ISO 19005-4)', '2020 · PDF 2.0', '4 base, 4e (engineering), 4f (files)', 'Drops a/b/u suffixes; updates to PDF 2.0 rules, Unicode expectations, optional tags', 'Next-gen archives & CAD/3D packs'],
          ['PDF/UA-1 (ISO 14289-1)', '2012 (rev 2014) · PDF 1.7', 'Single level (UA-1)', 'Mandatory logical tag tree, reading order, alt text, lang, table TH headers, XMP flag', 'Government, insurance, public SaaS docs'],
          ['PDF/UA-2 (ISO 14289-2)', '2024 · PDF 2.0', 'Single level (UA-2)', 'Aligned with Well-Tagged PDF (WTPDF), PDF 2.0 namespaces, stricter MathML semantics', 'Emerging next-gen assistive tooling'],
        ],
      },
    },
    {
      heading: 'What actually breaks inside a normal HTML-to-PDF pipeline',
      paragraphs: [
        'Switching on a compliance target changes far more than a CLI flag. It forces every layer of your template authoring, font management, styling, asset packaging, and CI release workflow to adopt stricter discipline.',
        'First, fonts and Unicode mapping become release blockers. System-installed fonts that render fine on your laptop often vanish or fail licensing checks inside minimal Linux Docker containers. Every typeface (including regular, bold, italic, CJK fallbacks, and icon fonts) must be bundled locally, embedded cleanly into the PDF, and mapped reliably to Unicode so copy-paste, search, and screen readers read exact characters instead of mojibake.',
        'Second, layout hacks break logical reading order. Developers accustomed to CSS positioning, fake tables built from nested flexbox divs, decorative SVGs without hidden roles, or icons injected via CSS pseudo-elements accidentally push screen readers into nonsense sequences. Real compliance demands semantic HTML elements (h1 through h6 without skipped levels, genuine thead/tbody/th scope attributes, ul/ol lists, proper lang tags on mixed-language spans, and figure alt text).',
        'Third, PDF/A rules clamp down on visual shortcuts. Choosing PDF/A-1 immediately forbids CSS opacity, box shadows with alpha transparency, and translucent gradients—often breaking brand logos unless flattened into opaque images. Moving to PDF/A-2 resolves transparency, yet still requires embedded ICC color output intents (such as sRGB ICC profiles), strict XMP metadata declarations matching document info dictionaries, and a hard ban on JavaScript, external hyperlinks without compliant annotation flags, or encrypted output streams.',
        'Fourth, document metadata stops being optional. Both PDF/UA and many enterprise PDF/A profiles inspect the document title, primary language code, and viewer preference flag (`DisplayDocTitle`) so assistive software announces a real human title like "2026 Annual Policy Statement" instead of "statement-v3-final.pdf".',
        'Fifth, hybrid archival workflows add an attachment layer that traditional templates never handled. Under PDF/A-3 (commonly paired with European e-invoicing specs such as ZUGFeRD or Factur-X), your generator must embed a schema-validated XML invoice inside the PDF, declare the exact AFRelationship entry in the PDF catalog, and keep visual totals synchronized with the machine-readable XML payload. Looking further ahead, PDF/A-4 (ISO 19005-4, based on PDF 2.0) and PDF/UA-2 (ISO 14289-2, published in 2024 and aligned with Well-Tagged PDF) modernize namespaces and MathML support—yet most enterprise intake portals and tax receivers still expect PDF/A-2a, PDF/A-3, or PDF/UA-1 today. Build your pipeline so conformance profiles live in explicit configuration rather than hard-coded templates, allowing you to upgrade targets once receiving systems accept PDF 2.0.',
      ],
    },
    {
      heading: 'Engine-by-engine reality: tagging, PDF/A, and PDF/UA maturity',
      paragraphs: [
        'Not every PDF engine can produce valid tag trees. Many teams lose weeks trying to force raw headless Chromium (Puppeteer or Playwright) into passing PDF/UA checks, only to discover missing structure tags, dropped PDF/A output intents, broken table header associations, or inconsistent metadata across Chromium minor releases.',
        'The table below summarizes how common cloud APIs, commercial SDKs, open-source engines, and validators compare based on our catalog verification (checked 2026-12-20) and published technical documentation. Notice the critical distinction between generating a file and validating it: veraPDF is a validation tool, not a generator, and belongs in every compliant CI pipeline regardless of which rendering engine you buy.',
      ],
      table: {
        headers: ['Engine / Tool', 'Category & Entry Cost', 'Catalog PDF/A / PDF/UA', 'Tagging & Profile Mechanism', 'Practical Pipeline Caveats'],
        rows: [
          ['DocRaptor', 'Cloud API · from $15/mo', 'PDF/A: Yes · PDF/UA: Yes', 'PrinceXML engine via `prince_options: { profile: "PDF/UA-1" }`', 'Managed fonts & dual profiles; zero server ops, volume-tiered cost'],
          ['PrinceXML', 'Self-hosted · $3,800/server', 'PDF/A: Yes · PDF/UA: Yes', '`--pdf-profile=PDF/UA-1` or `PDF/A-2a+PDF/UA-1`, CSS `prince-pdf-tag-type`', 'Production leader for HTML tag trees; manage Docker fonts & renewals'],
          ['WeasyPrint', 'OSS Python · $0 license', 'PDF/A: Yes · PDF/UA: Yes', '`--pdf-variant=pdf/ua-1` and PDF/A variants', 'Lightweight RAM; complex multi-page tables/nested lists need strict veraPDF tests'],
          ['Typst', 'OSS Rust · $0 license', 'PDF/A: Yes · PDF/UA: Yes', 'Native markup semantics + `--pdf-standard=ua-1` build diagnostics', 'Very fast & flags missing alt text; requires authoring in Typst markup, not HTML'],
          ['makesPDF', 'Cloud API (EU) · freemium', 'PDF/A: Yes · PDF/UA: Yes', 'Purpose-built template/Markdown export targeting dual PDF/A-2a + PDF/UA-1', 'Narrower scope focused on compliant generation; check volume pricing tiers'],
          ['IronPDF / Aspose / PDFreactor', 'Commercial SDK/Server · $749–$2,990+', 'PDF/A: Yes · PDF/UA: Yes', 'Dedicated export flags & programmatic tag APIs', 'Check license terms (per-dev vs per-server vs OEM SaaS) before standardizing'],
          ['iText Core', 'Dual AGPL / Quote SDK', 'PDF/A: Yes · PDF/UA: Yes', 'Programmatic PdfUA/PdfA APIs + commercial add-ons', 'AGPL requires source disclosure unless you sign a commercial quote'],
          ['QuestPDF / Gotenberg', 'Code / Browser Container', 'PDF/A: Yes · PDF/UA: No', 'PDF/A export paths available (e.g. LibreOffice inside Gotenberg)', 'Do not rely on these when certified PDF/UA-1 output is contractually required'],
          ['Playwright / Puppeteer', 'Raw Headless Chromium', 'PDF/A: No · PDF/UA: No', 'Visual print-to-PDF without enforced PDF/A/UA conformance pipelines', 'High risk of failing automated & manual audits; lacks ICC/XMP controls'],
          ['veraPDF', 'OSS Validator · $0 license', 'Validates PDF/A + PDF/UA', 'CLI/Java library checking ISO 19005-1/2/3/4 & Matterhorn/UA rules', 'Validator only—integrate into CI as a release gate on real sample outputs'],
        ],
      },
    },
    {
      heading: 'What veraPDF catches—and what automation still misses',
      paragraphs: [
        'One dangerous misconception in accessibility projects is declaring victory the instant veraPDF prints "compliant: true". Automated validators are indispensable because they catch structural, metadata, font, color-space, and syntax violations deterministically across thousands of test runs inside CI. They cannot understand human meaning.',
        'For example, veraPDF checks whether an image tag carries an `/Alt` string attribute, but it cannot tell whether `alt="chart.png"` or `alt="image"` actually explains a 40% increase in quarterly claims payouts. Similarly, a machine verifies that a tag tree exists and follows formal nesting rules, yet cannot detect whether CSS visually placed the "Total Due" box in the top right while its DOM order reads it after a fine-print footnote.',
        'That split creates a mandatory two-layer QA model: automated veraPDF checks on every template pull request and nightly regression batch, paired with human assistive-technology review (using tools like PAC plus real keyboard and screen-reader walkthroughs such as NVDA or VoiceOver) whenever a template layout or CSS rule changes.',
      ],
      table: {
        headers: ['Requirement Area', 'Automated Check (veraPDF / CI)', 'What Automation Cannot Verify', 'Required Team QA Action'],
        rows: [
          ['Fonts & ToUnicode CMaps', 'Verifies embedding, subset validity & Unicode mapping tables', 'Glyph legibility or missing visual fallback characters', 'Inspect rendered CJK/accent/symbol edge cases'],
          ['Color Space & ICC Profile', 'Confirms device-independent color + valid ICC OutputIntent', 'Sufficient foreground/background contrast ratios for low vision', 'Run WCAG contrast checks in CSS design tokens'],
          ['Transparency & Scripts', 'Blocks alpha in PDF/A-1, JS actions & prohibited objects', 'Whether flattened raster logos look blurry when printed', 'Use PDF/A-2+ or export crisp 300 DPI brand assets'],
          ['XMP & Document Metadata', 'Checks XMP schema, PDF/A/UA IDs, title & lang presence', 'Whether document title is clear or reflects actual language', 'Bind dynamic human title & ISO locale code per doc'],
          ['Logical Tag Tree & Order', 'Checks legal parent/child nesting & tagged content markers', 'Whether reading order matches human visual & logical flow', 'Walk through full page order with NVDA / VoiceOver'],
          ['Tables & Headers', 'Checks structural `Table`/`TR`/`TH`/`TD` syntax rules', 'Whether complex colspan/rowspan cells bind the right header', 'Test multi-page tables in PAC + screen reader'],
          ['Alternative Text & Artifacts', 'Checks presence of `/Alt` on Figures & artifact tagging', 'Whether alt text conveys chart meaning vs useless filenames', 'Require meaningful alt strings or explicit decorative mark'],
        ],
      },
    },
    {
      heading: 'Engineering effort across four pipeline architecture paths',
      paragraphs: [
        'Changing a document pipeline to satisfy PDF/A and PDF/UA rarely fails on day one during a clean invoice proof of concept. It fails in month two when marketing drops a shaded banner into a quote template, a customer submits an emoji inside a company name, or a 14-page table splits across page breaks and loses its header scope.',
        'The table below compares realistic remediation effort across four common architectural choices so engineering leaders can budget refactoring hours honestly before committing to a procurement deadline.',
      ],
      table: {
        headers: ['Pipeline Architecture Choice', 'Initial Template Refactor', 'CI & Validation Setup', 'Ongoing Audit Risk', 'Best-Fit Scenario'],
        rows: [
          ['Keep compliant HTML engine (PrinceXML / DocRaptor)', '3–7 eng days (semantic HTML, alt, CSS cleanup)', '1–2 days (veraPDF CLI in CI)', 'Low (predictable tag tree)', 'Customer-facing invoices, policies, statements'],
          ['Adopt markup compiler (Typst) or dedicated API (makesPDF)', '5–12 eng days (port templates to new markup)', '1–2 days (native checks + veraPDF)', 'Low–Moderate (new syntax learning)', 'Greenfield reports, academic/technical packs'],
          ['Stay on Python OSS (WeasyPrint) with hardening', '7–15 eng days (work around table/list tag bugs)', '2–3 days (veraPDF + strict regression)', 'Moderate (test every upgrade)', 'Small Python teams optimizing license spend'],
          ['Keep Chromium + manual post-hoc PDF remediation', 'Minimal code change, massive ops backlog', 'Manual vendor handoff per batch', 'High (breaks on dynamic output)', 'Tiny one-off PDFs only; never scalable SaaS'],
        ],
      },
    },
    {
      heading: 'Worked 3-year case study: migrating 12,000 statements/month off Puppeteer',
      paragraphs: [
        'Consider an EU-facing insurance and benefits administrator currently generating 12,000 policy statements per month (averaging 6 pages each, or 72,000 pages/month) with raw Puppeteer on two containers. Following a procurement audit, enterprise clients require dual PDF/A-2a + PDF/UA-1 output within one quarter.',
        'The comparison below values internal engineering and QA time at $90/hr and uses verified vendor list pricing checked on 2026-12-20. Illustrative manual remediation is budgeted at $4.00/page (a conservative mid-range industry estimate; complex tables frequently run higher).',
      ],
      caseBox: {
        title: 'Case Study: 12,000 statements/mo (6 pages avg = 72,000 pages/mo) over 36 months',
        points: [
          'Option A — Keep Puppeteer + manually remediate only 2% custom/flagged batches (240 docs = 1,440 pages/mo at $4.00/page est.): $5,760/mo = $207,360 over 3 years—and the other 98% still risks audit failures! Full manual remediation of 72,000 pages/mo would reach $288,000/month, which is operationally unviable.',
          'Option B — DocRaptor Bronze (cloud PrinceXML, up to 15,000 docs/mo): $399/mo × 36 = $14,364 monthly ($12,927.60 w/ 10% annual toggle). Add 40 hrs template refactor ($3,600), 16 hrs veraPDF CI setup ($1,440), and 4 hrs/mo human sample QA ($12,960). Total 3-year program = $32,364 (monthly) or $30,928 (annual).',
          'Option C — Self-hosted PrinceXML (2 HA servers): $7,600 Y1 license + $3,040 Y2–Y3 renewals ($10,640) + $50/mo compute ($1,800) + 1 hr/mo ops ($3,240) + $3,600 refactor + $1,440 CI + $12,960 human QA. Total 3-year program = $33,680.',
          'Option D — Self-hosted WeasyPrint (2 containers, $14/mo each): $0 license + $1,008 compute + 3 hrs/mo ops & upgrade regression ($9,720) + higher initial tag-edge-case refactor (80 hrs = $7,200) + $1,440 CI + $12,960 human QA. Total 3-year program = $32,328—showing that real engineering and QA effort dominates total compliance cost.',
        ],
      },
    },
    {
      heading: 'A practical pre-launch QA sign-off checklist',
      paragraphs: [
        'Run this structured gate before shipping any PDF/A or PDF/UA document stream into production. Treat every dynamic template branch (empty states, 1-page vs. 20-page overflow, discount rows, missing logos, non-Latin characters) as its own test fixture.',
        'First, lock fonts inside your build image with pinned checksums and verify zero fallback substitution warnings in engine logs. Second, confirm XMP metadata injects dynamic title, creator, document language, and exact ISO conformance identifier. Third, wire veraPDF CLI into CI so builds fail immediately on any non-zero rule violation against your exact target profile (such as `ua1` or `2a`).',
        'Fourth, execute manual verification on at least one shortest, one longest, and one multi-language sample per release using PAC and a real screen reader—checking tab order, table header announcements, logical reading sequence, and alt text clarity. Archive the veraPDF JSON/XML validation report alongside the release artifact so procurement auditors receive concrete proof rather than verbal assurances.',
        'Disclaimer: Standards summaries and pricing figures reflect public documentation checked on 2026-12-20; written vendor quotes govern commercial cost. PDF Kestrel does not certify legal, regulatory, or accessibility compliance. Always validate real generated production files with automated tools like veraPDF and qualified human accessibility QA, and confirm legal obligations (e.g., jurisdiction-specific mandates) with counsel.',
      ],
    },
  ],
  faqs: [
    {
      q: 'If my document passes PDF/A-2a, does it automatically pass PDF/UA-1 too?',
      a: 'Not automatically. PDF/A-2a adds structural tags and Unicode requirements on top of archival rules, which overlaps closely with accessibility, but PDF/UA-1 enforces additional assistive-technology rules (such as specific tagging semantics, table header clarity, artifacts, alt text rules, and the PDF/UA XMP identifier). Generate and validate explicitly against both profiles when required.',
    },
    {
      q: 'When should we choose PDF/A-3 or PDF/A-4 instead of PDF/A-2?',
      a: 'Choose PDF/A-3 when your workflow must embed non-PDF payloads such as XML e-invoices (ZUGFeRD/Factur-X), CSV schedules, or spreadsheets inside the archived PDF. Consider PDF/A-4 only after confirming your receiving archive or tax portal accepts PDF 2.0-based files, as some legacy enterprise intake portals still mandate PDF/A-1 or PDF/A-2.',
    },
    {
      q: 'Why can’t raw Puppeteer or Playwright simply enable a PDF/UA flag?',
      a: 'Standard headless Chromium prioritizes screen rendering and visual print output rather than regulated PDF archival standards. It lacks complete ICC OutputIntent control, PDF/A XMP conformance metadata generation, and deterministic PDF/UA-1 certification guarantees across engine releases—requiring significant post-processing or a dedicated engine like PrinceXML/DocRaptor.',
    },
    {
      q: 'Is Typst ready for tagged PDF/UA output in production?',
      a: 'Typst compiles semantic markup natively into structured tag trees and exposes `--pdf-standard=ua-1` diagnostics that flag missing alt text or structural problems during builds. It works exceptionally well when you can author templates in Typst rather than existing HTML/CSS, though you should still validate final production PDFs through veraPDF and human screen-reader tests.',
    },
    {
      q: 'How reliable is WeasyPrint for PDF/UA-1 compared to PrinceXML?',
      a: 'WeasyPrint supports `--pdf-variant=pdf/ua-1` and PDF/A modes and is an attractive open-source Python choice, but edge cases involving complex multi-page tables, nested lists, or specific CSS layout properties require careful regression testing against veraPDF and PAC. PrinceXML and DocRaptor remain more mature for mission-critical HTML-to-PDF/UA workloads.',
    },
    {
      q: 'Does veraPDF guarantee our PDFs satisfy accessibility laws or enterprise audits?',
      a: 'No. veraPDF validates machine-checkable technical rules inside ISO 19005 (PDF/A) and PDF/UA profiles—such as fonts, color spaces, XMP metadata, and tag structure validity. It cannot verify human-meaningful qualities like accurate alt-text descriptions, logical reading order matched to visual intent, or WCAG color contrast, so manual QA review remains mandatory.',
    },
    {
      q: 'Can we convert old non-tagged PDFs in bulk instead of fixing generation templates?',
      a: 'Bulk automated remediation tools can add baseline tags or convert scans to PDF/A-1b, but they rarely achieve reliable PDF/UA compliance on complex tables, multi-column invoices, or charts without expensive manual intervention. Fixing the upstream template and rendering engine almost always costs far less over three years for recurring dynamic documents.',
    },
  ],
  sources: [
    { label: 'ISO 14289-1:2014 (PDF/UA-1 Official Standard Record)', url: 'https://www.iso.org/standard/64599.html' },
    { label: 'veraPDF Open-Source PDF/A & PDF/UA Validator', url: 'https://verapdf.org' },
    { label: 'PrinceXML Commercial Engine & PDF Profile Docs', url: 'https://www.princexml.com/purchase/' },
    { label: 'DocRaptor Cloud API (PrinceXML-powered PDF/UA & PDF/A)', url: 'https://docraptor.com' },
    { label: 'WeasyPrint Official Documentation & Site', url: 'https://weasyprint.org' },
    { label: 'Typst Typesetting Engine & Pricing', url: 'https://typst.app' },
    { label: 'makesPDF Dual PDF/A-2a & PDF/UA-1 API', url: 'https://makespdf.com' },
  ],
}
