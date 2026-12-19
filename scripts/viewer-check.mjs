import {brand} from '../packages/brand/brand.config.ts'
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
  assert.equal(await client.locator('footer a').getAttribute('href'),'mailto:'+brand.email)
  if(!comparison)assert(text.includes('DEMO / SIMULATED DATA'))
  assert(text.includes('Visual documentation only — no professional inspection, certification, engineering opinion or property boundary determination.'))
  assert(text.includes('Approximate camera GPS coordinates — visual reference only, not a property boundary determination'))
  assert(await client.locator('article:visible img').first().evaluate(img=>img.naturalWidth>0))
  assert.match(await client.locator('article:visible a').first().getAttribute('href'),/^https:\/\/www.google.com\/maps\/search\/\?api=1&query=/)
  if(comparison){
    await client.locator('article:visible input[type=range]').fill('25')
    assert.equal(await client.locator('article:visible .media').evaluate(el=>el.style.getPropertyValue('--split')),'25%')
  }else{
    await client.evaluate(()=>{
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})
      window.print=()=>{window.didPrint=true}
    })
    await client.getByRole('button',{name:'Copy Findings Summary'}).click()
    const copied=await client.evaluate(()=>window.copied)
    assert(copied.includes('Plate 3')&&copied.includes('Ponding near RTU curb')&&copied.includes('43.04810')&&copied.includes('Visual documentation only'))
    await client.getByRole('button',{name:'Print / Save PDF'}).click()
    assert(await client.evaluate(()=>window.didPrint))
    await client.pdf({path:'review/offline-print.pdf',preferCSSPageSize:true,printBackground:true})
    await client.screenshot({path:'review/viewer.png',fullPage:true})
    await client.setViewportSize({width:390,height:844})
    assert(await client.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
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

// Check the actual rendered centers, including portrait photos, against the stored
// normalized coordinates in both the detached client report and the print DOM.
export async function checkAlignment(page,browser,project){
  const pending=page.waitForEvent('download')
  await page.getByText('Export Interactive HTML Report').click()
  const path=resolve('review/geometry.html')
  await (await pending).saveAs(path)
  const viewer=await browser.newPage()
  await viewer.context().setOffline(true)
  await viewer.goto(pathToFileURL(path).href)
  function center(el){
    const image=el.querySelector('img').getBoundingClientRect()
    const mark=el.querySelector('[data-mark] circle').getBoundingClientRect()
    return [100*(mark.left+mark.width/2-image.left)/image.width,100*(mark.top+mark.height/2-image.top)/image.height]
  }
  for(let i=3;i<7;i++){
    await viewer.selectOption('#plates',String(i))
    const mark=project.photos[i].marks[0]
    const screen=await viewer.locator('article:visible .media').evaluate(center)
    const print=await page.locator('.half .frame').nth(i-1).evaluate(center)
    for(const [x,y] of [screen,print])assert(Math.abs(x-mark.x)<.15&&Math.abs(y-mark.y)<.15)
  }
  await viewer.close()
  console.log('PDF preview and offline viewer marks match stored positions within 0.15 percentage points')
}
