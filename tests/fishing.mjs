import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, colorScheme: 'dark' })
  const errors = []
  p.on('pageerror', (e) => errors.push(e))
  p.setDefaultTimeout(16000)
  await p.goto(pathToFileURL('LuckyStudent.html').href)
  const click = (t) => p.getByText(t, { exact: true }).click()
  const snap = async (name) => {
    if (process.env.CAPTURE) await p.screenshot({ path: '.cache/' + name + '.png' })
  }
  await click('Tạo lớp đầu tiên')
  await p.getByPlaceholder('Ví dụ: 12A1').fill('Tin 21 - 24')
  await p.locator('textarea').fill(Array.from({ length: 35 }, (_, i) => 'Bạn ' + (i + 1)).join('\n'))
  await click('Lưu lớp')
  await click('Điểm danh vắng')
  await p.getByRole('checkbox').nth(1).check()
  await click('Áp dụng')
  await p.locator('.rollCall b').waitFor()
  await p.reload()
  await p.locator('.rollCall b').waitFor()
  await snap('home')
  const game = async (i) => {
    await p.locator('.card').nth(i).click()
    await p.locator('.stage').waitFor()
  }
  const home = async () => p.getByLabel('Về trang chủ').click()


 await game(4)
 await p.evaluate(()=>{
   const raf=window.requestAnimationFrame.bind(window)
   let virtual=performance.now()
   window.requestAnimationFrame=fn=>raf(()=>fn(virtual+=99))
 })
 for(const count of [0,1,2,3]){
   await p.evaluate(count=>{
     const native=crypto.getRandomValues.bind(crypto)
     let calls=0
     crypto.getRandomValues=a=>{
       if(++calls===2){a[0]=count;crypto.getRandomValues=native;return a}
       return native(a)
     }
     window.drops=0
     let previous=''
     const observer=new MutationObserver(()=>{
       const caption=document.querySelector('.catchCall')?.textContent
       if(caption!==previous&&caption?.startsWith('Tuột'))window.drops++
       previous=caption
       if(document.querySelector('.winner'))observer.disconnect()
     })
     observer.observe(document.querySelector('.stage'),{subtree:true,childList:true,characterData:true})
   },count)
   await click('Bắt đầu')
   await p.locator('.winner').waitFor({timeout:40000})
   assert.equal(await p.evaluate(()=>window.drops),count)
   assert.notEqual(await p.locator('.winner h2').innerText(),'STT 2')
   console.log(count,'drops passed')
   await click('Chơi tiếp')
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
