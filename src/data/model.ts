import rawCatalog from './catalog.json'

export const productId = 'pdf-kestrel-dir'
export const siteName = 'PDF Kestrel'
export const origin = 'https://pdfkestrel.windseed.app'
export const verified = '2026-12-20'
export const fee = {
  pro: 12,
  featured: 29,
} as const

export const categories = [
  'html-to-pdf-apis',
  'visual-template-apis',
  'docx-office-merge',
  'commercial-pdf-sdks',
  'oss-browser-containers',
  'code-typesetting-engines',
  'pdf-form-filling-apis',
  'accessible-archival-pdf',
  'document-conversion-apis',
  'report-bi-print-engines',
  'image-og-card-apis',
  'invoice-statement-engines',
] as const

export type Category = (typeof categories)[number]

export const modes = ['html', 'visual', 'office', 'code', 'form'] as const
export type Mode = (typeof modes)[number]

export const deploys = ['cloud', 'hybrid', 'self_hosted', 'sdk'] as const
export type Deploy = (typeof deploys)[number]

export const engineCores = ['chromium', 'prince', 'paged', 'office', 'typst', 'latex', 'webkit', 'custom'] as const
export type EngineCore = (typeof engineCores)[number]

export type PriceBasis = 'calculated' | 'starting' | 'oss' | 'quote'

export interface Engine {
  slug: string
  name: string
  category: Category
  mode: Mode
  url: string
  priceUrl: string
  deploy: Deploy
  engine: EngineCore
  pricingModel: 'freemium' | 'paid' | 'oss' | 'quote'
  priceBasis: PriceBasis
  startUsd: number | null
  startUnit: 'monthly' | 'yearly' | 'one_time' | 'usage' | 'oss' | 'quote'
  country: string
  pdfA: boolean
  pdfUA: boolean
  soc2: boolean
  oss: boolean
  githubRepo: string
  verified: string
  httpStatus: number
}

export const engines: Engine[] = rawCatalog as Engine[]

export const bySlug: Record<string, Engine> = Object.fromEntries(
  engines.map((item) => [item.slug, item]),
)

export function pickEngines(slugs: string[]): Engine[] {
  const seen = new Set<string>()
  const out: Engine[] = []
  for (const s of slugs) {
    const item = bySlug[s]
    if (item && !seen.has(s)) {
      seen.add(s)
      out.push(item)
    }
  }
  return out
}

export const categoryLabels: Record<Category, { en: string; zh: string }> = {
  'html-to-pdf-apis': { en: 'HTML-to-PDF APIs', zh: 'HTML 转 PDF 接口' },
  'visual-template-apis': { en: 'Visual Template APIs', zh: '可视化模板接口' },
  'docx-office-merge': { en: 'DOCX & Office Merge', zh: 'Word / Office 合成' },
  'commercial-pdf-sdks': { en: 'Commercial PDF SDKs', zh: '商用 PDF SDK' },
  'oss-browser-containers': { en: 'Headless & OSS', zh: '无头浏览器与开源' },
  'code-typesetting-engines': { en: 'Code, Typst & LaTeX', zh: '代码与 LaTeX 排版' },
  'pdf-form-filling-apis': { en: 'Form Filling & AcroForm', zh: '可填表 PDF 接口' },
  'accessible-archival-pdf': { en: 'PDF/UA & PDF/A', zh: '无障碍与长期归档' },
  'document-conversion-apis': { en: 'Document Conversion', zh: '多格式文档转换' },
  'report-bi-print-engines': { en: 'BI & Report Engines', zh: '报表与打印引擎' },
  'image-og-card-apis': { en: 'Image & Visual APIs', zh: '图片与视觉文档接口' },
  'invoice-statement-engines': { en: 'Invoices & Statements', zh: '发票与账单生成' },
}

export const modeLabels: Record<Mode, { en: string; zh: string }> = {
  html: { en: 'HTML / CSS', zh: 'HTML / CSS' },
  visual: { en: 'Visual editor', zh: '可视化模板' },
  office: { en: 'DOCX / Office', zh: 'Word / Office' },
  code: { en: 'Code / Typst / LaTeX', zh: '代码 / Typst / LaTeX' },
  form: { en: 'PDF Form Fill', zh: 'PDF 表单填充' },
}
