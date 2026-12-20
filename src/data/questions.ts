export interface GuideMeta {
  id: string
  slug: string
  titleEn: string
  titleZh: string
  summaryEn: string
  summaryZh: string
  readMins: number
  updated: string
}

export const guideMetas: GuideMeta[] = [
  {
    id: 'html-to-pdf-pricing-cliffs',
    slug: 'html-to-pdf-pricing-cliffs',
    titleEn: 'How Do HTML-to-PDF API Pricing Tiers Break Down from 1,000 to 100,000 Documents per Month?',
    titleZh: '月生成 1,000 到 100,000 份时，HTML 转 PDF 接口是如何分档跳价的？',
    summaryEn: 'Real published pricing brackets, per-page credit traps, overage rates, and 36-month cost tables across major cloud PDF APIs.',
    summaryZh: '逐档拆解主流云端 PDF 接口的公开价目、按页扣点陷阱、超额单价与三年总成本对比表。',
    readMins: 9,
    updated: '2026-12-20',
  },
  {
    id: 'chromium-vs-paged-media-engines',
    slug: 'chromium-vs-paged-media-engines',
    titleEn: 'Should Your Team Choose Chromium (Gotenberg/Puppeteer) or Dedicated Paged-Media Engines (PrinceXML/WeasyPrint)?',
    titleZh: '团队该选 Chromium 渲染（Gotenberg/Puppeteer）还是专用分页引擎（PrinceXML/WeasyPrint）？',
    summaryEn: 'CSS Paged Media support, multi-page table headers, footnotes, memory footprint, and print-grade layout trade-offs.',
    summaryZh: '横向对比分页规范支持、跨页表头重复、脚注目录、容器内存开销与长期排版稳定性。',
    readMins: 9,
    updated: '2026-12-20',
  },
  {
    id: 'self-hosted-vs-cloud-pdf-tco',
    slug: 'self-hosted-vs-cloud-pdf-tco',
    titleEn: 'When Does Self-Hosting Gotenberg, WeasyPrint, or Typst Actually Beat Cloud PDF APIs on 3-Year Total Cost?',
    titleZh: '自托管 Gotenberg、WeasyPrint 或 Typst 在三年总成本上什么时候真正比云端 API 划算？',
    summaryEn: 'Includes container compute, font maintenance, high-availability redundancy, and realistic engineering ops-hour break-even tables.',
    summaryZh: '纳入容器租金、字体与安全维护、双节点高可用以及真实工程运维工时的回本周期测算。',
    readMins: 10,
    updated: '2026-12-20',
  },
  {
    id: 'commercial-pdf-sdk-licensing',
    slug: 'commercial-pdf-sdk-licensing',
    titleEn: 'How Do Per-Developer, Per-Server, and Revenue-Tier PDF SDK Licenses Compare (IronPDF, PrinceXML, Aspose, QuestPDF, iText)?',
    titleZh: '按开发者、按服务器与按年营收门槛授权的商用 PDF SDK 该怎么比较？',
    summaryEn: 'Detailed comparison of perpetual keys, annual upgrade renewals, OEM SaaS redistribution clauses, and the $1M QuestPDF revenue cliff.',
    summaryZh: '对比永久授权、次年升级续费、SaaS 对外分发条款与 QuestPDF 百万美元营收阈值。',
    readMins: 10,
    updated: '2026-12-20',
  },
  {
    id: 'accessible-pdf-ua-archival-pdf-a',
    slug: 'accessible-pdf-ua-archival-pdf-a',
    titleEn: 'What Do PDF/UA Accessibility and PDF/A Archival Requirements Actually Change in Your Document Pipeline?',
    titleZh: 'PDF/UA 无障碍与 PDF/A 长期归档要求会给你的文档生成流程带来哪些实际改变？',
    summaryEn: 'Practical procurement checklist covering tagged PDF reading order, font embedding, color profiles, veraPDF validation, and QA sign-off.',
    summaryZh: '覆盖结构标签阅读顺序、字体嵌入、色彩配置、veraPDF 自动校验与上线前人工核验清单。',
    readMins: 9,
    updated: '2026-12-20',
  },
]

export const faqHome = [
  {
    qEn: 'Are all prices on PDF Kestrel real published vendor figures?',
    aEn: 'Calculated estimates come from public vendor pricing pages checked on 2026-12-20. Non-USD tiers (such as EUR on PDFMonkey and Carbone) use a 1.08 USD/EUR estimate. Always confirm final terms on a written vendor quote.',
    qZh: 'PDF Kestrel 上的价格都来自厂商公开页面吗？',
    aZh: '所有参与试算的金额均依据 2026-12-20 核对的厂商公开价目表。欧元计价产品按 1.08 美元估算换算，正式预算请以厂商书面报价为准。',
  },
  {
    qEn: 'Why include engineering ops hours in self-hosted open-source estimates?',
    aEn: 'Open-source engines like Gotenberg, WeasyPrint, and Typst carry zero software license fee, but running fonts, security patches, and browser sandboxes still takes server RAM and staff hours. You can set ops hours to 0 for compute-only figures.',
    qZh: '为什么开源自托管引擎的估算默认包含运维工时？',
    aZh: 'Gotenberg、WeasyPrint、Typst 本身免软件授权费，但字体维护、安全补丁和容器故障回收仍消耗人力。你也可以将运维工时设为 0，仅查看纯服务器租金。',
  },
  {
    qEn: 'What does the $19 Pro Workbook include that the free page does not?',
    aEn: 'The live calculator, 4-engine comparison, and an 8-row sample Excel file are free. The $19 one-time Pro Workbook downloads all 142 verified engines with live 12-month and 36-month Excel formulas, PDF/A & PDF/UA checklist, weighted RFP scorecard, and cloud-saved budget scenarios.',
    qZh: '$19 一次性购买的 Pro 工作簿比免费版多什么？',
    aZh: '网页试算、4 款对比和 8 行样表全部免费。$19 买断解锁全部 142 款核验引擎的完整可编辑 Excel 工作簿（含 12/36 个月动态公式、PDF/A 与 PDF/UA 核对表、加权 RFP 评分表）以及云端保存预算方案。',
  },
  {
    qEn: 'Does paying $49 for Featured Review alter prices or rankings?',
    aEn: 'No. Vendor priority review ($49 one-time) covers a 48-hour editorial check, verified badge, permanent dofollow link, and a 30-day labeled Sponsored slot. It never changes objective TCO math or ranking order, and is refunded if declined.',
    qZh: '厂商支付 $49 认证推广会影响价格计算或客观排序吗？',
    aZh: '不会。$49 一次性费用仅用于 48 小时人工审核、认证徽章、永久 dofollow 外链及 30 天明确标注 Sponsored 的推广位，绝不影响成本算式与客观排序；未通过审核全额退款。',
  },
  {
    qEn: 'Can PDF Kestrel certify PDF/UA or PDF/A legal compliance?',
    aEn: 'No. This directory compares published engine capabilities for procurement research only. Your QA team must validate real generated sample documents using tools like veraPDF or PAC before shipping regulated outputs.',
    qZh: 'PDF Kestrel 能认证我的文件符合 PDF/UA 或 PDF/A 法定要求吗？',
    aZh: '不能。本站仅汇总厂商公开资料供采购选型参考，正式交付前必须由团队使用 veraPDF 等检测工具核验真实样张。',
  },
]

export interface GuideDoc {
  id: string
  title: string
  subtitle: string
  updated: string
  readMins: number
  sections: {
    heading: string
    paragraphs: string[]
    table?: { headers: string[]; rows: string[][] }
    caseBox?: { title: string; points: string[] }
  }[]
  faqs: { q: string; a: string }[]
  sources: { label: string; url: string }[]
}

export async function loadGuide(id: string, lang: 'en' | 'zh'): Promise<GuideDoc | null> {
  switch (id) {
    case 'html-to-pdf-pricing-cliffs':
      return lang === 'zh'
        ? (await import('./guides/html-to-pdf-pricing-cliffs-zh')).guide
        : (await import('./guides/html-to-pdf-pricing-cliffs-en')).guide
    case 'chromium-vs-paged-media-engines':
      return lang === 'zh'
        ? (await import('./guides/chromium-vs-paged-media-engines-zh')).guide
        : (await import('./guides/chromium-vs-paged-media-engines-en')).guide
    case 'self-hosted-vs-cloud-pdf-tco':
      return lang === 'zh'
        ? (await import('./guides/self-hosted-vs-cloud-pdf-tco-zh')).guide
        : (await import('./guides/self-hosted-vs-cloud-pdf-tco-en')).guide
    case 'commercial-pdf-sdk-licensing':
      return lang === 'zh'
        ? (await import('./guides/commercial-pdf-sdk-licensing-zh')).guide
        : (await import('./guides/commercial-pdf-sdk-licensing-en')).guide
    case 'accessible-pdf-ua-archival-pdf-a':
      return lang === 'zh'
        ? (await import('./guides/accessible-pdf-ua-archival-pdf-a-zh')).guide
        : (await import('./guides/accessible-pdf-ua-archival-pdf-a-en')).guide
    default:
      return null
  }
}
