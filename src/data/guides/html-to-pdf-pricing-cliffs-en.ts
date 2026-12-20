import type { GuideDoc } from '../questions'

export const guide: GuideDoc = {
  id: 'html-to-pdf-pricing-cliffs',
  title: 'How Do HTML-to-PDF API Pricing Tiers Break Down from 1,000 to 100,000 Documents per Month?',
  subtitle: 'A procurement breakdown of published cloud PDF brackets, per-page credit multipliers, overage crossover points, currency conversion assumptions, and 36-month total spend.',
  updated: '2026-12-20',
  readMins: 9,
  sections: [
    {
      heading: 'Why headline "per-PDF" averages mislead engineering buyers',
      paragraphs: [
        'Engineering and finance teams often compare cloud PDF APIs by dividing a vendor mid-tier monthly fee by its included document cap and treating the result as a smooth unit price. In practice, HTML-to-PDF pricing behaves like a staircase interrupted by abrupt jumps, page-count multipliers, file-size surcharges, and asymmetric overage clauses.',
        'At 1,000 documents per month, nearly every managed API looks inexpensive—typically between $16 and $75 on monthly list pricing, or $14.40 to $67.50 when billed annually. Between 5,000 and 100,000 documents per month, however, effective spend diverges by more than a factor of ten across vendors that appear similar on landing pages. Crossing a single threshold by one invoice or packing ten extra line items onto a statement can double or triple your monthly invoice overnight.',
        'All figures in this guide are procurement estimates derived from public vendor pricing pages checked on 2026-12-20. Non-USD tiers—specifically PDFMonkey, which publishes in euros—are modeled using an estimated 1.08 USD/EUR conversion rate. Always verify final caps, overage enforcement, SLA credits, and enterprise volume discounts against a written vendor quote before signing an annual agreement.',
      ],
    },
    {
      heading: 'Monthly list pricing ladder from 1,000 to 100,000 documents',
      paragraphs: [
        'To make vendors comparable, the table below models a standard 4-page business document (for example, an itemized B2B invoice, packing slip, or account summary) on monthly list pricing with no annual commitment. Where volume exceeds a vendor top published cap, we apply the published top-tier overage rate as modeled in PDF Kestrel.',
        'Two structural patterns stand out immediately. First, Chromium-backed APIs (Doppio, PDFBolt, PDFShift, APITemplate.io, CraftMyPDF, and PDFMonkey) cluster tightly below $100 per month through 5,000 documents, then separate sharply between 15,000 and 100,000 documents depending on how wide each bracket is. Second, PrinceXML-powered DocRaptor and enterprise transaction APIs like Adobe PDF Services price for specialized print typography, compliance output, and contractual enterprise support rather than commodity rendering cost.',
        'Notice how PDFBolt holds flat at $79/mo from 3,000 through 15,000 documents and flat at $249/mo from 25,000 through 100,000 documents, producing an unusually low effective price of $2.49 per 1,000 documents at exactly 100,000/mo—provided individual files stay under its 5 MB chunk threshold. By contrast, DocRaptor steps from $149 (5,000 cap) to $399 (15,000 cap) to $1,000 (40,000 cap), and hits $2,500/mo at 100,000 documents using the $0.025/doc Silver overage rate.',
      ],
      table: {
        headers: ['Vendor (Engine / Model)', '1,000/mo', '5,000/mo', '15,000/mo', '50,000/mo', '100,000/mo'],
        rows: [
          ['Doppio (Chromium · per doc)', '$16.00 (Premium)', '$48.00 (Premium+)', '$129.00 (Pro)', '$129.00 (Pro)', '$329.00 (Pro+ov)'],
          ['PDFBolt (Chromium · per doc)', '$19.00 (Basic)', '$79.00 (Growth)', '$79.00 (Growth)', '$249.00 (Enterprise)', '$249.00 (Enterprise)'],
          ['PDFShift (Chromium · per doc)', '$24.00 (Boost)', '$39.00 (Growth)', '$99.00 (Business)', '$224.00 (Business+ov)', '$474.00 (Business+ov)'],
          ['APITemplate.io (Visual · per doc)', '$24.00 (PDF Basic)', '$86.00 (PDF Standard)', '$174.00 (PDF Ent.)', '$374.00 (PDF Ent.+ov)', '$774.00 (PDF Ent.+ov)'],
          ['CraftMyPDF (Visual · per doc)', '$29.00 (Lite)', '$99.00 (Professional)', '$299.00 (Premium)', '$499.00 (Business)', '$499.00 (Business)'],
          ['PDFMonkey* (Chromium · EUR→USD)', '$16.20 (Pro)', '$64.80 (Pro+)', '$324.00 (Premium)', '$324.00 (Premium)', '$644.00 (Premium+ov)'],
          ['PDF Generator API (4p · 0.2 cr/p)', '$59.00 (Monthly)', '$149.00 (Scale)', '$399.00 (Enterprise)', '$399.00 (Enterprise)', '$699.00 (Ent.+ov)'],
          ['PDF.co (4p · 1 cr/p)', '$22.49 (Personal)', '$270.00 (Business 3)', '$270.00 (Business 3)', '$270.00 (Business 3)', '$270.00 (Business 3)'],
          ['DocRaptor (PrinceXML · per doc)', '$75.00 (Premium)', '$149.00 (Max)', '$399.00 (Bronze)', '$1,250.00 (Silver+ov)', '$2,500.00 (Silver+ov)'],
          ['Adobe PDF Services (PAYG est.)', '$25.00 (PAYG)', '$225.00 (PAYG)', '$725.00 (PAYG)', '$2,475.00 (PAYG)', '$4,975.00 (PAYG)'],
        ],
      },
    },
    {
      heading: 'Where the steepest pricing cliffs actually sit',
      paragraphs: [
        'A "pricing cliff" happens whenever adding modest volume triggers a disproportionate step-up in fixed subscription cost—often because the gap between consecutive tier ceilings is wide while per-unit overage is either unavailable or priced aggressively. Procurement teams should flag any account sitting above 85% of its current bracket ceiling before seasonal billing peaks arrive.',
        'The table below lists exact crossover volumes where staying on the lower tier and paying metered overage equals the cost of stepping up to the next published tier. Those crossover points reveal two counterintuitive rules. First, on PDFMonkey, Pro (€15 ≈ $16.20, 3,000 docs) plus $0.012/doc overage costs only $40.20 at 5,000 documents—still cheaper than upgrading to Pro+ (€60 ≈ $64.80), which only breaks even against overage mathematically at 7,050 docs, well past the 5,000-doc ceiling. Always check written vendor terms to confirm whether sustained overage is permitted or triggers an automatic plan upgrade.',
        'Second, on DocRaptor, upgrading from Max ($149 for 5,000 docs) to Bronze ($399 for 15,000 docs) saves money only once monthly volume passes 10,000 documents, because the $250 tier difference covers exactly 5,000 overage renders at $0.05 each. Upgrading prematurely at 5,500 documents wastes $225 per month compared with metered overage. The same logic holds on PDFShift Growth ($39, 5,000 cap, $0.015/ov) to Business ($99, 25,000 cap), where the mathematical crossover sits at 9,000 documents rather than 5,001.',
      ],
      table: {
        headers: ['Vendor Transition', 'Lower Tier Cap & Fee', 'Next Tier Cap & Fee', 'Overage Rate', 'Mathematical Crossover'],
        rows: [
          ['DocRaptor Basic → Professional', '125 docs · $15/mo', '325 docs · $29/mo', '$0.15/doc', '219 docs/mo'],
          ['DocRaptor Pro → Premium', '325 docs · $29/mo', '1,250 docs · $75/mo', '$0.12/doc', '709 docs/mo'],
          ['DocRaptor Premium → Max', '1,250 docs · $75/mo', '5,000 docs · $149/mo', '$0.08/doc', '2,175 docs/mo'],
          ['DocRaptor Max → Bronze', '5,000 docs · $149/mo', '15,000 docs · $399/mo', '$0.05/doc', '10,000 docs/mo'],
          ['DocRaptor Bronze → Silver', '15,000 docs · $399/mo', '40,000 docs · $1,000/mo', '$0.035/doc', '32,172 docs/mo'],
          ['PDFShift Growth → Business', '5,000 docs · $39/mo', '25,000 docs · $99/mo', '$0.015/doc', '9,000 docs/mo'],
          ['PDFMonkey Pro → Pro+*', '3,000 docs · $16.20/mo', '5,000 docs · $64.80/mo', '$0.012/doc', '7,050 docs/mo (exceeds Pro+ cap)'],
          ['PDFMonkey Pro+ → Premium*', '5,000 docs · $64.80/mo', '60,000 docs · $324.00/mo', '$0.010/doc', '30,920 docs/mo'],
        ],
      },
    },
    {
      heading: 'The hidden multiplier: per-page credits, file size, and form credits',
      paragraphs: [
        'Flat document pricing treats a 1-page receipt and a 40-page regulatory statement identically: 1 PDF equals 1 credit. Credit-metered APIs break that assumption. PDF Generator API scales credits roughly by 1 credit per 1–5 pages (modeled at 0.2 credits per page in PDF Kestrel), while PDF.co models standard rendering at 1 credit per page—and higher when OCR or heavy HTML transformations run. DocSpring targets fillable PDF forms at roughly 20 credits per standard filled form (~500 PDFs inside its $49 Starter 10,000-credit bucket).',
        'Even vendors advertised as "1 PDF = 1 credit" carry boundary rules you must test during POC. PDFBolt bills extra credit chunks for generated outputs larger than 5 MB, which easily catches marketing brochures, high-DPI product catalogs, or embedded-font reports. CraftMyPDF explicitly keeps 1 PDF = 1 credit regardless of page count, making it predictable for variable-length invoicing. Bannerbear uses 1 credit for standard renders but adds multipliers on multi-page PDFs.',
        'At 10,000 documents per month, shifting average length from 1 page to 40 pages leaves CraftMyPDF ($99/mo) and PDFBolt ($79/mo, assuming files remain under 5 MB) completely unchanged. Meanwhile, PDF Generator API jumps nearly 12x—from $59/mo (2,000 credits) to $699/mo (80,000 credits, Enterprise plus overage)—and PDF.co leaps 6x between 1 page ($44.99 Business 1) and 4 pages ($270 Business 3). Always multiply projected document volume by p95 page count, not the median.',
      ],
      table: {
        headers: ['Avg. Pages / PDF (at 10,000 docs/mo)', 'CraftMyPDF (Flat/Doc)', 'PDFBolt (Flat/Doc <5 MB)', 'PDF Generator API (0.2 cr/p)', 'PDF.co (1 cr/p est.)'],
        rows: [
          ['1 page / PDF', '$99.00 (Professional)', '$79.00 (Growth)', '$59.00 · 2,000 cr (Monthly)', '$44.99 · 10,000 cr (Business 1)'],
          ['4 pages / PDF', '$99.00 (Professional)', '$79.00 (Growth)', '$149.00 · 8,000 cr (Scale)', '$270.00 · 40,000 cr (Business 3)'],
          ['10 pages / PDF', '$99.00 (Professional)', '$79.00 (Growth)', '$399.00 · 20,000 cr (Enterprise)', '$270.00 · 100,000 cr (Business 3)'],
          ['20 pages / PDF', '$99.00 (Professional)', '$79.00 (Growth)', '$399.00 · 40,000 cr (Enterprise)', '$270.00 · 200,000 cr (Business 3)'],
          ['40 pages / PDF', '$99.00 (Professional)', '$79.00 (Growth)', '$699.00 · 80,000 cr (Ent.+ov)', '$270.00 · 400,000 cr (Business 3)'],
        ],
      },
    },
    {
      heading: '36-month total spend with annual billing discounts',
      paragraphs: [
        'Three-year budgeting exposes how annual billing discounts compound with tier architecture. Published annual discounts range from 0% (DocSpring and Adobe PAYG list model) and 10% (DocRaptor, PDFMonkey, PDFShift, Doppio, PDF.co) up to 15% (PDFBolt, PDF Generator API), 17% (CraftMyPDF), and 20% (APITemplate.io). Locking in annual billing at the wrong tier, however, eliminates those savings if unused credits expire each month.',
        'At 1,000 documents per month, every Chromium vendor stays under $900 for an entire three years. At 50,000 documents per month, 36-month spend spans from $4,179.60 on Doppio to $14,910.12 on CraftMyPDF, $40,500.00 on DocRaptor, and $89,100.00 on Adobe PDF Services modeled PAYG. At 100,000 documents per month, the spread reaches $7,619.40 (PDFBolt) to $81,000.00 (DocRaptor) and $179,100.00 (Adobe PAYG before negotiated enterprise volume discounts).',
        'For finance review, always model two growth tracks: your baseline month-one volume and your month-24 volume after customer expansion. Paying a 10%–20% annual discount makes sense only when month-one utilization exceeds roughly 70% of the annual tier or when the vendor allows penalty-free mid-term upgrades without forfeiting prepaid months.',
      ],
      table: {
        headers: ['Vendor (Annual Discount)', '1,000/mo · 3-Yr', '5,000/mo · 3-Yr', '15,000/mo · 3-Yr', '50,000/mo · 3-Yr', '100,000/mo · 3-Yr'],
        rows: [
          ['Doppio (-10%)', '$518.40', '$1,555.20', '$4,179.60', '$4,179.60', '$10,659.60'],
          ['PDFBolt (-15%)', '$581.40', '$2,417.40', '$2,417.40', '$7,619.40', '$7,619.40'],
          ['PDFShift (-10%)', '$777.60', '$1,263.60', '$3,207.60', '$7,257.60', '$15,357.60'],
          ['PDFMonkey* (-10%)', '$524.88', '$2,099.52', '$10,497.60', '$10,497.60', '$20,865.60'],
          ['APITemplate.io (-20%)', '$691.20', '$2,476.80', '$5,011.20', '$10,771.20', '$22,291.20'],
          ['CraftMyPDF (-17%)', '$866.52', '$2,958.12', '$8,934.12', '$14,910.12', '$14,910.12'],
          ['PDF.co (-10%, 4p)', '$728.64', '$8,748.00', '$8,748.00', '$8,748.00', '$8,748.00'],
          ['PDF Generator API (-15%, 4p)', '$1,805.40', '$4,559.40', '$12,209.40', '$12,209.40', '$21,389.40'],
          ['DocRaptor (-10%)', '$2,430.00', '$4,827.60', '$12,927.60', '$40,500.00', '$81,000.00'],
          ['Adobe PDF Services (0% est.)', '$900.00', '$8,100.00', '$26,100.00', '$89,100.00', '$179,100.00'],
        ],
      },
    },
    {
      heading: 'Worked procurement scenario: a B2B invoicing SaaS scaling 10x',
      paragraphs: [
        'Consider a North American B2B invoicing platform starting at 4,200 invoices per month (average 3 pages, peak month-end runs reaching 6,800 invoices with annual statements up to 12 pages) and projecting steady growth to 42,000 invoices per month by Year 3. The product does not yet require PDF/UA tagging, so Chromium HTML-to-PDF APIs qualify alongside PrinceXML-backed DocRaptor.',
        'Because invoices cluster tightly in the last 72 hours of every month, engineering must avoid surprise overage bills, multi-page credit penalties, and rate-limit failures during batch runs. Running the real bracket numbers reveals how dramatically two seemingly small assumptions—month-end spikes and 12-page year-end statements—reorder the shortlist.',
      ],
      caseBox: {
        title: 'Worked Case: 4,200 → 42,000 Invoices/mo (3p Avg, 12p Annual Peak)',
        points: [
          'Month-1 baseline (4,200/mo, monthly list): PDFShift Growth costs $39/mo (5,000 cap); Doppio Premium+ costs $48/mo (10,000 cap); PDFBolt Growth costs $79/mo (15,000 cap); DocRaptor Max costs $149/mo (5,000 cap).',
          'Month-end spike month (6,800/mo, 3p): PDFShift Growth + 1,800 overage ($0.015) = $66.00 (no upgrade needed). DocRaptor Max + 1,800 overage ($0.05) = $239.00 (cheaper than Bronze at $399). Doppio stays flat at $48.00 inside its 10,000 cap.',
          'December statement spike (6,800 docs × 12p): Flat-per-doc vendors do not charge extra for pages. PDF Generator API consumes 6,800 × 12 × 0.2 = 16,320 credits, forcing a jump from Scale ($149) to Enterprise ($399) for that month. PDF.co consumes 81,600 credits, staying inside Business 3 ($270).',
          'Year-3 volume (42,000/mo, annual billing): Doppio Pro ($116.10/mo, 50,000 cap) totals $1,393.20/yr. PDFBolt Enterprise ($211.65/mo, 100,000 cap) totals $2,539.80/yr. PDFShift Business + 17,000 ov = ($99 + $85) × 0.9 = $165.60/mo ($1,987.20/yr). CraftMyPDF Business ($414.17/mo, 150,000 cap) totals $4,970.04/yr.',
          'Decision rule: If files stay below 5 MB and PDF/UA is unnecessary, Doppio or PDFShift saves $2,400–$3,500/yr at 42,000/mo versus CraftMyPDF, and over $10,000/yr versus DocRaptor Bronze/Silver+ov. Reserve DocRaptor only when PrinceXML print pagination or PDF/UA output eliminates real layout engineering time.',
        ],
      },
    },
    {
      heading: 'How to negotiate PDF API contracts without overpaying',
      paragraphs: [
        'Before committing to an annual subscription, ask four specific questions in writing. First, ask whether unused credits roll over during seasonal dips—DocSpring explicitly rolls unused credits forward 12 months, whereas most monthly HTML-to-PDF tiers reset to zero every billing cycle. Second, confirm whether test renders, webhooks, retries on HTTP 5xx, and failed asset fetches consume credits. A flaky CSS CDN or retry loop can quietly burn 10%–20% of a monthly allowance.',
        'Third, request exact binary thresholds for file size, render timeout, and concurrent worker limits. Vendors that do not raise prices on page count often charge extra chunks past 5 MB or throttle concurrency below 5 parallel renders on entry tiers, which turns a month-end invoice batch into a multi-hour backlog. Fourth, negotiate a rate-lock band—for instance, fixing your per-1,000 overage rate for 24 months and securing a 60-day true-up window—so a single viral onboarding campaign does not force an immediate permanent jump to an enterprise contract.',
        'Disclaimer: All prices, tiers, discounts, and currency conversions above reflect public vendor pages checked on 2026-12-20 (1.08 USD/EUR estimate for euro-denominated plans). Vendor pricing changes frequently; written vendor quotes always govern final procurement budgets.',
      ],
    },
  ],
  faqs: [
    {
      q: 'Why does PDF Kestrel show a higher price for DocRaptor than Chromium APIs?',
      a: 'DocRaptor wraps PrinceXML, a commercial CSS Paged Media engine built for footnotes, running headers, complex multi-page tables, PDF/A, and PDF/UA output. You pay for print-grade layout reliability and managed compliance features rather than generic headless browser compute.',
    },
    {
      q: 'Is paying overage always worse than upgrading to the next monthly tier?',
      a: 'No. On DocRaptor, staying on Max ($149 for 5,000 docs) plus $0.05/doc overage is cheaper than Bronze ($399) all the way up to 10,000 docs/mo. On PDFShift, Growth ($39) plus $0.015/doc overage beats Business ($99) up to 9,000 docs/mo. Confirm in writing that your vendor allows sustained overage without forcing an automatic upgrade.',
    },
    {
      q: 'Which PDF APIs charge extra when a document grows from 2 pages to 20 pages?',
      a: 'Credit-by-page services such as PDF Generator API (~1 credit per 1–5 pages) and PDF.co (modeled at 1 credit/page for standard rendering) scale cost directly with page length. Flat-per-document vendors such as CraftMyPDF explicitly bill 1 PDF = 1 credit regardless of page count, though file-size limits (e.g., PDFBolt above 5 MB) can still trigger extra chunks.',
    },
    {
      q: 'How should teams budget for euro-denominated APIs like PDFMonkey or Carbone?',
      a: 'PDF Kestrel converts published EUR tiers using a 1.08 USD/EUR planning estimate. Because currency swings of 8%–12% can wipe out an annual billing discount, international buyers should either add a 10% FX buffer in procurement spreadsheets or request USD invoicing in the vendor order form.',
    },
    {
      q: 'Do failed requests, retries, or staging environments eat into my monthly quota?',
      a: 'Policies vary by vendor. Most provide a small free test mode or watermarked sandbox key that does not decrement production credits, while production timeouts or client-side 4xx errors caused by broken HTML sometimes still count after rendering starts. Verify retry and idempotency billing rules before automating batch jobs.',
    },
    {
      q: 'Does annual billing lock me out of scaling up mid-year?',
      a: 'Most SaaS PDF APIs let you upgrade mid-term by applying the remaining prepaid balance toward the higher annual tier, though downgrades rarely issue cash refunds before renewal. Choose monthly billing during your first 60–90 days until true p95 volume and page counts stabilize.',
    },
    {
      q: 'When should a team stop evaluating cloud APIs and price self-hosting instead?',
      a: 'Run a self-hosted TCO check once monthly cloud API bills pass $250–$400 consistently, when data residency prohibits sending customer PII to third-party servers, or when per-page credit multipliers inflate invoices for long statements. Always include high-availability redundancy and monthly ops hours—not just raw VPS rent.',
    },
  ],
  sources: [
    { label: 'DocRaptor Plans & Pricing', url: 'https://docraptor.com/plans' },
    { label: 'PDFMonkey Pricing (EUR)', url: 'https://www.pdfmonkey.io/pricing' },
    { label: 'CraftMyPDF Pricing', url: 'https://craftmypdf.com/pricing/' },
    { label: 'APITemplate.io Pricing', url: 'https://apitemplate.io/pricing/' },
    { label: 'PDFShift Pricing', url: 'https://pdfshift.io/pricing' },
    { label: 'PDFBolt Pricing', url: 'https://pdfbolt.com/pricing' },
    { label: 'Doppio Pricing', url: 'https://doppio.sh/pricing' },
    { label: 'PDF Generator API Pricing', url: 'https://pdfgeneratorapi.com/pricing' },
    { label: 'PDF.co Pricing', url: 'https://pdf.co/pricing' },
    { label: 'Adobe PDF Services Pricing', url: 'https://developer.adobe.com/document-services/pricing/' },
  ],
}
