import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(12000)
  const click = text => page.getByText(text, {exact:true}).click()
  const track = page.locator('audio')
  const playing = () => page.waitForFunction(() => {
    const el = document.querySelector('audio')
    return el && !el.paused && el.currentTime > .1
  })
  const paused = async () => assert.equal(await track.evaluate(el => el.paused), true)
  await page.goto(pathToFileURL('LuckyStudent.html').href)
  await playing()
  assert.equal(await track.count(), 1)
  await track.evaluate(el => {
    window.initialTrack = el
    el.currentTime = el.duration - .25
  })
  await page.waitForFunction(() => window.initialTrack.currentTime < 2)
  await playing()
  await click('Tạo lớp đầu tiên')
  await page.getByPlaceholder('Ví dụ: 12A1').fill('12A')
  await page.locator('textarea').fill('An\nBình')
  await click('Lưu lớp')
  await page.locator('.selectClass').waitFor()
  await page.locator('.card').first().click()
  await track.waitFor({state:'attached'})
  const src = await track.getAttribute('src')
  assert.deepEqual(Buffer.from(src.split(',')[1], 'base64'), await readFile('nhac-xo-so.mp3'))
  await playing()
  await click('Bắt đầu')
  await playing()
  console.log(await track.evaluate(el=>({duration:el.duration,volume:el.volume})))
  await page.getByLabel('Âm thanh').click()
  await paused()
  await page.getByLabel('Âm thanh').click()
  await playing()
  await click('Hủy lượt')
  await playing()
  await page.getByLabel('Về trang chủ').click()
  await page.locator('.card').nth(1).click()
  await page.locator('.tiles button').first().click()
  await playing()
  await page.getByText('Tua tới kết quả').click()
  await page.locator('.winner').waitFor()
  await playing()
  assert.equal(await track.evaluate(el => el === window.initialTrack), true)
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (!navigator.userActivation.hasBeenActive) return Promise.reject(new DOMException('Blocked', 'NotAllowedError'))
      return play.call(this)
    }
  })
  await page.reload()
  await page.locator('.selectClass').waitFor()
  await paused()
  await page.getByLabel('Cài đặt').click()
  await playing()
  await page.getByText('Âm thanh',{exact:true}).click()
  await paused()
  await page.reload()
  await page.getByLabel('Cài đặt').click()
  await paused()
  console.log('Autoplay, loop, navigation, cancel, result, gesture fallback and saved mute passed')
} finally {
  await browser.close()
}


