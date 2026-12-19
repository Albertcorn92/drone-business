import assert from 'node:assert/strict'
import worker,{quote} from '../apps/web/src/worker.ts'
import {brand,services} from '../packages/brand/brand.config.ts'
const data={Name:'Test','Email or phone':'person@example.org','Site address':'Example Plaza',Service:services[0],Cadence:'One-time',website:'',elapsedMs:5000}
const url='https://site.test/api/quote'
const req=(body,headers={})=>new Request(url,{method:'POST',body:typeof body==='string'?body:JSON.stringify(body),headers:{'Content-Type':'application/json',...headers}})
const hook={QUOTE_WEBHOOK_URL:'https://hooks.example.org/test'}
const mail={...hook,RESEND_API_KEY:'mock',QUOTE_TO_EMAIL:'recipient@example.org',QUOTE_FROM_EMAIL:'sender@example.org'}
let delivered=0
async function send(target,init){
  delivered++
  const body=JSON.parse(init.body)
  if(target===hook.QUOTE_WEBHOOK_URL){
    assert.equal(body.Name,'Test');assert(!('website' in body));return new Response(null,{status:204})
  }
  assert.equal(target,'https://api.resend.com/emails')
  assert.equal(init.headers.Authorization,'Bearer mock')
  assert.equal(body.reply_to,'person@example.org')
  assert.equal(body.from,mail.QUOTE_FROM_EMAIL)
  assert.match(body.text,/Example Plaza/)
  return Response.json({id:'mock-accepted'})
}
for(const [input,status] of [
  [new Request(url),405],[req('broken'),400],[req('x'.repeat(12289)),413],
  [req({...data,Name:' '}),400],[req({...data,website:'filled'}),422],
  [req({...data,elapsedMs:55}),422],[req({...data,Access:'x'.repeat(901)}),400],
  [req({...data,'Email or phone':'invalid'}),400],[req(data,{Origin:'https://other.test'}),403],
  [req(data,{'Content-Type':'text/plain'}),415]
]){
  const result=await quote(input,mail,send)
  assert.equal(result.status,status);assert.equal((await result.json()).sent,false)
}
assert.equal((await quote(req(data),{},send)).status,503)
assert.equal(delivered,0)
for(const env of [mail,hook])assert.equal((await (await quote(req(data),env,send)).json()).sent,true)
assert.equal(delivered,2)
for(const fail of [async()=>new Response(null,{status:500}),async()=>{throw Error('timeout')},async()=>Response.json({})]){
  const result=await quote(req(data),mail,fail)
  assert.equal(result.status,502);assert.equal((await result.json()).sent,false)
}
// Exercise Formspree without contacting a real form or exposing its identifier.
const form={QUOTE_WEBHOOK_URL:'https://formspree.io/f/testform'}
const estimate={...data,Company:'Builder',Size:'Medium',Window:'April',Turnaround:'Priority',Access:'Gate 2\nCall first'}
for(const [contact,key] of [['person@example.org','email'],['(315) 555-0101','phone']]){
  let submission
  const result=await quote(req({...estimate,'Email or phone':contact,subject:'Untrusted',_replyto:'invalid'}),form,async(target,init)=>{
    submission={target,init}
    return Response.json({next:'/thanks'})
  })
  assert.deepEqual(await result.json(),{sent:true,code:'sent'})
  assert.equal(submission.target,form.QUOTE_WEBHOOK_URL)
  const {headers,method,body}=submission.init
  assert.equal(method,'POST')
  assert.equal(headers.Accept,'application/json')
  assert.equal(headers['Content-Type'],'application/json')
  assert.equal(headers.Referer,'https://site.test/')
  assert.deepEqual(JSON.parse(body),{
    subject:brand.name+' · Flight request',name:'Test',company:'Builder',[key]:contact,
    'Site address':data['Site address'],Service:data.Service,Cadence:data.Cadence,
    Size:'Medium',Window:'April',Turnaround:'Priority',message:estimate.Access
  })
}
const noNotes=await quote(req(data),form,async(_target,init)=>{
  assert.equal(JSON.parse(init.body).message,data.Service+' at Example Plaza')
  return Response.json({ok:true})
})
assert.equal(noNotes.status,200)
for(const [response,status] of [
  [Response.json({errors:[{message:'Invalid'}]}),502],[Response.json({error:'Rejected',next:'/thanks'}),502],
  [Response.json({ok:false}),502],[Response.json({}),502],[new Response('<html>Challenge</html>'),502],
  [new Response(null,{status:429}),429],[new Response(null,{status:403}),502]
]){
  const result=await quote(req(data),form,async()=>response)
  assert.equal(result.status,status)
  assert.equal((await result.json()).sent,false)
}
assert.equal((await quote(req(data),{QUOTE_WEBHOOK_URL:'https://formspree.io/dashboard'},send)).status,503)
assert.equal(delivered,2)
console.log('Formspree email, phone, scope, acknowledgement and error checks passed')

export async function metadata(html){
  const response=await worker.fetch(new Request('https://site.test/'),{ASSETS:{fetch:async()=>new Response(html,{headers:{'content-type':'text/html'}})}})
  const source=await response.text()
  assert.equal(source.split('https://site.test/og-card.png').length,3)
  assert(source.includes('property="og:url" content="https://site.test/"'))
  assert(source.includes('rel="canonical" href="https://site.test/"'))
}
console.log('Worker validation, routing and fallback checks passed with mock providers')
