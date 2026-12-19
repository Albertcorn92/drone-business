import {checkPhotos} from './test-photos-check.mjs'
import {brand} from '../packages/brand/brand.config.ts'
import {operations,fitCheck} from './operations-check.mjs'
import {photoReport} from './photo-report.mjs'
import {renderCard} from './card.mjs'
import {metadata} from './worker-check.mjs'
import {checkQuote,checkCommercial,checkLargeBatch} from './commercial-check.mjs'
import {verifyViewer} from './viewer-check.mjs'
import {preview,createServer} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'

await mkdir('review',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'})
const page=await browser.newPage()
page.setDefaultTimeout(8000)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))errors.push(r.url())})
const click=name=>page.getByRole('button',{name,exact:true}).click()
async function test(app,run){
  const server=await preview({root:'apps/'+app,configFile:false,preview:{host:'127.0.0.1',port:4181}})
  try{
    await page.goto(server.resolvedUrls.local[0])
    await run()
    assert.deepEqual(errors,[])
    console.log(app+' passed browser checks')
  }finally{await new Promise(resolve=>server.httpServer.close(resolve))}
}
try{
  for(const [app,target] of [['web','article'],['report-studio','.mission']]){
    const server=await createServer({root:'apps/'+app,server:{host:'127.0.0.1',port:4178,strictPort:true}})
    try{
      await server.listen()
      await page.goto(server.resolvedUrls.local[0])
      await page.locator(target).first().waitFor()
      await page.goto('about:blank')
      console.log(app+' development server rendered')
    }finally{await server.close()}
  }
  await test('web',async()=>{
    await renderCard(browser,page.url())
    await metadata(await readFile('apps/web/dist/index.html','utf8'))
    assert.equal(JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@type'],'LocalBusiness')
    assert.equal(await page.locator('footer a').getAttribute('href'),'mailto:'+brand.email)
    assert.equal(JSON.parse(await page.locator('script[type="application/ld+json"]').textContent()).email,brand.email)
    await page.locator('.heroShot img').evaluate(img=>img.decode())
    assert.equal(await page.locator('.heroShot img').evaluate(img=>img.naturalWidth>0),true)
    await page.locator('article button').first().click()
    await page.getByText('Ideal clients').waitFor()
    await page.locator('article button').first().click()
    await click('Next plate')
    await page.locator('.photoPane [data-mark="1"]').click()
    await page.locator('dialog.lightbox[open]').waitFor()
    await page.keyboard.press('ArrowRight')
    await page.locator('dialog.lightbox [data-mark="2"]').waitFor()
    assert.equal(await page.locator('.lightHead .spec').textContent(),'Plate 03 / 03')
    await page.keyboard.press('Escape')
    await page.locator('dialog.lightbox').waitFor({state:'hidden'})
    await page.locator('.target').click()
    await page.locator('.photoPane [data-mark="0"]').waitFor()
    await page.locator('.note').waitFor()
    assert.equal(await page.locator('.indexHead .spec').textContent(),'Plate 01 / 03')
    for(const width of [1440,1024,820,390,375,320]){
      await page.setViewportSize({width,height:850})
      await page.evaluate(()=>document.fonts.ready)
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
      await page.locator('.heroShot img').evaluate(img=>img.decode())
      await page.screenshot({path:'review/web-'+width+'.png'})
      if(width===1440||width===375){
        await page.screenshot({path:'review/site-'+width+'.jpg',fullPage:true,quality:84})
      }
      if(width===375){
        await click('Open navigation')
        await page.locator('header dialog[open]').waitFor()
        assert(await page.locator('header dialog').evaluate(el=>el.scrollWidth<=el.clientWidth))
        await page.screenshot({path:'review/drawer.png'})
        await page.keyboard.press('Escape')
        await page.locator('header dialog').waitFor({state:'hidden'})
      }
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow at '+width)
    }
    await page.setViewportSize({width:1440,height:960})
    await checkQuote(page)
    await page.getByLabel('Name',{exact:true}).fill('Test')
    await page.getByLabel('Email or phone').fill('example@example.com')
    await page.getByLabel('Site address').fill('Example plaza')
    await page.route('**/api/quote',route=>route.fulfill({status:503,json:{code:'unconfigured',sent:false}}))
    await click('Submit request')
    await page.getByLabel('Request JSON').waitFor()
    assert((await page.locator('#quote-form form').textContent()).includes(brand.email))
    assert((await page.getByRole('link',{name:'Open email'}).getAttribute('href')).startsWith('mailto:'+brand.email+'?'))
    await page.unroute('**/api/quote')
    await page.route('**/api/quote',route=>route.fulfill({status:429,json:{sent:false,code:'rate_limited'}}))
    await click('Submit request')
    await page.getByText(/Too many requests/).waitFor()
    assert.equal(await page.getByLabel('Email or phone').inputValue(),'example@example.com')
    await page.unroute('**/api/quote')
    await page.route('**/api/quote',route=>route.fulfill({json:{sent:true,code:'sent'}}))
    await click('Submit request')
    await page.getByText('Request Sent',{exact:true}).waitFor()
    assert.equal(await page.getByLabel('Request JSON').count(),0)
  })
  await test('report-studio',async()=>{
    await photoReport(browser,page.url())
    await click('Load Demo Roof Report')
    await page.locator('.drawing img').waitFor()
    await page.screenshot({path:'review/demo.png',fullPage:true})
    await verifyViewer(page,browser)
    await click('Preview & Export PDF')
    await page.locator('.sheet').first().waitFor()
    await page.evaluate(()=>document.fonts.ready)
    assert.equal(await page.locator('.sheet').count(),5)
    for(const footer of await page.locator('.folio').allTextContents()){
      assert(footer.includes(brand.email)&&footer.includes('Simulated data'))
    }
    assert.equal(await page.locator('.summaryPage .coordinates tbody tr').count(),3)
    assert(await page.locator('.sheet').evaluateAll(sheets=>sheets.every(s=>
      s.querySelector('.sheetBody').getBoundingClientRect().bottom<=s.querySelector('.folio').getBoundingClientRect().top)))
    const pdf=await page.pdf({path:'review/sample.pdf',preferCSSPageSize:true,printBackground:true})
    assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,5)
    await operations(page)
    await page.locator('.stage').evaluate(el=>el.scrollIntoView({block:'center'}))

    for(const tool of ['Pin','Arrow','Circle','Rectangle']){
      await click(tool)
      const box=await page.locator(".drawing").boundingBox()
      await page.mouse.move(box.x+box.width*.5,box.y+box.height*.55)
      await page.mouse.down()
      await page.mouse.move(box.x+box.width*.68,box.y+box.height*.68,{steps:4})
      await page.mouse.up()
      assert.equal(await page.locator('[data-mark]').count(),2)
      await click('Undo')
    }
    await click('Later →')
    await page.getByLabel('Zone / location').fill('Test zone')
    await page.getByText('Saved on this device').waitFor()
    const downloading=page.waitForEvent('download')
    await click('Save project file')
    const file=await downloading
    const buffer=await readFile(await file.path())
    assert.equal(JSON.parse(buffer).photos[1].marks[0].zone,'Test zone')
    await page.reload()
    await click('Photos & annotations (3)')
    await page.locator('.strip button').nth(1).click()
    assert.equal(await page.getByLabel('Zone / location').inputValue(),'Test zone')
    const png=await page.screenshot()
    await page.locator('input[multiple]').first().setInputFiles({name:'photo.png',mimeType:'image/png',buffer:png})
    await page.getByText('Photos & annotations (4)').waitFor()
    // Synthetic APP1 EXIF segment in a browser-generated JPEG. No client imagery.
    const jpeg=await page.screenshot({type:'jpeg',quality:60})
    const metadata=Buffer.from('/+EAy0V4aWYAAElJKgAIAAAAAwAPAQIABQAAAIYAAABphwQAAQAAADIAAAAliAQAAQAAAFAAAAAAAAAAAgCaggUAAQAAAIsAAAAniAMAAQAAAH0AAAAAAAAABAABAAIAAgAAAE4AAAACAAUAAwAAAJMAAAADAAIAAgAAAFcAAAAEAAUAAwAAAKsAAAAAAAAARGVtbwABAAAAIAMAACsAAAABAAAAAwAAAAEAAAAAAAAAAQAAAEwAAAABAAAACQAAAAEAAAAAAAAAAQAAAA==','base64')
    const sample=Buffer.concat([jpeg.subarray(0,2),metadata,jpeg.subarray(2)])
    await checkPhotos(sample,jpeg)
    await page.locator('input[multiple]').first().setInputFiles({name:'flight.jpg',mimeType:'image/jpeg',buffer:sample})
    await page.getByText('Photos & annotations (5)').waitFor()
    await page.locator('aside summary').click()
    for(const [field,value] of [['Latitude','43.050000'],['Longitude','-76.150000'],['ISO','125'],['Camera make','Demo'],['Exposure (s)','1/800']]){
      assert.equal(await page.getByLabel(field,{exact:true}).inputValue(),value)
    }
    page.once('dialog',d=>d.accept())
    await page.locator('input[accept=".json"]').setInputFiles({name:'test.uao.json',mimeType:'application/json',buffer})
    await page.getByText('Photos & annotations (3)').waitFor()
    await checkCommercial(page,browser,buffer)
    await checkLargeBatch(page)
    await fitCheck(page)
  })
}finally{await browser.close()}
