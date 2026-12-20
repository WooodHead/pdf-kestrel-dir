import { bySlug, type Engine } from './model'
import type { Scenario } from './scenario'

export interface PairItem {
  slug: string
  a: Engine
  b: Engine
  focusEn: string
  focusZh: string
}

export interface BudgetCase {
  slug: string
  titleEn: string
  titleZh: string
  summaryEn: string
  summaryZh: string
  before: Scenario
  after: Scenario
  watchSlugs: string[]
}

const RAW_PAIRS: [string, string, string, string][] = [
  ['docraptor', 'puppeteer', 'PrinceXML print pagination vs self-hosted headless Chromium', 'PrinceXML 印刷分页对比自托管无头 Chromium'],
  ['gotenberg', 'weasyprint', 'Dockerized Chromium/LibreOffice vs lightweight Python CSS paged media', '容器化 Chromium 对比轻量 Python 排版库'],
  ['craftmypdf', 'apitemplate', 'Visual drag-and-drop PDF credits vs PDF/image dual API tiers', '可视化拖拽模板对比 PDF/图片双线接口'],
  ['pdfmonkey', 'pdfshift', 'Liquid templates & EU hosting vs raw HTML conversion speed', 'Liquid 模板与欧盟托管对比原生 HTML 转换'],
  ['princexml', 'docraptor', 'Buying a $3,800 server license vs paying DocRaptor monthly tiers', '买断 $3,800 服务器授权对比 DocRaptor 月付档位'],
  ['ironpdf', 'questpdf', 'Perpetual .NET dev seats vs $1M revenue-cliff community licensing', '永久 .NET 开发者授权对比百万营收阈值授权'],
  ['docspring', 'anvil', 'Credit-based PDF form filling vs $0.10 pay-as-you-go fills', '点数包填表对比按次 $0.10 填充'],
  ['carbone', 'docmosis', 'JSON-to-Office templates in Europe vs enterprise Tornado servers', '欧洲 JSON 转 Office 模板对比企业服务器方案'],
  ['adobe-pdf-services', 'apryse', '500 free Adobe cloud transactions vs full enterprise PDF SDK', 'Adobe 500 次免费事务对比企业级全栈 SDK'],
  ['typst', 'overleaf', 'Fast compiled Rust typesetting vs collaborative LaTeX cloud', '高速 Rust 排版引擎对比协作式 LaTeX 云端'],
  ['react-pdf', 'puppeteer', 'Declarative React layout engine vs full Chromium CSS support', '声明式 React 排版引擎对比完整 Chromium CSS'],
  ['jsreport', 'gotenberg', 'Studio template server & extensions vs stateless MIT Docker API', '带模板管理台的 jsreport 对比无状态 MIT 容器'],
  ['pdfbolt', 'pdfshift', 'Chunked large-file Chromium API vs credit-based HTML conversion', '按文件体积分块计费对比按点数 HTML 转换'],
  ['doppio', 'pdfmonkey', 'Direct S3 rendering pipeline vs visual template workflow', '直传 S3 渲染架构对比可视化模板工作流'],
  ['docugenerate', 'docsautomator', 'DOCX merge REST API vs Google Docs no-code automation', 'Word 模板接口对比 Google 文档无代码自动合成'],
  ['bannerbear', 'placid', 'Automated social/PDF templates vs high-volume visual generation', '自动化图片/PDF 模板对比视觉批量渲染'],
  ['urlbox', 'screenshotone', 'Managed PDF & full-page captures vs developer screenshot API', '托管网页转 PDF 对比开发者截图接口'],
  ['pdf-co', 'cloudconvert', 'Page-credit PDF utilities & OCR vs 200+ file-format conversions', '按页扣点 PDF 工具箱对比 200+ 多格式转换'],
  ['aspose-pdf', 'ironpdf', 'Cross-platform enterprise SDK vs Chromium-based .NET licensing', '跨平台企业 SDK 对比 Chromium .NET 授权'],
  ['itext', 'pdfbox', 'Commercial AGPL dual-license SDK vs permissive Apache 2.0 Java library', 'AGPL 双授权商用库对比 Apache 2.0 宽松开源'],
  ['nutrient', 'apryse', 'Web/API document platform vs broad enterprise PDF/Office suite', '文档平台 API 对比企业级全格式组件套件'],
  ['pdfreactor', 'princexml', 'Commercial CSS paged-media servers compared head to head', '两大商用 CSS 分页服务器正面对比'],
  ['verapdf', 'makespdf', 'Open-source PDF/A validator vs accessible PDF/UA generation API', '开源 PDF/A 校验器对比无障碍 PDF/UA 生成接口'],
  ['documenso', 'opensign', 'Open-source contract workflows vs self-hosted signing alternatives', '开源签署工作流与私有部署方案对比'],
  ['signwell', 'boldsign', 'SMB signing templates vs developer API envelope limits', '小微签署模板对比开发者 API 额度'],
  ['convertapi', 'zamzar', 'Developer document pipelines vs simple batch format conversion', '开发者文档转换接口对比批量格式转档'],
  ['playwright', 'puppeteer', 'Multi-browser automation API vs Node-focused Chromium printing', '多浏览器自动化对比 Node Chromium 打印'],
  ['pdf-lib', 'pdfkit', 'Modifying existing PDFs in JS vs generating vector PDFs from scratch', '在 JS 修改现有 PDF 对比从零生成矢量 PDF'],
  ['fpdf2', 'weasyprint', 'Low-level Python coordinates vs declarative HTML/CSS pagination', 'Python 坐标绘图对比 HTML/CSS 声明排版'],
  ['pdf-generator-api', 'craftmypdf', 'Embedded end-user editor vs credit-per-PDF SaaS tiers', '可嵌入终端编辑器对比按份计费 SaaS 档位'],
  ['invoice-ninja', 'invoiced', 'Open-source hybrid invoicing vs automated AR platform', '开源混合发票系统对比企业应收自动化'],
  ['telerik-reporting', 'bold-reports', 'Established .NET reporting suites vs modern cloud/server reports', '老牌 .NET 报表套件对比现代云端报表引擎'],
  ['dynamicpdf', 'gembox-document', 'Modular server/cloud PDF stack vs unified Office+PDF library', '模块化 PDF 套件对比统一 Office+PDF 库'],
  ['polydoc', 'pdfbolt', 'EU HTML-to-PDF microservice vs multi-tier Chromium rendering', '欧盟 HTML 转 PDF 微服务对比多档位 Chromium 渲染'],
]

export const pairs: PairItem[] = RAW_PAIRS.map(([aSlug, bSlug, focusEn, focusZh]) => {
  const a = bySlug[aSlug]
  const b = bySlug[bSlug]
  if (!a || !b) return null
  return {
    slug: `${a.slug}-vs-${b.slug}`,
    a,
    b,
    focusEn,
    focusZh,
  }
}).filter((x): x is PairItem => Boolean(x))

export function pairBySlug(slug: string): PairItem | undefined {
  return pairs.find((p) => p.slug === slug)
}

export function relatedPairs(engine: Engine): PairItem[] {
  return pairs.filter((p) => p.a.slug === engine.slug || p.b.slug === engine.slug).slice(0, 6)
}

const base: Scenario = {
  pdfsPerMonth: 5000,
  pagesPerPdf: 4,
  developers: 2,
  servers: 1,
  includeOss: true,
  opsHoursPerMonth: 3,
  opsHourlyUsd: 75,
  revenueAtLeast1M: false,
  requireCompliant: false,
  billing: 'annual',
  mode: 'any',
}

const make = (
  slug: string,
  titleEn: string,
  titleZh: string,
  summaryEn: string,
  summaryZh: string,
  beforePatch: Partial<Scenario>,
  afterPatch: Partial<Scenario>,
  watchSlugs: string[],
): BudgetCase => ({
  slug,
  titleEn,
  titleZh,
  summaryEn,
  summaryZh,
  before: { ...base, ...beforePatch },
  after: { ...base, ...afterPatch },
  watchSlugs,
})

export const budgetCases: BudgetCase[] = [
  make('docraptor-5k-cliff', 'DocRaptor 5,000 → 5,001 Docs/Mo Jump', 'DocRaptor 月量 5,000 → 5,001 份跳档', 'Adding a single invoice past the Max cap steps into the Bronze bracket or metered overages.', '超过 Max 档上限 1 份即触发 Bronze 档位或超额单价。', { pdfsPerMonth: 5000 }, { pdfsPerMonth: 5001 }, ['docraptor', 'princexml', 'pdfmonkey', 'gotenberg']),
  make('craftmypdf-3k-cliff', 'CraftMyPDF 3,000 → 3,001 Docs/Mo Jump', 'CraftMyPDF 月量 3,000 → 3,001 份跳档', 'Moving above Plus doubles the monthly tier from $49 to $99 list before annual discounts.', '跨过 Plus 档上限后月付标价由 $49 跳升至 $99。', { pdfsPerMonth: 3000 }, { pdfsPerMonth: 3001 }, ['craftmypdf', 'apitemplate', 'pdfmonkey', 'pdfshift']),
  make('questpdf-1m-revenue', 'QuestPDF Crossing $1M Annual Revenue', 'QuestPDF 跨越年营收 100 万美元门槛', 'A free Community license turns into mandatory paid commercial developer seats once company gross revenue hits $1M.', '公司年总营收达到 100 万美元后需从免费社区版切换为付费开发者席位。', { revenueAtLeast1M: false, developers: 3 }, { revenueAtLeast1M: true, developers: 3 }, ['questpdf', 'ironpdf', 'aspose-pdf', 'typst']),
  make('adobe-free-to-5k', 'Adobe PDF Services 500 → 5,000 Tx/Mo', 'Adobe 接口 500 → 5,000 次月用量变化', 'Free sandbox allowance ends at 500 transactions; production volume hits estimated per-transaction fees.', '每月免费额度止于 500 次事务，扩量后按次费用显著增长。', { pdfsPerMonth: 500 }, { pdfsPerMonth: 5000 }, ['adobe-pdf-services', 'carbone', 'docugenerate', 'gotenberg']),
  make('pdfmonkey-3k-to-5k', 'PDFMonkey 3,000 → 5,000 Docs/Mo Step', 'PDFMonkey 3,000 → 5,000 份升档对比', 'Crossing Pro (3k) into Pro+ (5k) quadruples the base EUR plan.', '跨过 Pro（3 千份）升入 Pro+（5 千份）时基础欧元月费大幅提高。', { pdfsPerMonth: 3000 }, { pdfsPerMonth: 5000 }, ['pdfmonkey', 'pdfshift', 'pdfbolt', 'doppio']),
  make('multipage-4-to-20', 'Page-Billed APIs: 4-Page vs 20-Page Reports', '按页扣点接口：4 页对比 20 页报表', 'Five-fold page inflation pushes page-credit APIs into higher brackets while flat-per-PDF APIs stay steady.', '页数翻五倍会让按页扣点工具骤升，按份计费工具则保持稳定。', { pdfsPerMonth: 3000, pagesPerPdf: 4 }, { pdfsPerMonth: 3000, pagesPerPdf: 20 }, ['pdf-co', 'pdf-generator-api', 'craftmypdf', 'docraptor']),
  make('prince-breakeven-15k', '15k Monthly Invoices: Cloud vs PrinceXML', '月出 1.5 万张发票：云端对比 PrinceXML', 'High volume quickly pays back a one-time $3,800 PrinceXML server license.', '月生成量升至 1.5 万份时买断服务器授权的回本周期大幅缩短。', { pdfsPerMonth: 1250 }, { pdfsPerMonth: 15000 }, ['princexml', 'docraptor', 'gotenberg', 'weasyprint']),
  make('gotenberg-zero-to-8h-ops', 'Self-Hosted Gotenberg: Compute Only vs 8h Ops', '自托管 Gotenberg：纯算力对比 8 小时运维', 'Including engineer maintenance hours can make a $48/mo cloud API cheaper than self-hosting.', '一旦计入每月工程运维工时，部分云端低价接口可能比自托管更省。', { pdfsPerMonth: 10000, opsHoursPerMonth: 0 }, { pdfsPerMonth: 10000, opsHoursPerMonth: 8 }, ['gotenberg', 'doppio', 'pdfshift', 'weasyprint']),
  make('ironpdf-1-to-4-devs', 'IronPDF Scaling from 1 to 4 Developers', 'IronPDF 团队从 1 名扩至 4 名开发者', 'Adding a fourth developer moves teams from Plus ($1,499) into Professional ($2,999).', '团队第 4 名开发者会触发 Plus（$1,499）升入 Professional（$2,999）。', { developers: 1 }, { developers: 4 }, ['ironpdf', 'aspose-pdf', 'questpdf', 'typst']),
  make('docspring-500-to-2500', 'DocSpring 500 → 2,500 Filled Forms/Mo', 'DocSpring 填表 500 → 2,500 份升档', 'Credit multipliers matter when every filled form consumes ~20 credits.', '标准填表每份耗约 20 点数，量级翻五倍时需重算月包。', { pdfsPerMonth: 500 }, { pdfsPerMonth: 2500 }, ['docspring', 'anvil', 'pdf-co', 'docugenerate']),
  make('anvil-200-to-10k', 'Anvil Pay-As-You-Go: 200 → 10,000 Fills', 'Anvil 按次计费：200 → 1 万份填充', 'At $0.10 per PDF, low volume stays tiny while 10k fills reaches $1,000/mo.', '按次 $0.10 在小批量极省，但月填 1 万份即达 $1,000/月。', { pdfsPerMonth: 200 }, { pdfsPerMonth: 10000 }, ['anvil', 'docspring', 'pdfbolt', 'gotenberg']),
  make('annual-vs-monthly-apitemplate', 'APITemplate.io Annual vs Monthly Billing', 'APITemplate.io 年付对比月付差额', 'Annual billing trims about 20% off PDF Basic, Standard, and Enterprise tiers.', '年付可为 PDF Basic、Standard 和 Enterprise 档节省约 20%。', { pdfsPerMonth: 10000, billing: 'monthly' }, { pdfsPerMonth: 10000, billing: 'annual' }, ['apitemplate', 'craftmypdf', 'pdfmonkey', 'doppio']),
  make('startup-1k-invoices', 'Early SaaS: 1,000 Monthly Invoices', '初创 SaaS：每月 1,000 张发票', 'Comparing entry-level managed tiers against a single minimal container.', '对比入门托管云档位与单节点基础容器方案。', { pdfsPerMonth: 250 }, { pdfsPerMonth: 1000 }, ['pdfmonkey', 'pdfshift', 'pdfbolt', 'doppio']),
  make('mid-saas-10k-pdfs', 'Growth SaaS: 10,000 Monthly PDFs', '成长型 SaaS：每月 1 万份 PDF', 'Sweet spot where Doppio, CraftMyPDF, and Carbone diverge from enterprise per-doc rates.', '月量 1 万份时不同模板工具年费差距开始拉开。', { pdfsPerMonth: 3000 }, { pdfsPerMonth: 10000 }, ['doppio', 'craftmypdf', 'carbone', 'apitemplate']),
  make('batch-50k-statements', 'Billing Run: 50,000 Monthly Statements', '集中出账：每月 5 万份对账单', 'High-volume batch runs expose overage charges and container scaling limits.', '五万份集中批处理凸显超额单价与并发容器成本。', { pdfsPerMonth: 10000, servers: 1 }, { pdfsPerMonth: 50000, servers: 3 }, ['carbone', 'pdfbolt', 'gotenberg', 'princexml']),
  make('enterprise-150k-run', 'Enterprise Scale: 150,000 Docs/Mo', '企业级规模：每月 15 万份单据', 'Moving from 50k to 150k highlights server licensing and dedicated clusters.', '量级升至 15 万份后，服务器买断和自托管集群优势显著。', { pdfsPerMonth: 50000, servers: 2 }, { pdfsPerMonth: 150000, servers: 4 }, ['princexml', 'craftmypdf', 'gotenberg', 'typst']),
  make('compliance-pdfua-switch', 'Adding PDF/UA & PDF/A Mandate', '新增 PDF/UA 与 PDF/A 合规要求', 'Filtering out plain Chromium wrappers narrows options to tagged-output engines.', '开启无障碍与归档硬约束后会排除大量普通浏览器封装接口。', { requireCompliant: false, pdfsPerMonth: 15000 }, { requireCompliant: true, pdfsPerMonth: 15000 }, ['docraptor', 'princexml', 'weasyprint', 'typst']),
  make('multi-server-ha-1-to-4', 'High-Availability Servers: 1 → 4 Nodes', '高可用部署：1 台扩至 4 台服务器', 'Per-server commercial licenses multiply linearly when adding redundant nodes.', '按服务器授权的商用产品在多节点高可用下线性倍增。', { servers: 1, pdfsPerMonth: 30000 }, { servers: 4, pdfsPerMonth: 30000 }, ['princexml', 'pdfreactor', 'gotenberg', 'typst']),
  make('docx-merge-500-to-10k', 'DocuGenerate 500 → 10,000 DOCX Merges', 'DocuGenerate 500 → 1 万份 Word 合成', 'Scaling Word template merges from Plus ($19) into Business ($199).', 'Word 模板批量合成扩量后由 $19 档升至 $199 档。', { pdfsPerMonth: 500, mode: 'office' }, { pdfsPerMonth: 10000, mode: 'office' }, ['docugenerate', 'carbone', 'adobe-pdf-services', 'gotenberg']),
  make('visual-cards-bannerbear', 'Bannerbear 1,000 → 10,000 Visual PDFs', 'Bannerbear 1 千 → 1 万份视觉文档', 'Jumping from Automate ($49) to Scale ($149) slashes effective unit price.', '由 Automate 升入 Scale 后单份成本明显下降。', { pdfsPerMonth: 1000, mode: 'visual' }, { pdfsPerMonth: 10000, mode: 'visual' }, ['bannerbear', 'craftmypdf', 'apitemplate', 'urlbox']),
  make('urlbox-2k-to-30k', 'Urlbox 2,000 → 30,000 Captures/Mo', 'Urlbox 2 千 → 3 万次网页转档', 'Moving from Lo-Fi ($19) to Ultra ($129) supports heavier PDF capture loads.', '网页转 PDF 量级扩大后需从 Lo-Fi 升级至 Ultra。', { pdfsPerMonth: 2000 }, { pdfsPerMonth: 30000 }, ['urlbox', 'doppio', 'pdfshift', 'puppeteer']),
  make('pdfbolt-2k-to-15k', 'PDFBolt 2,000 → 15,000 Docs/Mo', 'PDFBolt 2 千 → 1.5 万份升档', 'Basic tier ends at 2k; Growth covers 15k for $79 list monthly.', '超过 2 千份后需升入 $79/月 Growth 档位。', { pdfsPerMonth: 2000 }, { pdfsPerMonth: 15000 }, ['pdfbolt', 'pdfshift', 'doppio', 'pdfmonkey']),
  make('pdfshift-2500-to-25k', 'PDFShift 2,500 → 25,000 Docs/Mo', 'PDFShift 2,500 → 25,000 份成本变化', 'Business drops unit cost near $0.004/PDF at 25k monthly volume.', '升至 2.5 万份档位后单份成本降至约 $0.004。', { pdfsPerMonth: 2500 }, { pdfsPerMonth: 25000 }, ['pdfshift', 'pdfbolt', 'doppio', 'gotenberg']),
  make('dev-team-2-to-8', 'SDK Licensing: 2 → 8 Developers', 'SDK 团队扩容：2 名 → 8 名开发者', 'Per-developer licensing grows sharply relative to server-licensed engines.', '按开发者计费的 SDK 在团队扩编时明显高于按服务器授权方案。', { developers: 2, revenueAtLeast1M: true }, { developers: 8, revenueAtLeast1M: true }, ['aspose-pdf', 'ironpdf', 'questpdf', 'princexml']),
  make('oss-ops-rate-50-to-150', 'Internal Ops Rate: $50 vs $150/Hr', '内部运维时薪：$50 对比 $150', 'Senior engineering time changes the self-hosted vs managed API verdict.', '高运维时薪会让自托管总成本迅速超过托管 API。', { opsHourlyUsd: 50, opsHoursPerMonth: 4 }, { opsHourlyUsd: 150, opsHoursPerMonth: 4 }, ['gotenberg', 'puppeteer', 'weasyprint', 'doppio']),
  make('zero-volume-staging', 'Zero-Volume Staging & Test Months', '零产出测试与空闲月份最低费用', 'Free tiers and compute floors matter during slow pilot phases.', '试点期低量或零量月份需关注最低固定月费与免费额度。', { pdfsPerMonth: 0, opsHoursPerMonth: 0 }, { pdfsPerMonth: 400, opsHoursPerMonth: 0 }, ['doppio', 'docraptor', 'pdfbolt', 'adobe-pdf-services']),
  make('typst-vs-chromium-ram', 'Small Container Footprint: Typst vs Puppeteer', '低内存容器部署：Typst 对比 Puppeteer', 'Moving away from Chromium lowers server RAM and cold-start overhead.', '用 Typst 或 WeasyPrint 替代 Chromium 可降低容器内存租金。', { pdfsPerMonth: 25000, servers: 2, opsHoursPerMonth: 2 }, { pdfsPerMonth: 25000, servers: 1, opsHoursPerMonth: 2 }, ['typst', 'weasyprint', 'gotenberg', 'puppeteer']),
  make('carbone-1k-to-50k', 'Carbone 1,000 → 50,000 Office Merges', 'Carbone 1 千 → 5 万份 Office 合成', 'Advanced tier scales smoothly for high-volume DOCX/XLSX-to-PDF workloads.', '批量 Office 模板合成适合核对 Carbone 高档位单价。', { pdfsPerMonth: 1000, mode: 'office' }, { pdfsPerMonth: 50000, mode: 'office' }, ['carbone', 'docugenerate', 'adobe-pdf-services', 'gotenberg']),
  make('no-oss-policy-check', 'Enterprise Policy: Cloud/Commercial Only', '禁用开源自托管时的纯商用对比', 'Toggling off open-source engines reveals strictly supported commercial options.', '关闭开源自托管选项后仅比较带商业支持的托管与授权方案。', { includeOss: true, pdfsPerMonth: 20000 }, { includeOss: false, pdfsPerMonth: 20000 }, ['princexml', 'craftmypdf', 'pdfbolt', 'docraptor']),
  make('pdfco-20p-statements', 'PDF.co Multi-Page Conversion Jump (20p)', 'PDF.co 二十页长账单点数放大', 'Page-metered PDF APIs multiply monthly credits quickly on long statements.', '长篇对账单会让按页扣点工具点数需求成倍增长。', { pdfsPerMonth: 2000, pagesPerPdf: 2 }, { pdfsPerMonth: 2000, pagesPerPdf: 20 }, ['pdf-co', 'pdf-generator-api', 'craftmypdf', 'apitemplate']),
  make('insurance-forms-2k', 'Insurance Packet Filling · 2k/mo', '保险表单批量填充 · 2 千份/月', 'Compares fillable AcroForm specialists against general HTML engines.', '横向对比可填表专项接口与通用 HTML 渲染工具。', { pdfsPerMonth: 500, mode: 'form' }, { pdfsPerMonth: 2000, mode: 'form' }, ['docspring', 'anvil', 'pdf-co']),
  make('annual-budget-review-3y', '3-Year TCO: Cloud Subscriptions vs Buyout', '三年总成本：云端订阅对比买断授权', 'First-year CapEx looks high on PrinceXML or IronPDF until Year 2–3 renewals.', '服务器与开发授权首年投入较高，但第 2–3 年总支出常低于高量云端 API。', { pdfsPerMonth: 15000, servers: 1, developers: 2 }, { pdfsPerMonth: 30000, servers: 1, developers: 2 }, ['princexml', 'ironpdf', 'docraptor', 'craftmypdf']),
]

export function caseBySlug(slug: string): BudgetCase | undefined {
  return budgetCases.find((c) => c.slug === slug)
}
