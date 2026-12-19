import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

export async function verifyViewer(page,browser,comparison=false){
  const result=page.waitForEvent('download')
  await page.getByText('Export Interactive HTML Report').click()
  const file=await result
  assert.match(file.suggestedFilename(),/-Interactive-Report\.html$/)
  const path=resolve(comparison?'review/paired.html':'review/interactive.html')
  await file.saveAs(path)
  const client=await browser.newPage()
  const errors=[]
  client.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
  client.on('pageerror',e=>errors.push(e.message))
  await client.context().setOffline(true)
  await client.goto(pathToFileURL(path).href)
  assert.equal(await client.evaluate(()=>document.doctype?.name),'html')
  assert.equal(await client.locator('script[src],link[rel=stylesheet]').count(),0)
  const text=await client.locator('body').textContent()
  assert(text.includes('Visual documentation only — no professional inspection, certification, engineering opinion or property boundary determination.'))
  assert(text.includes('Approximate camera GPS coordinates — visual reference only, not a property boundary determination'))
  assert(await client.locator('article:visible img').first().evaluate(img=>img.naturalWidth>0))
  assert.match(await client.locator('article:visible a').first().getAttribute('href'),/^https:\/\/www.google.com\/maps\/search\/\?api=1&query=/)
  if(comparison){
    await client.locator('article:visible input[type=range]').fill('25')
    assert.equal(await client.locator('article:visible .media').evaluate(el=>el.style.getPropertyValue('--split')),'25%')
  }else{
    await client.screenshot({path:'review/viewer.png',fullPage:true})
    await client.locator('#next').click()
    assert.equal(await client.locator('#plates').inputValue(),'1')
    await client.locator('#priority').selectOption('0')
    assert.equal(await client.locator('.finding:visible').count(),1)
    assert.equal(await client.locator('#plates').inputValue(),'2')
    await client.locator('#marks').click()
    assert.equal(await client.locator('article:visible svg:visible').count(),0)
    await client.locator('#in').click()
    assert.equal(await client.locator('#fit').innerText(),'150%')
  }
  assert.deepEqual(errors,[])
  await client.close()
}
