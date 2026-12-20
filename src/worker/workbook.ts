import { categoryLabels, type Engine } from '../data/model'
import { estimateEngine } from '../data/cost'
import { engineRates } from '../data/rates'
import type { Scenario } from '../data/scenario'
import { packageXlsx, type Cell, type Sheet } from './xlsx'

export interface ExportOptions {
  items: Engine[]
  scenario: Scenario
  lang: 'en' | 'zh'
  isSample?: boolean
}

function csvEscape(v: string | number | boolean | null): string {
  const raw = v === null || v === undefined ? '' : String(v)
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
  if (/[",\n\r]/.test(safe)) return `"${safe.replaceAll('"', '""')}"`
  return safe
}

export function buildRecords(opts: ExportOptions) {
  return opts.items.map((item) => {
    const est = estimateEngine(item, opts.scenario)
    return {
      slug: item.slug,
      name: item.name,
      category: categoryLabels[item.category][opts.lang],
      deploy: item.deploy,
      engineCore: item.engine,
      pricingModel: item.pricingModel,
      priceBasis: est ? 'calculated' : item.priceBasis,
      planLabel: est?.planLabel ?? (item.priceBasis === 'quote' ? 'Quote only' : item.startUsd !== null ? `From $${item.startUsd}/${item.startUnit}` : 'OSS'),
      monthlyUsd: est?.monthlyUsd ?? null,
      year1Usd: est?.year1Usd ?? null,
      year3Usd: est?.year3Usd ?? null,
      per1kUsd: est?.perThousandUsd ?? null,
      pdfA: item.pdfA,
      pdfUA: item.pdfUA,
      soc2: item.soc2,
      oss: item.oss,
      country: item.country,
      officialUrl: item.url,
      pricingUrl: item.priceUrl,
      verified: item.verified,
      cliffNote: est?.cliffWarning ?? '',
    }
  })
}

export function serializeCsv(opts: ExportOptions): string {
  const rows = buildRecords(opts)
  const headers = [
    'Name',
    'Category',
    'Deploy',
    'Core',
    'Basis',
    'Plan',
    'Monthly USD (Est.)',
    'Year 1 USD (Est.)',
    'Year 3 USD (Est.)',
    'USD per 1k PDFs',
    'PDF/A',
    'PDF/UA',
    'SOC 2',
    'OSS',
    'Country',
    'Official URL',
    'Pricing URL',
    'Verified',
    'Pricing Note',
  ]
  const lines = [headers.join(',')]
  for (const r of rows) {
    lines.push(
      [
        r.name,
        r.category,
        r.deploy,
        r.engineCore,
        r.priceBasis,
        r.planLabel,
        r.monthlyUsd,
        r.year1Usd,
        r.year3Usd,
        r.per1kUsd,
        r.pdfA ? 'Yes' : 'No',
        r.pdfUA ? 'Yes' : 'No',
        r.soc2 ? 'Yes' : 'No',
        r.oss ? 'Yes' : 'No',
        r.country,
        r.officialUrl,
        r.pricingUrl,
        r.verified,
        r.cliffNote,
      ]
        .map(csvEscape)
        .join(','),
    )
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n'
}

export function buildWorkbook(opts: ExportOptions): Uint8Array {
  const s = opts.scenario
  const zh = opts.lang === 'zh'
  const recs = buildRecords(opts)

  const inputsSheet: Sheet = {
    name: zh ? '输入假设' : 'Inputs',
    labels: zh ? ['参数', '数值', '说明'] : ['Parameter', 'Value', 'Notes'],
    widths: [30, 18, 56],
    noFilter: true,
    editable: (x, y) => x === 1 && y >= 1 && y <= 7,
    rowHeight: 28,
    rows: [
      [zh ? '每月 PDF 份数' : 'PDFs per month', s.pdfsPerMonth, zh ? '修改此处自动重算后表估算' : 'Edit to model your monthly invoice/report volume'],
      [zh ? '平均页数 / 份' : 'Avg pages per PDF', s.pagesPerPdf, zh ? '影响按页扣点接口费用' : 'Impacts page-credit APIs such as PDF.co and PDF Generator API'],
      [zh ? '开发人数' : 'Developers', s.developers, zh ? '影响按开发者授权 SDK（IronPDF/Aspose/QuestPDF）' : 'Impacts developer-seat SDK licenses'],
      [zh ? '部署服务器数' : 'Servers / nodes', s.servers, zh ? '影响按服务器授权与自托管容器数' : 'Impacts per-server licenses and container count'],
      [zh ? '每月运维工时' : 'Ops hours / month', s.opsHoursPerMonth, zh ? '用于开源自托管与私有部署估算' : 'Engineering upkeep allowance for self-hosted engines'],
      [zh ? '工程时薪 (USD)' : 'Ops hourly rate ($)', s.opsHourlyUsd, zh ? '可设为 0 仅看纯算力成本' : 'Set to 0 for compute-only figures'],
      [zh ? '年营收 ≥ 100 万美元 (1/0)' : 'Revenue >= $1M (1/0)', s.revenueAtLeast1M ? 1 : 0, zh ? '触发 QuestPDF 商业授权阈值' : 'Triggers QuestPDF commercial license tier'],
      [zh ? '免责声明' : 'Disclaimer', 'USD Est.', zh ? '公开价目估算，正式合同以厂商书面报价为准；合规需用真实样张核验' : 'Estimates from public pages; vendor quotes govern; verify PDF/A & PDF/UA on real samples'],
    ],
  }

  const tcoRows: Cell[][] = recs
    .filter((r) => r.monthlyUsd !== null)
    .sort((a, b) => (a.year1Usd ?? 0) - (b.year1Usd ?? 0))
    .map((r, idx) => {
      const rowNum = idx + 2
      const monthly = r.monthlyUsd ?? 0
      const y1 = r.year1Usd ?? 0
      const y3 = r.year3Usd ?? 0
      return [
        r.name,
        r.category,
        r.planLabel,
        monthly,
        { formula: `ROUND(D${rowNum}*12,2)`, value: y1 },
        { formula: `ROUND(D${rowNum}*36,2)`, value: y3 },
        { formula: `IF(Inputs!$B$2>0,ROUND((D${rowNum}/Inputs!$B$2)*1000,2),0)`, value: r.per1kUsd ?? 0 },
        r.pdfA ? 'Yes' : 'No',
        r.pdfUA ? 'Yes' : 'No',
        r.cliffNote,
        r.pricingUrl,
      ]
    })

  const tcoSheet: Sheet = {
    name: zh ? '总成本测算' : 'TCO Model',
    labels: zh
      ? ['引擎', '分类', '对应档位', '月估 (USD)', '首年 (USD)', '三年 (USD)', '千份单价 ($)', 'PDF/A', 'PDF/UA', '计费提醒', '官方价目']
      : ['Engine', 'Category', 'Matched Tier', 'Monthly USD', 'Year 1 USD', 'Year 3 USD', '$/1k PDFs', 'PDF/A', 'PDF/UA', 'Pricing Note', 'Source URL'],
    widths: [22, 20, 22, 14, 14, 14, 13, 8, 8, 42, 34],
    money: [3, 4, 5, 6],
    rowHeight: 34,
    rows: tcoRows,
  }

  const allSheet: Sheet = {
    name: zh ? (opts.isSample ? '样表目录' : '全部引擎') : opts.isSample ? 'Sample Engines' : 'All Engines',
    labels: zh
      ? ['名称', '分类', '部署方式', '渲染内核', '收费模式', '参考起步价', 'PDF/A', 'PDF/UA', 'SOC 2', '开源', '国家', '官网', '核验日期']
      : ['Name', 'Category', 'Deploy', 'Core', 'Pricing Model', 'Start Price', 'PDF/A', 'PDF/UA', 'SOC 2', 'OSS', 'Country', 'Website', 'Verified'],
    widths: [24, 22, 14, 14, 14, 18, 8, 8, 8, 8, 8, 34, 12],
    rowHeight: 28,
    rows: recs.map((r) => [
      r.name,
      r.category,
      r.deploy,
      r.engineCore,
      r.pricingModel,
      r.planLabel,
      r.pdfA ? 'Yes' : 'No',
      r.pdfUA ? 'Yes' : 'No',
      r.soc2 ? 'Yes' : 'No',
      r.oss ? 'Yes' : 'No',
      r.country,
      r.officialUrl,
      r.verified,
    ]),
  }

  const rfpSheet: Sheet = {
    name: zh ? 'RFP 评分表' : 'RFP Scorecard',
    labels: zh
      ? ['评估维度', '权重 (%)', '候选 A (1-5)', '候选 B (1-5)', '候选 A 加权分', '候选 B 加权分']
      : ['Criterion', 'Weight (%)', 'Option A (1-5)', 'Option B (1-5)', 'A Weighted', 'B Weighted'],
    widths: [32, 12, 15, 15, 15, 15],
    inputs: [1, 2, 3],
    noFilter: true,
    rowHeight: 28,
    rows: [
      [zh ? '分页排版还原度与字体支持' : 'Pagination & custom font fidelity', 25, 4, 3, { formula: 'B2*C2/100', value: 1 }, { formula: 'B2*D2/100', value: 0.75 }],
      [zh ? '3 年总成本与超额可预测性' : '3-year TCO & overage predictability', 25, 4, 4, { formula: 'B3*C3/100', value: 1 }, { formula: 'B3*D3/100', value: 1 }],
      [zh ? 'PDF/UA 无障碍与 PDF/A 归档' : 'PDF/UA & PDF/A compliance support', 15, 4, 3, { formula: 'B4*C4/100', value: 0.6 }, { formula: 'B4*D4/100', value: 0.45 }],
      [zh ? '安全认证与数据驻留地' : 'Security posture & data residency', 15, 4, 4, { formula: 'B5*C5/100', value: 0.6 }, { formula: 'B5*D5/100', value: 0.6 }],
      [zh ? '模板维护效率与 API 稳定性' : 'Template authoring & API reliability', 10, 4, 3, { formula: 'B6*C6/100', value: 0.4 }, { formula: 'B6*D6/100', value: 0.3 }],
      [zh ? '并发性能与运维负担' : 'Latency, concurrency & ops burden', 10, 4, 4, { formula: 'B7*C7/100', value: 0.4 }, { formula: 'B7*D7/100', value: 0.4 }],
      [zh ? '总分' : 'Total', { formula: 'SUM(B2:B7)', value: 100 }, null, null, { formula: 'SUM(E2:E7)', value: 4 }, { formula: 'SUM(F2:F7)', value: 3.5 }],
    ],
  }

  const sourcesSheet: Sheet = {
    name: zh ? '价格出处' : 'Price Sources',
    labels: zh ? ['引擎', '计费类型', '来源链接', '说明'] : ['Engine', 'Billing Unit', 'Source URL', 'Notes'],
    widths: [22, 20, 42, 54],
    rowHeight: 34,
    rows: Object.values(engineRates).map((rate) => [
      rate.slug,
      rate.unit,
      rate.sourceUrl,
      zh ? rate.noteZh : rate.noteEn,
    ]),
  }

  return packageXlsx([inputsSheet, tcoSheet, allSheet, rfpSheet, sourcesSheet])
}
