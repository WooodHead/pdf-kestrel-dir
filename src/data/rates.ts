export type RateUnit =
  | 'per_doc_tier'
  | 'per_credit_doc'
  | 'per_page_credit'
  | 'per_server_license'
  | 'per_dev_license'
  | 'revenue_cliff_sdk'
  | 'oss_compute'

export interface Tier {
  maxDocs: number
  monthlyUsd: number
  overagePerDoc?: number
  plan: string
}

export interface EngineRate {
  slug: string
  unit: RateUnit
  currency: 'USD' | 'EUR'
  annualDiscount: number
  tiers?: Tier[]
  creditsPerDoc?: number
  creditsPerPage?: number
  freeCredits?: number
  unitUsd?: number
  perServerOneTime?: number
  annualSiteUsd?: number
  maintenanceRate?: number
  perDevFirstYear?: number
  devBundles?: { maxDevs: number; firstYearUsd: number; plan: string }[]
  revenueCliffUsd?: number
  baseComputeUsd?: number
  extraServerComputeUsd?: number
  opsFactor?: number
  sourceUrl: string
  noteEn: string
  noteZh: string
}

const EUR_TO_USD = 1.08

export const engineRates: Record<string, EngineRate> = {
  docraptor: {
    slug: 'docraptor',
    unit: 'per_doc_tier',
    currency: 'USD',
    annualDiscount: 0.1,
    tiers: [
      { maxDocs: 5, monthlyUsd: 0, plan: 'Free' },
      { maxDocs: 125, monthlyUsd: 15, overagePerDoc: 0.15, plan: 'Basic' },
      { maxDocs: 325, monthlyUsd: 29, overagePerDoc: 0.12, plan: 'Professional' },
      { maxDocs: 1250, monthlyUsd: 75, overagePerDoc: 0.08, plan: 'Premium' },
      { maxDocs: 5000, monthlyUsd: 149, overagePerDoc: 0.05, plan: 'Max' },
      { maxDocs: 15000, monthlyUsd: 399, overagePerDoc: 0.035, plan: 'Bronze' },
      { maxDocs: 40000, monthlyUsd: 1000, overagePerDoc: 0.025, plan: 'Silver' },
    ],
    sourceUrl: 'https://docraptor.com/plans',
    noteEn: 'PrinceXML-powered. Crossing 5,000 docs/mo steps from Max ($149) to Bronze ($399) or metered overage.',
    noteZh: '基于 PrinceXML 引擎。月超 5,000 份时从 Max（$149）升至 Bronze（$399）或按份计超额。',
  },
  pdfmonkey: {
    slug: 'pdfmonkey',
    unit: 'per_doc_tier',
    currency: 'EUR',
    annualDiscount: 0.1,
    tiers: [
      { maxDocs: 20, monthlyUsd: 0, plan: 'Free' },
      { maxDocs: 300, monthlyUsd: 5 * EUR_TO_USD, overagePerDoc: 0.02, plan: 'Starter' },
      { maxDocs: 3000, monthlyUsd: 15 * EUR_TO_USD, overagePerDoc: 0.012, plan: 'Pro' },
      { maxDocs: 5000, monthlyUsd: 60 * EUR_TO_USD, overagePerDoc: 0.01, plan: 'Pro+' },
      { maxDocs: 60000, monthlyUsd: 300 * EUR_TO_USD, overagePerDoc: 0.008, plan: 'Premium' },
    ],
    sourceUrl: 'https://www.pdfmonkey.io/pricing',
    noteEn: 'Published in EUR (converted at 1.08 USD/EUR estimate); annual toggle saves 10%.',
    noteZh: '官网以欧元标价（按 1.08 美元估算换算），年付优惠 10%。',
  },
  craftmypdf: {
    slug: 'craftmypdf',
    unit: 'per_doc_tier',
    currency: 'USD',
    annualDiscount: 0.17,
    tiers: [
      { maxDocs: 50, monthlyUsd: 0, plan: 'Free' },
      { maxDocs: 1200, monthlyUsd: 29, plan: 'Lite' },
      { maxDocs: 3000, monthlyUsd: 49, plan: 'Plus' },
      { maxDocs: 12000, monthlyUsd: 99, plan: 'Professional' },
      { maxDocs: 40000, monthlyUsd: 299, plan: 'Premium' },
      { maxDocs: 150000, monthlyUsd: 499, overagePerDoc: 0.004, plan: 'Business' },
    ],
    sourceUrl: 'https://craftmypdf.com/pricing/',
    noteEn: '1 PDF = 1 credit regardless of page count; annual plans save about 17%.',
    noteZh: '不按页数拆分，1 份 PDF 计 1 点数；年付约省 17%。',
  },
  apitemplate: {
    slug: 'apitemplate',
    unit: 'per_doc_tier',
    currency: 'USD',
    annualDiscount: 0.2,
    tiers: [
      { maxDocs: 50, monthlyUsd: 0, plan: 'Free' },
      { maxDocs: 3000, monthlyUsd: 24, plan: 'PDF Basic' },
      { maxDocs: 10000, monthlyUsd: 86, plan: 'PDF Standard' },
      { maxDocs: 25000, monthlyUsd: 174, overagePerDoc: 0.008, plan: 'PDF Enterprise' },
    ],
    sourceUrl: 'https://apitemplate.io/pricing/',
    noteEn: 'PDF-only ladder; annual billing reduces $24/$86/$174 list to ~$19/$69/$139 per month.',
    noteZh: '纯 PDF 档位；年付可将月付 $24/$86/$174 降至约 $19/$69/$139/月。',
  },
  pdfshift: {
    slug: 'pdfshift',
    unit: 'per_doc_tier',
    currency: 'USD',
    annualDiscount: 0.1,
    tiers: [
      { maxDocs: 50, monthlyUsd: 0, plan: 'Free' },
      { maxDocs: 500, monthlyUsd: 9, overagePerDoc: 0.03, plan: 'Startup' },
      { maxDocs: 2500, monthlyUsd: 24, overagePerDoc: 0.03, plan: 'Boost' },
      { maxDocs: 5000, monthlyUsd: 39, overagePerDoc: 0.015, plan: 'Growth' },
      { maxDocs: 25000, monthlyUsd: 99, overagePerDoc: 0.005, plan: 'Business' },
    ],
    sourceUrl: 'https://pdfshift.io/pricing',
    noteEn: 'Chromium HTML-to-PDF credits with $0.03/doc overage on smaller tiers.',
    noteZh: '基于 Chromium 按点数计费，低档超额约 $0.03/份。',
  },
  pdfbolt: {
    slug: 'pdfbolt',
    unit: 'per_doc_tier',
    currency: 'USD',
    annualDiscount: 0.15,
    tiers: [
      { maxDocs: 100, monthlyUsd: 0, plan: 'Free' },
      { maxDocs: 2000, monthlyUsd: 19, plan: 'Basic' },
      { maxDocs: 15000, monthlyUsd: 79, plan: 'Growth' },
      { maxDocs: 100000, monthlyUsd: 249, overagePerDoc: 0.003, plan: 'Enterprise' },
    ],
    sourceUrl: 'https://pdfbolt.com/pricing',
    noteEn: 'Large files above 5 MB consume additional credit chunks; verify file sizes.',
    noteZh: '超过 5 MB 的大文件会按分块额外扣点，需核对实际单据体积。',
  },
  doppio: {
    slug: 'doppio',
    unit: 'per_doc_tier',
    currency: 'USD',
    annualDiscount: 0.1,
    tiers: [
      { maxDocs: 400, monthlyUsd: 0, plan: 'Basic Free' },
      { maxDocs: 2000, monthlyUsd: 16, plan: 'Premium' },
      { maxDocs: 10000, monthlyUsd: 48, plan: 'Premium+' },
      { maxDocs: 50000, monthlyUsd: 129, overagePerDoc: 0.004, plan: 'Pro' },
    ],
    sourceUrl: 'https://doppio.sh/pricing',
    noteEn: 'Direct S3 upload support reduces intermediate storage costs.',
    noteZh: '支持直传 S3 存储桶，可减少临时文件中转费用。',
  },
  docspring: {
    slug: 'docspring',
    unit: 'per_credit_doc',
    currency: 'USD',
    annualDiscount: 0,
    creditsPerDoc: 20,
    tiers: [
      { maxDocs: 200, monthlyUsd: 0, plan: 'Developer' },
      { maxDocs: 10000, monthlyUsd: 49, overagePerDoc: 0.0049, plan: 'Starter' },
      { maxDocs: 50000, monthlyUsd: 149, overagePerDoc: 0.003, plan: 'Growth' },
      { maxDocs: 200000, monthlyUsd: 399, overagePerDoc: 0.002, plan: 'Scale' },
    ],
    sourceUrl: 'https://docspring.com/pricing',
    noteEn: 'Published estimate: ~20 credits per standard filled PDF form (~500 PDFs on Starter). Unused credits roll over 12 months.',
    noteZh: '官网按标准填表估算约 20 点数/份（Starter 约 500 份），未用点数可结转 12 个月。',
  },
  docugenerate: {
    slug: 'docugenerate',
    unit: 'per_doc_tier',
    currency: 'USD',
    annualDiscount: 0.15,
    tiers: [
      { maxDocs: 20, monthlyUsd: 0, plan: 'Free' },
      { maxDocs: 500, monthlyUsd: 19, plan: 'Plus' },
      { maxDocs: 2000, monthlyUsd: 59, plan: 'Premium' },
      { maxDocs: 10000, monthlyUsd: 199, overagePerDoc: 0.02, plan: 'Business' },
    ],
    sourceUrl: 'https://www.docugenerate.com/pricing/',
    noteEn: 'DOCX template merge; Business tier bills $0.02 per additional document beyond 10k.',
    noteZh: '面向 Word 模板合并，Business 超出 1 万份后按 $0.02/份计费。',
  },
  carbone: {
    slug: 'carbone',
    unit: 'per_doc_tier',
    currency: 'EUR',
    annualDiscount: 0.1,
    tiers: [
      { maxDocs: 100, monthlyUsd: 0, plan: 'Sandbox' },
      { maxDocs: 1000, monthlyUsd: 29 * EUR_TO_USD, plan: 'Essential' },
      { maxDocs: 10000, monthlyUsd: 95 * EUR_TO_USD, plan: 'Essential Plus' },
      { maxDocs: 50000, monthlyUsd: 159 * EUR_TO_USD, plan: 'Advanced' },
      { maxDocs: 500000, monthlyUsd: 595 * EUR_TO_USD, overagePerDoc: 0.002, plan: 'Advanced Ultra' },
    ],
    sourceUrl: 'https://carbone.io/pricing.html',
    noteEn: 'EUR cloud tiers converted at 1.08 USD/EUR estimate; self-hosted Enterprise quoted separately.',
    noteZh: '云端方案以欧元标价（按 1.08 估算换算），私有部署需另行询价。',
  },
  'pdf-generator-api': {
    slug: 'pdf-generator-api',
    unit: 'per_page_credit',
    currency: 'USD',
    annualDiscount: 0.15,
    creditsPerPage: 0.2,
    tiers: [
      { maxDocs: 100, monthlyUsd: 0, plan: 'Sandbox' },
      { maxDocs: 2500, monthlyUsd: 59, overagePerDoc: 0.03, plan: 'Monthly' },
      { maxDocs: 10000, monthlyUsd: 149, overagePerDoc: 0.02, plan: 'Scale' },
      { maxDocs: 50000, monthlyUsd: 399, overagePerDoc: 0.01, plan: 'Enterprise' },
    ],
    sourceUrl: 'https://pdfgeneratorapi.com/pricing',
    noteEn: 'Credits scale by page count (roughly 1 credit per 1–5 pages).',
    noteZh: '按页数区块扣点（约每 1–5 页计 1 点数）。',
  },
  anvil: {
    slug: 'anvil',
    unit: 'per_credit_doc',
    currency: 'USD',
    annualDiscount: 0,
    freeCredits: 0,
    creditsPerDoc: 1,
    unitUsd: 0.1,
    sourceUrl: 'https://www.useanvil.com/pricing/',
    noteEn: 'Pay-as-you-go $0.10 per PDF fill/generation on Dashboard plan (optional Product Pack $425/mo adds white-label).',
    noteZh: 'Dashboard 方案按次 $0.10/份 PDF 生成或填充（可选 $425/月白标包）。',
  },
  'pdf-co': {
    slug: 'pdf-co',
    unit: 'per_page_credit',
    currency: 'USD',
    annualDiscount: 0.1,
    creditsPerPage: 1,
    tiers: [
      { maxDocs: 1000, monthlyUsd: 8.99, plan: 'Basic' },
      { maxDocs: 5000, monthlyUsd: 22.49, plan: 'Personal' },
      { maxDocs: 15000, monthlyUsd: 44.99, plan: 'Business 1' },
      { maxDocs: 480000, monthlyUsd: 270, overagePerDoc: 0.001, plan: 'Business 3' },
    ],
    sourceUrl: 'https://pdf.co/pricing',
    noteEn: 'Estimate assumes 1 credit per page; OCR and complex HTML tasks burn more credits per page.',
    noteZh: '估算按每页 1 点数计算；涉及 OCR 或复杂 HTML 时单页点数更高。',
  },
  'adobe-pdf-services': {
    slug: 'adobe-pdf-services',
    unit: 'per_credit_doc',
    currency: 'USD',
    annualDiscount: 0,
    freeCredits: 500,
    creditsPerDoc: 1,
    unitUsd: 0.05,
    sourceUrl: 'https://developer.adobe.com/document-services/pricing/',
    noteEn: '500 free Document Transactions/mo; additional volume modeled at $0.05/tx estimate (enterprise quotes vary).',
    noteZh: '每月含 500 次免费文档事务，超额暂按 $0.05/次估算，大客户需向 Adobe 询价。',
  },
  bannerbear: {
    slug: 'bannerbear',
    unit: 'per_doc_tier',
    currency: 'USD',
    annualDiscount: 0.15,
    tiers: [
      { maxDocs: 30, monthlyUsd: 0, plan: 'Trial' },
      { maxDocs: 1000, monthlyUsd: 49, plan: 'Automate' },
      { maxDocs: 10000, monthlyUsd: 149, plan: 'Scale' },
      { maxDocs: 50000, monthlyUsd: 299, overagePerDoc: 0.008, plan: 'Enterprise' },
    ],
    sourceUrl: 'https://www.bannerbear.com/pricing/',
    noteEn: 'Standard renders use 1 credit; multi-page PDFs or video add extra credit multipliers.',
    noteZh: '标准图片耗 1 点数；多页 PDF 或视频生成会乘以额外系数。',
  },
  urlbox: {
    slug: 'urlbox',
    unit: 'per_doc_tier',
    currency: 'USD',
    annualDiscount: 0.2,
    tiers: [
      { maxDocs: 2000, monthlyUsd: 19, plan: 'Lo-Fi' },
      { maxDocs: 10000, monthlyUsd: 49, plan: 'Hi-Fi' },
      { maxDocs: 30000, monthlyUsd: 129, overagePerDoc: 0.006, plan: 'Ultra' },
    ],
    sourceUrl: 'https://urlbox.com/pricing',
    noteEn: 'Handles URL/HTML screenshots and PDF captures; annual plans discount ~20%.',
    noteZh: '支持网址截图与 PDF 渲染，年付约优惠 20%。',
  },
  princexml: {
    slug: 'princexml',
    unit: 'per_server_license',
    currency: 'USD',
    annualDiscount: 0,
    perServerOneTime: 3800,
    maintenanceRate: 0.2,
    annualSiteUsd: 2000,
    sourceUrl: 'https://www.princexml.com/purchase/',
    noteEn: 'Commercial license: $3,800 one-time per server (Year 1 upgrades included, ~20%/yr renewal modeled for Years 2–3).',
    noteZh: '商业授权：$3,800/服务器一次买断（含首年升级，次年起暂按 20%/年续费估算）。',
  },
  pdfreactor: {
    slug: 'pdfreactor',
    unit: 'per_server_license',
    currency: 'USD',
    annualDiscount: 0,
    perServerOneTime: 2990,
    maintenanceRate: 0.2,
    sourceUrl: 'https://www.pdfreactor.com',
    noteEn: 'Commercial server licensing starting near $2,990/server; request vendor quote for cluster terms.',
    noteZh: '商业服务器授权起步约 $2,990/台，多节点集群需向厂商询价。',
  },
  ironpdf: {
    slug: 'ironpdf',
    unit: 'per_dev_license',
    currency: 'USD',
    annualDiscount: 0,
    maintenanceRate: 0.35,
    devBundles: [
      { maxDevs: 1, firstYearUsd: 749, plan: 'Lite (1 dev)' },
      { maxDevs: 3, firstYearUsd: 1499, plan: 'Plus (3 devs)' },
      { maxDevs: 10, firstYearUsd: 2999, plan: 'Professional (10 devs)' },
      { maxDevs: 100, firstYearUsd: 5999, plan: 'Unlimited' },
    ],
    sourceUrl: 'https://ironpdf.com/licensing/',
    noteEn: 'Perpetual developer licenses ($749 Lite / $1,499 Plus / $2,999 Pro); optional annual update renewal estimated at 35%.',
    noteZh: '永久开发者授权（Lite $749 / Plus $1,499 / Pro $2,999）；可选年度更新续费暂按 35% 估算。',
  },
  'aspose-pdf': {
    slug: 'aspose-pdf',
    unit: 'per_dev_license',
    currency: 'USD',
    annualDiscount: 0,
    perDevFirstYear: 1199,
    maintenanceRate: 0.5,
    sourceUrl: 'https://purchase.aspose.com/pricing/pdf/family',
    noteEn: 'Base developer license $1,199 per dev; SaaS redistribution requires OEM quote.',
    noteZh: '基础单开发者授权 $1,199 起，若随对外 SaaS 分发需申请 OEM 报价。',
  },
  questpdf: {
    slug: 'questpdf',
    unit: 'revenue_cliff_sdk',
    currency: 'USD',
    annualDiscount: 0,
    revenueCliffUsd: 1_000_000,
    perDevFirstYear: 999,
    maintenanceRate: 1.0,
    sourceUrl: 'https://www.questpdf.com/pricing.html',
    noteEn: 'Free Community license under $1M annual company gross revenue; paid commercial seat required at $1M+.',
    noteZh: '公司年总营收低于 100 万美元可免费商用；超过 100 万美元必须购买商业席位授权。',
  },
  gotenberg: {
    slug: 'gotenberg',
    unit: 'oss_compute',
    currency: 'USD',
    annualDiscount: 0,
    baseComputeUsd: 24,
    extraServerComputeUsd: 24,
    opsFactor: 1.0,
    sourceUrl: 'https://github.com/gotenberg/gotenberg',
    noteEn: 'MIT Docker API wrapping Chromium + LibreOffice. Zero license fee; models container RAM plus your optional ops hours.',
    noteZh: 'MIT 开源容器接口（集成 Chromium 与 LibreOffice）。零软件授权费，估算含容器租金与可选运维工时。',
  },
  weasyprint: {
    slug: 'weasyprint',
    unit: 'oss_compute',
    currency: 'USD',
    annualDiscount: 0,
    baseComputeUsd: 14,
    extraServerComputeUsd: 14,
    opsFactor: 0.75,
    sourceUrl: 'https://github.com/Kozea/WeasyPrint',
    noteEn: 'BSD Python CSS Paged Media library. Lighter RAM footprint than headless Chromium.',
    noteZh: 'BSD 开源 Python 排版库，内存占用明显低于无头 Chromium。',
  },
  typst: {
    slug: 'typst',
    unit: 'oss_compute',
    currency: 'USD',
    annualDiscount: 0,
    baseComputeUsd: 10,
    extraServerComputeUsd: 10,
    opsFactor: 0.65,
    sourceUrl: 'https://typst.app/pricing/',
    noteEn: 'Apache-2.0 compiled Rust typesetter with very fast multi-page render speed and small memory use.',
    noteZh: 'Apache-2.0 开源 Rust 排版引擎，多页渲染极快且内存开销极低。',
  },
  puppeteer: {
    slug: 'puppeteer',
    unit: 'oss_compute',
    currency: 'USD',
    annualDiscount: 0,
    baseComputeUsd: 28,
    extraServerComputeUsd: 28,
    opsFactor: 1.15,
    sourceUrl: 'https://github.com/puppeteer/puppeteer',
    noteEn: 'Direct Node.js Chromium automation. Free library; requires managing browser crashes, fonts, and sandboxing.',
    noteZh: '原生 Node.js 控制 Chromium。库本身免费，需自行维护崩溃回收、字体与沙盒安全。',
  },
  playwright: {
    slug: 'playwright',
    unit: 'oss_compute',
    currency: 'USD',
    annualDiscount: 0,
    baseComputeUsd: 28,
    extraServerComputeUsd: 28,
    opsFactor: 1.1,
    sourceUrl: 'https://github.com/microsoft/playwright',
    noteEn: 'Apache-2.0 browser automation framework. Similar memory overhead to Puppeteer in server containers.',
    noteZh: 'Apache-2.0 浏览器自动化库，服务器容器内存开销与 Puppeteer 接近。',
  },
  jsreport: {
    slug: 'jsreport',
    unit: 'oss_compute',
    currency: 'USD',
    annualDiscount: 0,
    baseComputeUsd: 22,
    extraServerComputeUsd: 22,
    opsFactor: 0.85,
    sourceUrl: 'https://jsreport.net/buy',
    noteEn: 'Free up to 5 templates self-hosted; enterprise commercial server licensing applies beyond free cap.',
    noteZh: '自托管 5 个模板以内免费；超出模板上限需购买商业服务器授权。',
  },
}
