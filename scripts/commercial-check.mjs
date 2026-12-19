import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {verifyViewer} from './viewer-check.mjs'

export async function checkQuote(page){
  const link=page.getByRole('link',{name:'Download 5-Page Sample PDF'})
  const href=await link.getAttribute('href')
  assert.equal(href,'/Upstate-Aerial-Ops-Demo.pdf')
  const result=page.waitForEvent('download')
  await link.click()
  const pdf=await readFile(await (await result).path())
  assert(pdf.equals(await readFile('apps/web/public'+href)))
  assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,5)
  await page.locator('.estimate').screenshot({path:'review/estimate.png',animations:'disabled'})
  await page.getByLabel('Property access notes').fill('North gate')
  const choices=page.locator('.choices select')
  for(const [i,index] of [2,2,2,1].entries())await choices.nth(i).selectOption({index})
  await page.getByRole('button',{name:'Apply to Quote Form'}).click()
  for(const [i,key] of ['Service','Size','Cadence','Turnaround'].entries()){
    assert.equal(await page.locator('form [name='+key+']').inputValue(),await choices.nth(i).inputValue())
  }
  assert.match(await page.locator('[name=Access]').inputValue(),/Quarterly.*Priority.*\nNorth gate/)
}

async function save(page){
  const pending=page.waitForEvent('download')
  await page.getByText('Save project file').click()
  const file=await pending
  return readFile(await file.path())
}
async function fixture(page,width,height){
  const data=await page.evaluate(([w,h])=>{
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    const c=canvas.getContext('2d')
    c.fillStyle='#35475f';c.fillRect(0,0,w,h)
    c.fillStyle='#ccc';c.fillRect(w/4,h/4,w/2,h/2)
    return canvas.toDataURL('image/jpeg').split(',')[1]
  },[width,height])
  return {name:width+'x'+height+'.jpg',mimeType:'image/jpeg',buffer:Buffer.from(data,'base64')}
}
export async function checkCommercial(page,browser,original){
  assert.deepEqual(JSON.parse(await save(page)),JSON.parse(original))
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  await page.locator('.compare input[type=file]').setInputFiles(await fixture(page,3200,2000))
  await page.getByLabel('Prior Capture',{exact:true}).fill('2026-08-10')
  await page.getByLabel('Current Capture',{exact:true}).fill('2026-09-10')
  await verifyViewer(page,browser,true)
  await click('Preview & Export PDF')
  await page.locator('.layout select').selectOption('compact')
  assert.equal(await page.locator('.pair img').count(),2)
  assert.equal(await page.locator('.half').count(),2)
  assert.equal(await page.locator('.sheet').count(),4)
  await page.locator('.pair').screenshot({path:'review/comparison.png'})
  await click('Photos & annotations (3)')
  const files=[]
  for(const [w,h] of [[4000,3000],[3600,2400],[3840,2160],[1800,3200]])files.push(await fixture(page,w,h))
  await page.locator('input[multiple]').setInputFiles(files)
  await page.getByText('Photos & annotations (7)').waitFor()
  for(let i=3;i<7;i++){
    await page.locator('.strip button').nth(i).click()
    const image=page.locator('.drawing img')
    assert.equal(await image.evaluate(async img=>{await img.decode();return Math.max(img.naturalWidth,img.naturalHeight)}),2000)
    await click('Zoom in')
    await page.locator('.stage').evaluate(el=>el.scrollIntoView({block:'center'}))
    const box=await page.locator('.drawing').boundingBox()
    const x=box.x+box.width*.27,y=box.y+box.height*.27
    await page.mouse.click(x,y)
    await page.locator('[data-mark]').first().waitFor()
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x+box.width*.12,y+box.height*.12,{steps:4})
    await page.mouse.up()
    const pin=page.locator('[data-mark] text')
    const moved=await pin.boundingBox()
    assert(Math.abs((moved.x+moved.width/2-box.x)/box.width-.39)<.015)
    await click('Undo')
    await click('Delete selected annotation')
    assert.equal(await pin.count(),0)
    await click('Undo')
    await page.getByLabel('Quick-Insert Compliant Phrasing').selectOption({index:1})
    assert.match(await page.getByLabel('Observation note').inputValue(),/Standing water/)
  }
  await page.getByText('Studio settings').click()
  await page.locator('.settings select').selectOption('high')
  await page.getByText('Studio settings').click()
  await page.locator('input[multiple]').setInputFiles(files[0])
  await page.getByText('Photos & annotations (8)').waitFor()
  assert.equal(await page.locator('.drawing img').evaluate(async img=>{await img.decode();return img.naturalWidth}),3000)
  const buffer=await save(page)
  const project=JSON.parse(buffer)
  assert.equal(project.photos[0].comparison.priorDate,'2026-08-10')
  for(const p of project.photos.slice(3,7)){
    assert(Math.abs(p.marks[0].x-27)<1&&Math.abs(p.marks[0].y-27)<1)
    assert.match(p.src,/^data:image\/jpeg;base64,/)
  }
  page.once('dialog',d=>d.accept())
  await page.locator('input[accept=".json"]').setInputFiles({name:'full.uao.json',mimeType:'application/json',buffer})
  await page.locator('.compare img').waitFor()
  assert.deepEqual(JSON.parse(await save(page)),project)
  await click('Preview & Export PDF')
  assert.equal(await page.locator('.coordinates tbody tr').count(),8)
  assert(await page.locator('.sheet').evaluateAll(sheets=>sheets.every(s=>
    s.querySelector('.sheetBody').getBoundingClientRect().bottom<=s.querySelector('.folio').getBoundingClientRect().top)))
  console.log('Comparison, resizing, zoom, drag, undo, quick insert, compact output and full project round-trip passed')
}
