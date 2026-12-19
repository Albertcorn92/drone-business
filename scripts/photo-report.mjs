import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {blank,labels} from '../packages/brand/demo.ts'
import {roofViews} from '../apps/web/src/roof.ts'

// Generate the public example through Studio's normal import and print paths.
// Never import a real project, even for the flight log or contact details.
export async function photoReport(browser,studioURL){
  const page=await browser.newPage()
  try{
    await page.goto(studioURL)
    await page.locator('.mission').waitFor()
    const source=await readFile('apps/web/public/roof-aerial.webp','base64')
    const images=await page.evaluate(async({source,views})=>{
      const img=new Image()
      img.src='data:image/webp;base64,'+source
      await img.decode()
      if(img.naturalWidth!==1920||img.naturalHeight!==1200)throw Error('Check sample photo crops')
      return views.map(({crop})=>{
        const canvas=document.createElement('canvas')
        canvas.width=Math.min(crop[2],1504)
        canvas.height=canvas.width/1.6
        canvas.getContext('2d').drawImage(img,...crop,0,0,canvas.width,canvas.height)
        return canvas.toDataURL('image/jpeg',.86)
      })
    },{source,views:roofViews})
    const job={
      ...blank('UAO-ROOF-DEMO'),demo:true,title:'Roof documentation',cover:'1',
      client:'Sample property manager',address:'Illustrative roof study · Simulated job',
      pilot:'Demo pilot',certificate:'SAMPLE',registration:'SAMPLE',date:'2026-09-18',duration:'14',
      weather:'Dry',wind:'6 mph NW',visibility:'10 SM',temperature:'65 °F',maxAltitude:'65 ft AGL',
      aircraft:'Sample aircraft',laanc:'Simulated only',
      summary:'The overview shows the main ridge. Two enlarged details show the side wing and the end of the front gutter. A closer view would help document the gutter connection.',
      overview:'This example uses one photograph by Paragon Exterior on Unsplash. Plates 02 and 03 are crops. The job and flight log are simulated. Camera metadata is unavailable.',
      photos:roofViews.map(({name,x,y,severity,zone,note},i)=>({
        name,src:images[i],id:String(i+1),aspect:1.6,
        data:Object.fromEntries(Object.keys(labels).map(key=>[key,''])),
        marks:[{x,y,endX:x,endY:y,severity,zone,note,tool:'Pin'}]
      }))
    }
    await page.locator('input[accept=".json"]').setInputFiles({
      name:'roof.uao.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(job))
    })
    await page.locator('.drawing img').waitFor()
    await page.getByRole('button',{name:'Preview & Export PDF'}).click()
    await page.locator('.sheet').first().waitFor()
    // The public sample uses one fixed aspect ratio and has no EXIF. Give the
    // photo the full print width and explain its source in place of empty fields.
    await page.addStyleTag({content:`
      .sheet .coverImg,.sheet .frame{height:auto;aspect-ratio:8/5}
      .sheet .frame>div{width:100%!important}
      .sheetBody>.cells dd{font-family:inherit;font-size:12px;line-height:1.5}
    `})
    await page.evaluate(async()=>{
      const grids=document.querySelectorAll('.sheetBody>.cells')
      if(grids.length!==3)throw Error('Check public sample plate layout')
      grids.forEach((grid,i)=>{
        const values=[
          ['View',i===0?'Reference photograph':'Detail from Plate 01'],
          ['Photo credit','Paragon Exterior / Unsplash'],
          ['Camera metadata','Unavailable for this sample']
        ]
        grid.replaceChildren(...values.map(([label,value])=>{
          const cell=document.createElement('div')
          const term=document.createElement('dt'),description=document.createElement('dd')
          term.textContent=label
          description.textContent=value
          cell.append(term,description)
          return cell
        }))
      })
      await document.fonts.ready
      for(const img of document.images)await img.decode()
    })
    assert.equal(await page.locator('.sheet').count(),5)
    assert.equal(await page.locator('.sheet [data-mark]').count(),3)
    assert(await page.locator('.sheet').evaluateAll(sheets=>sheets.every(sheet=>
      sheet.querySelector('.sheetBody').getBoundingClientRect().bottom<=sheet.querySelector('.folio').getBoundingClientRect().top)))
    const pdf=await page.pdf({path:'review/roof-sample.pdf',preferCSSPageSize:true,printBackground:true})
    assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,5)
  }finally{await page.close()}
}
