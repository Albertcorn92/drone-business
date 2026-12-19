// Run against a disposable Wrangler instance without provider secrets.
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {services} from '../packages/brand/brand.config.ts'

const origin='http://127.0.0.1:8792'
const child=spawn('npx',['--yes','wrangler@4','dev','--local','--port','8792','--ip','127.0.0.1'],
  {detached:true,stdio:'inherit',env:{...process.env,WRANGLER_SEND_METRICS:'false'}})
try{
  let response
  for(let i=0;i<80&&child.exitCode===null;i++){
    try{response=await fetch(origin);break}catch{await delay(500)}
  }
  assert(response?.ok,'Local Worker did not start')
  const html=await response.text()
  assert(html.includes('content="'+origin+'/og-card.png"'))
  for(const [path,type] of [['/og-card.png','image/png'],['/Upstate-Aerial-Ops-Demo.pdf','application/pdf'],['/favicon.svg','image/svg+xml']]){
    const result=await fetch(origin+path)
    assert(result.ok&&result.headers.get('content-type').startsWith(type))
  }
  const result=await fetch(origin+'/api/quote',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},
    body:JSON.stringify({Name:'Test','Email or phone':'test@example.org','Site address':'Example Plaza',Service:services[0],Cadence:'Quarterly',website:'',elapsedMs:5000})})
  assert.equal(result.status,503)
  assert.deepEqual(await result.json(),{code:'unconfigured',sent:false})
  console.log('Local Worker routing, absolute share URL, public files and unconfigured response passed')
}finally{
  if(child.pid)try{process.kill(-child.pid,'SIGTERM')}catch{}
}
