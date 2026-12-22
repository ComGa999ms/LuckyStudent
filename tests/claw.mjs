import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--no-first-run']})
try{
  const page=await browser.newPage({viewport:{width:900,height:630}})
  page.setDefaultTimeout(25000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e);console.log(e)})
  await page.goto(pathToFileURL('LuckyStudent.html').href)
  const click=t=>page.getByText(t,{exact:true}).click()
  await click('Tạo lớp đầu tiên')
  await page.getByPlaceholder('Ví dụ: 12A1').fill('11A')
  await page.locator('textarea').fill(Array.from({length:35},(_,i)=>'Bạn '+(i+1)).join('\n'))
  await click('Lưu lớp')


  for(const n of [1,2,3]){
    await page.locator('.card').nth(3).click()
    if(n===1){
      await page.getByLabel('Tùy chỉnh trò chơi').click()
      await page.getByText(/Nhanh ·/).click()
      await click('Xong')
    }
    await page.evaluate(n=>{
      window.prizes=[]
      const watch=new MutationObserver(()=>{
        const number=document.querySelector('.arcadePrize strong')?.textContent
        if(number)window.prizes.push(number)
        if(document.querySelector('.winner'))watch.disconnect()
      })
      watch.observe(document.querySelector('.stage'),{childList:true,subtree:true})
      const original=crypto.getRandomValues.bind(crypto)
      let calls=0
      crypto.getRandomValues=a=>{
        if(++calls!==2)return original(a)
        crypto.getRandomValues=original
        a[0]=n-1
        return a
      }
    },n)
    const toy=page.locator('.arcadeButtons button').nth(n===1?6:n===2?0:2)
    await toy.click()
    for(let j=1;j<n;j++){
      const choices=page.locator('.arcadeButtons button')
      await choices.first().waitFor()
      await page.waitForTimeout(2000)
      assert.equal(await choices.count(),7)
      assert.deepEqual(await page.evaluate(()=>window.prizes),[])
      assert.equal(await page.locator('.winner,.arcadePrize,.progress').count(),0)
      assert.equal(await page.getByText('Còn lượt · '+(36-n)).count(),1)
      const next=5 // Change plush once, then pick the same one again.
      await choices.nth(next).click()
      await page.getByText('Lần '+(j+1)+' · Chim cánh cụt').waitFor()
    }
    const result=await page.locator('.winner h2').innerText()
    const [prize]=await page.evaluate(()=>window.prizes)
    assert.equal(result,'STT '+prize)
    console.log(n,prize)
    await page.locator('.winner').getByText('Về trang chủ').click()
    if(n===2)await page.setViewportSize({width:390,height:844})
  }
  await page.getByLabel('Lịch sử').click()
  assert.equal(await page.locator('.history').count(),3)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
