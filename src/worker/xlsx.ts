import { zipSync, strToU8 } from 'fflate'

export type Value = string | number | null
export type Cell = Value | { formula: string; value: Value }
export type Sheet = {
  name: string
  labels: string[]
  widths: number[]
  rows: Cell[][]
  inputs?: number[]
  money?: number[]
  editable?: (x: number, y: number) => boolean
  noFilter?: boolean
  rowHeight?: number
  constraints?: string
}

export const xml = (s: string) =>
  s
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const pre = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const doc = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const rel = 'http://schemas.openxmlformats.org/package/2006/relationships'
const typ = 'application/vnd.openxmlformats-officedocument.spreadsheetml.'

export const col = (i: number) => {
  if (i < 0 || i > 25) throw new RangeError('Workbook column out of range')
  return String.fromCharCode(i + 65)
}

function buildSheet({
  labels,
  widths,
  rows,
  inputs = [],
  money = [],
  editable,
  noFilter,
  rowHeight = 42,
  constraints = '',
}: Sheet) {
  const last = col(labels.length - 1) + (rows.length + 1)
  const cols = widths
    .map((width, i) => `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`)
    .join('')
  const content = [labels, ...rows]
    .map((row, y) => {
      const cells = row
        .map((v, x) => {
          const isInput = y > 0 && (editable ? editable(x, y) : inputs.includes(x))
          const isMoney = y > 0 && money.includes(x)
          const style = y === 0 ? 1 : isInput ? (isMoney ? 5 : 3) : isMoney ? 4 : 2
          const attrs = `r="${col(x)}${y + 1}" s="${style}"`
          if (v === null) return `<c ${attrs}/>`
          if (typeof v === 'number') return `<c ${attrs}><v>${Number.isFinite(v) ? v : 0}</v></c>`
          if (typeof v === 'string') return `<c ${attrs} t="inlineStr"><is><t>${xml(v)}</t></is></c>`
          return `<c ${attrs}${typeof v.value !== 'number' ? ' t="str"' : ''}><f>${xml(v.formula)}</f><v>${xml(String(v.value ?? ''))}</v></c>`
        })
        .join('')
      return `<row r="${y + 1}" ht="${y === 0 ? 34 : rowHeight}" customHeight="1">${cells}</row>`
    })
    .join('')
  return (
    pre +
    `<worksheet xmlns="${ns}"><dimension ref="A1:${last}"/><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="1" topLeftCell="B2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${cols}</cols><sheetData>${content}</sheetData>${noFilter ? '' : '<autoFilter ref="A1:' + last + '"/>'}${constraints}</worksheet>`
  )
}

const xfs = [
  [0, 0, 0],
  [1, 2, 0],
  [0, 0, 0],
  [0, 3, 0],
  [0, 0, 4],
  [0, 3, 4],
]
  .map(
    ([font, fill, num]) =>
      `<xf numFmtId="${num}" fontId="${font}" fillId="${fill}" borderId="0" xfId="0" applyFont="1" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>`,
  )
  .join('')

// Lithograph claret header (#8B1E3F) and cool slate input cells (#ECECF2)
const styles =
  pre +
  `<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF8B1E3F"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFECECF2"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6">${xfs}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`

export function packageXlsx(sheets: Sheet[]): Uint8Array {
  const files: Record<string, Uint8Array> = {}
  const add = (key: string, s: string) => {
    files[key] = strToU8(s)
  }
  const map = (fn: (name: string, i: number) => string) =>
    sheets.map((s, i) => fn(xml(s.name), i + 1)).join('')
  const link = (id: number, type: string, to: string) =>
    `<Relationship Id="rId${id}" Type="${doc}/${type}" Target="${to}"/>`

  add(
    '_rels/.rels',
    pre + `<Relationships xmlns="${rel}">${link(1, 'officeDocument', 'xl/workbook.xml')}</Relationships>`,
  )
  add(
    'xl/workbook.xml',
    pre +
      `<workbook xmlns="${ns}" xmlns:r="${doc}"><sheets>${map((name, i) => `<sheet name="${name}" sheetId="${i}" r:id="rId${i}"/>`)}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
  )
  add(
    'xl/_rels/workbook.xml.rels',
    pre +
      `<Relationships xmlns="${rel}">${map((_, i) => link(i, 'worksheet', `worksheets/sheet${i}.xml`))}${link(sheets.length + 1, 'styles', 'styles.xml')}</Relationships>`,
  )
  add('xl/styles.xml', styles)
  sheets.forEach((s, i) => add(`xl/worksheets/sheet${i + 1}.xml`, buildSheet(s)))
  add(
    '[Content_Types].xml',
    pre +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${typ}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${typ}styles+xml"/>${map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${typ}worksheet+xml"/>`)}</Types>`,
  )
  return zipSync(files, { level: 4 })
}
