import {brand} from '../packages/brand/brand.config.ts'
import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {budget,target} from '../apps/report-studio/src/budget.ts'
import {flightCsv} from '../apps/report-studio/src/flights.ts'

for(const count of [1,5,15]){
  const sizes=Array(count).fill(7_000_000)
  const plan=budget(sizes,65_000)
  assert(plan.projected<target)
  assert.equal(plan.projected,65000+Math.min(7000000,plan.allowance)*count)
  assert.equal(plan.bytes,count*7000000+65000)
  assert(plan.quality>=.8&&plan.edge>=1800&&plan.edge<=3000)
}
assert.equal(budget([50,30,5],20).projected,105)
assert(budget([50,30e6,50],20).allowance>19e6)
const csv=flightCsv([{id:'=SUM(A1)',date:'2026-01-01',address:'Park, "North"\nNY',aircraft:'Model',registration:'N1',pilot:'Test',laanc:'',maxAltitude:'100 ft',weather:'Dry',wind:'2 mph',duration:'17',source:'Mission'}])
assert(csv.startsWith('"Job ID","Flight date"'))
assert(csv.includes(`"'=SUM(A1)","2026-01-01","Park, ""North""\nNY"`))
assert(csv.endsWith('"17","Mission"\r\n'))
console.log('1, 5 and 15 photo budgets and CSV escaping passed')

export async function operations(page){
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  await click('Mission details')
  await click('Save to Local Flight Log')
  await page.getByText('Demo saved separately from mission totals.').waitFor()
  await page.reload()
  await click('Flight Log')
  await page.getByRole('cell',{name:'24',exact:true}).waitFor()
  const pending=page.waitForEvent('download')
  await click('Export Flight Log CSV')
  const out=await readFile(await (await pending).path(),'utf8')
  assert(out.includes('"24","Demo"'))
  page.once('dialog',d=>d.accept())
  await click('Delete entry')
  await page.locator('.logScroll').waitFor({state:'hidden'})
  await click('Handoff & Billing')
  await page.getByLabel('Original media link (optional)').fill('https://example.org/media')
  const body=await page.getByLabel('Email',{exact:true}).inputValue()
  assert(body.includes(brand.email))
  assert((await page.locator('.invoice').textContent()).includes(brand.email))
  assert(body.includes('Action Recommended — 1')&&body.includes('Visual documentation only')&&body.includes('https://example.org/media'))
  await page.getByLabel('Qty').fill('2')
  await page.getByLabel('Rate ($)',{exact:true}).fill('150')
  await page.getByLabel('Travel fee ($)').fill('20')
  await page.getByLabel('Apply tax to subtotal').check()
  await page.getByLabel('Tax rate (%)').fill('5')
  assert.equal(await page.locator('.invoice .total td').last().textContent(),'$336.00')
  await page.getByText('Saved on this device').waitFor()
  await page.reload()
  await click('Handoff & Billing')
  assert.equal(await page.locator('.invoice .total td').last().textContent(),'$336.00')
  await page.screenshot({path:'review/billing.png',fullPage:true})
  const invoice=await page.pdf({path:'review/invoice.pdf',preferCSSPageSize:true,printBackground:true})
  assert.equal((invoice.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1)
  await click('Photos & annotations (3)')
  console.log('Invoice totals, draft persistence, handoff and flight log save/export/delete passed')
}

export async function fitCheck(page){
  await page.getByText('Studio settings').click()
  await page.locator('.settings select').selectOption('email')
  await page.getByText('Studio settings').click()
  const pending=page.waitForEvent('download',{timeout:60000})
  await page.getByRole('button',{name:'Export Interactive HTML Report'}).click()
  const size=(await stat(await (await pending).path())).size
  assert(size<target&&size>100000)
  assert.equal(await page.locator('.drawing img').evaluate(img=>img.naturalWidth),3000)
  console.log('Email-Safe export size',size,'bytes. Working resolution preserved.')
}
