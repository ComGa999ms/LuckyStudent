import {retryClaw} from './retry.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import JSZip from 'jszip'
import { pathToFileURL } from 'node:url'
const zip = new JSZip()
zip.file(
  'xl/workbook.xml',
  '<workbook xmlns:r="urn:r"><sheets><sheet name="Lớp 12" r:id="a"/></sheets></workbook>',
)
zip.file(
  'xl/_rels/workbook.xml.rels',
  '<Relationships><Relationship Id="a" Target="worksheets/sheet1.xml"/></Relationships>',
)
const names = [
  'Họ và tên',
  'Nguyễn An',
  'Nguyễn An',
  ...Array.from({ length: 33 }, (_, i) => 'Học sinh ' + (i + 3)),
]
zip.file(
  'xl/worksheets/sheet1.xml',
  '<worksheet><sheetData>' +
    names
      .map((v, i) => '<row><c t="inlineStr" r="C' + (i + 3) + '"><is><t>' + v + '</t></is></c></row>')
      .join('') +
    '</sheetData></worksheet>',
)
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
page.setDefaultTimeout(32000)
const errors = []
page.on('pageerror', (e) => {
  errors.push(e)
  console.error(e)
})
page.on('dialog', async (d) => {
  console.log(d.message())
  await d.accept()
})
const text = (t) => page.getByText(t, { exact: true })
const click = (t) => text(t).click()
try {
  await page.goto(pathToFileURL('LuckyStudent.html').href)
  await click('Tạo lớp đầu tiên')
  await page.getByPlaceholder('Ví dụ: 12A1').fill('12A1')
  await page.locator('input[type=file]').setInputFiles({
    name: 'test.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: await zip.generateAsync({ type: 'nodebuffer' }),
  })
  await click('Xác nhận danh sách')
  await click('Lưu lớp')
  await page.locator('.selectClass').waitFor()
  await page.reload()
  await page.locator('.card').first().click()
  const nick = page.getByPlaceholder('Biệt danh')
  await nick.first().fill('Bắp')
  await nick.last().fill('Mít')
  assert.equal(await nick.count(), 2)
  await click('Lưu và tiếp tục')
  await click('Điểm danh vắng')
  await page.getByRole('checkbox').first().check()
  await click('Áp dụng')
  await text('Còn lượt · 34').waitFor()
  await click('Bắt đầu')
  await click('Hủy lượt')
  await text('Còn lượt · 34').waitFor()
  const winners = new Set()
  for (let i = 0; i < 9; i++) {
    if (i) await page.locator('.card').nth(i).click()
    await text('Còn lượt · ' + (34 - i)).waitFor()
    if ([1, 3, 7].includes(i)) await page.locator('.arcadeButtons button').first().click()
    else await click('Bắt đầu')
    if([1,2,5,7].includes(i)) await click('Tua tới kết quả')
    if(i===3)await retryClaw(page)
    await page.locator('.winner').waitFor()
    const name = await page.locator('.winner strong').innerText()
    assert.notEqual(name, 'Nguyễn An (Bắp)')
    winners.add(name)
    console.log('Game', i + 1, 'ok')
    await click('Về trang chủ')
  }
  assert.equal(winners.size, 9)
  await page.reload()
  await click('Lịch sử')
  await page.locator('.history').first().waitFor()
  assert.equal(await page.locator('.history').count(), 9)
  assert.equal(errors.length, 0)
  console.log('Passed')
} catch (e) {
  console.log((await page.locator('body').innerText()).slice(0, 600))
  throw e
} finally {
  await browser.close()
}

