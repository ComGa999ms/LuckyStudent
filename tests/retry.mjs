export async function retryClaw(page){
  const choices=page.locator('.arcadeButtons button')
  for(let i=0;i<2;i++){
    await page.locator('.arcadeButtons, .arcadePrize, .winner').first().waitFor()
    if(!await choices.count())return
    await choices.nth(i+1).click()
  }
}
