import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ colorScheme: 'light', viewport: { width: 1366, height: 768 } })
  page.setDefaultTimeout(6000)
  const toggle = page.getByRole('button', { name: /^Giao diện/ })
  const expectTheme = (name) => page.waitForSelector('html[data-theme="' + name + '"]')
  const select = async (name) => {
    await toggle.click()
    await page.getByRole('button', { name, exact: true }).click()
  }
  await page.goto(pathToFileURL('LuckyStudent.html').href)
  await expectTheme('light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expectTheme('dark')
  await toggle.click()
  await page.keyboard.press('Escape')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  await select('Sáng')
  await expectTheme('light')
  await page.reload()
  await expectTheme('light')
  await select('Tối')
  await page.emulateMedia({ colorScheme: 'light' })
  await page.reload()
  await expectTheme('dark')
  await toggle.click()
  await page.getByText('Chọn trò chơi').click()
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 768 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  }
  await page.getByText('Tạo lớp đầu tiên').click()
  await page.getByPlaceholder('Ví dụ: 12A1').fill('12A1')
  await page.locator('textarea').fill('Nguyễn An\nTrần Bình')
  await page.getByText('Lưu lớp').click()
  await page.locator('.selectClass').waitFor()
  await page.locator('.card').first().click()
  await page.locator('.wheel').waitFor()
  await expectTheme('dark')
  await select('Theo hệ thống')
  await expectTheme('light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expectTheme('dark')
  await page.getByLabel('Về trang chủ').click()
  await expectTheme('dark')
  console.log('Themes, persistence, live system changes and game switching passed')
} finally {
  await browser.close()
}
