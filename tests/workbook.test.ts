import assert from 'node:assert/strict'
import { test } from 'node:test'
import { unzipSync, strFromU8 } from 'fflate'
import { engines } from '../src/data/model'
import { samples } from '../src/data/buyer'
import { defaultScenario } from '../src/data/scenario'
import { buildWorkbook, serializeCsv } from '../src/worker/workbook'

test('buildWorkbook emits a valid 5-sheet OOXML xlsx archive with live formulas', () => {
  const bytes = buildWorkbook({ items: engines, scenario: defaultScenario, lang: 'en' })
  const zip = unzipSync(bytes)
  const expected = [
    '[Content_Types].xml',
    '_rels/.rels',
    'xl/workbook.xml',
    'xl/_rels/workbook.xml.rels',
    'xl/styles.xml',
    'xl/worksheets/sheet1.xml',
    'xl/worksheets/sheet2.xml',
    'xl/worksheets/sheet3.xml',
    'xl/worksheets/sheet4.xml',
    'xl/worksheets/sheet5.xml',
  ]
  for (const name of expected) {
    assert.ok(zip[name], `Missing ${name} inside xlsx`)
  }
  const tcoXml = strFromU8(zip['xl/worksheets/sheet2.xml'])
  assert.ok(tcoXml.includes('<f>ROUND(D2*12,2)</f>'), 'Missing Year 1 formula')
  assert.ok(tcoXml.includes('Inputs!$B$2'), 'Missing cross-sheet reference')
  const rfpXml = strFromU8(zip['xl/worksheets/sheet4.xml'])
  assert.ok(rfpXml.includes('<f>SUM(B2:B7)</f>'), 'Missing RFP total formula')
})

test('sample workbook includes exactly 8 rows in Sample Engines tab', () => {
  const bytes = buildWorkbook({ items: samples, scenario: defaultScenario, lang: 'zh', isSample: true })
  const zip = unzipSync(bytes)
  const allXml = strFromU8(zip['xl/worksheets/sheet3.xml'])
  const rowMatches = allXml.match(/<row r="/g) ?? []
  assert.equal(rowMatches.length, 9) // 1 header + 8 sample engines
})

test('serializeCsv prefixes UTF-8 BOM and neutralizes formula injection', () => {
  const csv = serializeCsv({
    items: [
      {
        ...engines[0],
        name: '=HYPERLINK("https://evil.test")',
      },
    ],
    scenario: defaultScenario,
    lang: 'en',
  })
  assert.ok(csv.startsWith('\uFEFF'))
  assert.ok(csv.includes("'=HYPERLINK("))
})
