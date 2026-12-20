import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
  p.setDefaultTimeout(12000)
  const click = (text) => p.getByText(text, { exact: true }).click()
  await p.goto(pathToFileURL('LuckyStudent.html').href)
  for (const name of ['Tin 21 - 24', 'Sử 21 - 24']) {
    await click(name.startsWith('Tin') ? 'Tạo lớp đầu tiên' : 'Tạo lớp')
    await p.getByPlaceholder('Ví dụ: 12A1').fill(name)
    await p.locator('textarea').fill(Array.from({ length: 35 }, (_, i) => 'Bạn ' + i).join('\n'))
    await click('Lưu lớp')
    await p.locator('.selectClass').getByText(name).waitFor()
  }
  await p.locator('.selectClass').click()
  await p.keyboard.press('ArrowUp')
  await p.keyboard.press('Enter')
  await p.locator('.selectClass').getByText('Tin 21 - 24').waitFor()
  await p.getByLabel('Lịch sử').click()
  await p.locator('dialog .field').click()
  await p.getByRole('option', { name: 'Sử 21 - 24' }).click()
  await p.locator('dialog .field').click()
  await p.keyboard.press('Escape')
  await p.locator('dialog .field').waitFor()
  await p.getByLabel('Đóng').click()
  await p.getByLabel('Cài đặt').click()
  await click('Có lặp')
  const slider = p.getByRole('slider')
  await slider.press('ArrowRight')
  assert.equal(await slider.inputValue(), '0.56')
  await p.getByLabel('Đóng').click()
  for (const colorScheme of ['light', 'dark']) {
    await p.emulateMedia({ colorScheme })
    for (const i of [5, 8]) {
      await p.locator('.card').nth(i).click()
      await p.locator('.stage').waitFor()
      assert.equal(await p.getByText('Có lặp', { exact: true }).getAttribute('aria-pressed'), 'true')
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
      if (i === 5) assert.equal(await p.locator('.courseMap .mount').count(), 35)
      if (i === 8) assert.equal(await p.locator('.pipFace').count(), 12)
      await p.getByLabel('Về trang chủ').click()
    }
  }
  console.log('Class switching, menu keyboard navigation, settings, light/dark mobile layouts passed')
} finally {
  await browser.close()
}

