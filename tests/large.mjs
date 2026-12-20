import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.setDefaultTimeout(10000)
const errors = []
page.on('pageerror', (err) => errors.push(err))
page.on('dialog', (d) => d.accept())
const click = (s) => page.getByText(s, { exact: true }).click()
try {
  await page.goto(pathToFileURL('LuckyStudent.html').href)
  for (const size of [40, 100]) {
    await click(size === 40 ? 'Tạo lớp đầu tiên' : 'Tạo lớp')
    await page.getByPlaceholder('Ví dụ: 12A1').fill('Lớp ' + size)
    await page
      .locator('textarea')
      .fill(Array.from({ length: size }, (_, i) => 'Học sinh ' + i).join('\n'))
    await click('Lưu lớp')
    await page
      .locator('.selectClass')
      .getByText(size + ' học sinh')
      .waitFor()
    for (let i = 0; i < 9; i++) {
      await page.locator('.card').nth(i).click()
      await page.getByText('Còn lượt · ' + size).waitFor()
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
      if ([1, 3, 7].includes(i)) {
        assert.equal(await page.locator('.tiles button').count(), 20)
        await page.locator('.pager button').last().click()
        await page.getByLabel('Chọn 21', { exact: true }).waitFor()
      }
      if (i === 0) assert.equal(await page.locator('.wheel>div').count(), size)
      await page.getByLabel('Về trang chủ').click()
    }
    console.log('Layouts OK', size)
  }
  await click('Cài đặt')
  const dl = page.waitForEvent('download')
  await click('Sao lưu')
  const buffer = await readFile(await (await dl).path())
  assert.equal(JSON.parse(buffer).rooms.length, 2)
  await page.getByLabel('Đóng').click()
  await click('Quản lý lớp')
  await page.getByLabel('Xóa Lớp 100').click()
  await page.locator('.selectClass').getByText('40 học sinh').waitFor()
  await page.getByLabel('Đóng').click()
  await click('Cài đặt')
  await page
    .locator('#restore')
    .setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer })
  await page.locator('.selectClass').getByText('100 học sinh').waitFor()
  assert.deepEqual(errors, [])
  console.log('Restore OK')
} finally {
  await browser.close()
}
