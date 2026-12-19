import {brand,services} from '../../../packages/brand/brand.config.ts'

type Env={
  ASSETS:{fetch:(req:Request)=>Promise<Response>}
  RESEND_API_KEY?:string
  QUOTE_TO_EMAIL?:string
  QUOTE_FROM_EMAIL?:string
  QUOTE_WEBHOOK_URL?:string
}
const maxBytes=12_288
const limits:Record<string,number>={
  Name:160,Company:160,'Email or phone':160,'Site address':160,Service:100,
  Cadence:60,Size:60,Turnaround:90,Window:120,Access:900
}
const reply=(status:number,code:string)=>Response.json({sent:code==='sent',code},{
  status,headers:{'Cache-Control':'no-store'}
})
const isEmail=(s:string)=>/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s)

async function payload(req:Request){
  if(Number(req.headers.get('content-length'))>maxBytes)throw RangeError()
  const reader=req.body?.getReader()
  if(!reader)throw Error()
  const buffer=new Uint8Array(maxBytes)
  let length=0
  while(true){
    const {done,value}=await reader.read()
    if(done)break
    if(length+value.length>maxBytes){void reader.cancel();throw RangeError()}
    buffer.set(value,length)
    length+=value.length
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(0,length)))
}

export async function quote(req:Request,env:Partial<Env>,send:typeof fetch=fetch){
  if(req.method!=='POST')return reply(405,'post_only')
  if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return reply(403,'origin')
  if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reply(415,'json_required')
  let data
  try{data=await payload(req)}catch(error){return error instanceof RangeError?reply(413,'too_large'):reply(400,'invalid_json')}
  if(!data||typeof data!=='object'||Array.isArray(data))return reply(400,'invalid_fields')
  if(data.website!==''||!Number.isSafeInteger(data.elapsedMs)||data.elapsedMs<1800)return reply(422,'review')
  const fields:Record<string,string>={}
  for(const [key,limit] of Object.entries(limits)){
    const value=data[key]??''
    if(typeof value!=='string'||value.length>limit||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)||
      (key!=='Access'&&/[\r\n]/.test(value)))return reply(400,'invalid_fields')
    if(value.trim())fields[key]=value.trim()
  }
  const contact=fields['Email or phone']||''
  const phone=/^[+()\d.\s-]+$/.test(contact)&&/^\d{7,15}$/.test(contact.replace(/\D/g,''))
  if(!fields.Name||!fields['Site address']||!fields.Cadence||
    ![...services,'Thermal interest list only'].includes(fields.Service)||(!isEmail(contact)&&!phone))return reply(400,'invalid_fields')
  const subject=brand.name+' · '+(fields.Service==='Thermal interest list only'?'Thermal interest':'Flight request')
  const text=[subject,'',...Object.entries(fields).map(([k,v])=>k+' — '+v)].join('\n')
  const headers:Record<string,string>={'Content-Type':'application/json','Accept':'application/json'}
  let url:string,body:object
  let formspree=false
  const email=Boolean(env.RESEND_API_KEY&&env.QUOTE_TO_EMAIL)
  if(email){
    url='https://api.resend.com/emails'
    headers.Authorization='Bearer '+env.RESEND_API_KEY
    headers['User-Agent']='upstate-aerial-ops/1.0'
    body={from:env.QUOTE_FROM_EMAIL||'onboarding@resend.dev',to:[env.QUOTE_TO_EMAIL],subject,text,
      ...(isEmail(contact)?{reply_to:contact}:{})}
  }else if(env.QUOTE_WEBHOOK_URL){
    let hook:URL
    try{hook=new URL(env.QUOTE_WEBHOOK_URL)}catch{return reply(503,"unconfigured")}
    if(!hook||hook.protocol!=='https:'||hook.username||hook.password)return reply(503,'unconfigured')
    url=hook.href
    if(hook.hostname==='formspree.io'){
      if(!/^\/f\/[a-z0-9_-]+\/?$/i.test(hook.pathname))return reply(503,'unconfigured')
      formspree=true
      // Only pass the site's origin for Formspree's domain check, never visitor headers.
      headers.Referer=new URL(req.url).origin+'/'
      const {Name,Company,Access,'Email or phone':sender,...scope}=fields
      body={
        subject,name:Name,company:Company,
        ...(phone?{phone:sender}:{email:sender}),
        ...scope,message:Access||fields.Service+' at '+fields['Site address']
      }
    }else if(hook.hostname==='hooks.slack.com'){
      body={blocks:[{type:'section',text:{type:'plain_text',text}}]}
    }else if(['discord.com','discordapp.com'].includes(hook.hostname)){
      body={embeds:[{description:text}],allowed_mentions:{parse:[]}}
    }else body=fields
  }else return reply(503,'unconfigured')
  try{
    const result=await send(url,{method:'POST',body:JSON.stringify(body),headers,redirect:'manual',signal:AbortSignal.timeout(9000)})
    if(formspree&&result.status===429)return reply(429,'rate_limited')
    if(!result.ok){
      console.error('quote_upstream_status',result.status)
      return reply(502,'provider_error')
    }
    if(formspree){
      // Formspree returns a JSON acknowledgement. Never navigate to a provider URL.
      const ack=await result.json() as {next?:unknown;ok?:unknown;error?:unknown;errors?:unknown}
      if(!ack||ack.error||ack.errors||ack.ok===false||
        (ack.ok!==true&&typeof ack.next!=='string'))return reply(502,'provider_error')
    }
    if(email){
      const accepted=await result.json() as {id?:string}
      if(!accepted?.id)return reply(502,'provider_error')
    }
    return reply(200,'sent')
  }catch(error){
    console.error('quote_upstream_error',error instanceof Error?error.name:'unknown')
    return reply(502,'provider_error')
  }
}

export default {
  async fetch(req:Request,env:Env){
    const url=new URL(req.url)
    if(url.pathname==='/api/quote')return quote(req,env)
    if(url.pathname.startsWith('/api/'))return reply(404,'not_found')
    const result=await env.ASSETS.fetch(req)
    if(req.method!=='GET'||!result.ok||!result.headers.get('content-type')?.includes('text/html'))return result
    // Provide absolute share and canonical URLs on workers.dev and on a custom domain.
    const html=(await result.text()).replaceAll('content="/og-card.png"', 'content="'+url.origin+'/og-card.png"')
      .replace('property="og:url" content="/"','property="og:url" content="'+url.origin+'/"')
      .replace('rel="canonical" href="/"','rel="canonical" href="'+url.origin+'/"')
    return new Response(html,{headers:{'Content-Type':'text/html;charset=UTF-8','Cache-Control':'no-cache'}})
  }
}
