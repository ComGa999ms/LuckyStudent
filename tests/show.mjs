import {retryClaw} from './retry.mjs'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--no-first-run']})
try{
  const page=await browser.newPage({viewport:{width:1100,height:720}})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e);console.log(e)})
  await page.goto(pathToFileURL('LuckyStudent.html').href)
  const click=t=>page.getByText(t,{exact:true}).click()
  await click('Tạo lớp đầu tiên')
  await page.getByPlaceholder('Ví dụ: 12A1').fill('11A')
  await page.locator('textarea').fill(Array.from({length:35},(_,i)=>'Bạn '+(i+1)).join('\n'))
  await click('Lưu lớp')
  const seen=new Set()
  for(const game of [0,1,2,3,4,5,6,7,8,3]){
    await page.locator('.card').nth(game).click()
    if(game===0){
      await page.getByLabel('Tùy chỉnh trò chơi').click()
      await page.getByText(/Nhanh ·/).click()
      await click('Xong')
    }
    const pass=game===3&&seen.size===9
    if(pass)await click('Chuyền bom')
    if([1,3,7].includes(game)&&!pass)await page.locator('.arcadeButtons button').first().click()
    else await click('Bắt đầu')
    await page.locator('.progress').waitFor()
    await page.waitForTimeout(game===5?8600:game===6?3400:1200)
    if(game===6){
      const pair=await page.evaluate(()=>[
        Number(document.querySelector('.lottery div').textContent),
        Number(document.querySelectorAll('.reel div')[2].textContent.match(/#(\d+)/)[1])
      ])
      assert.equal(pair[0],pair[1])
    }
    if(process.env.CAPTURE)await page.screenshot({path:'.cache/show'+game+(pass?'pass':'')+'.png'})
    if(await page.getByText('Tua tới kết quả').isVisible())await click('Tua tới kết quả')
    if(game===3&&!pass)await retryClaw(page)
    const stt=Number((await page.locator('.winner h2').innerText()).split(' ')[1])
    assert.equal(await page.locator('.winner strong').innerText(),'Bạn '+stt)
    assert(!seen.has(stt))
    seen.add(stt)
    await click('Rút thẻ trợ giúp')
    await page.locator('.bonus').waitFor()
    console.log('OK',game,stt)
    await page.locator('.winner').getByText('Về trang chủ').click()
  }
  await page.getByLabel('Lịch sử').click()
  const history=await page.locator('dialog').innerText()
  for(const n of seen)assert(history.includes('Bạn '+n))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
