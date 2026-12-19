import {Area,Estimator,cadence,sizes,timing,type Scope} from './Estimator'
import {useState,useRef, type FormEvent} from 'react'
import {createRoot} from 'react-dom/client'
import {brand, Logo, services, demoJob, Plate, priorities, colors} from '@ops/brand'
import {FlightGraphic} from './FlightGraphic'
import './web.css'

document.title=brand.name+' | '+brand.tagline
const nav=['Services','Sample Report','Workflow','Compliance','FAQ']
const anchor=(name:string)=>name.toLowerCase().replace(' ','-')
const details=[
  ['Roofers, property managers, solar installers and adjusters','Roof overviews, gutter runs, facade detail and an annotated photo index.','Only visible surfaces are recorded. Qualified trades evaluate the images.'],
  ['General contractors and developers','Weekly or monthly fixed-angle photographs and wide site views for progress meetings.','We coordinate access and pause capture around crews or moving vehicles.'],
  ['Plaza managers, HOAs and paving contractors','Wide views and details of visible cracking, striping and surface water.','Capture takes place during a controlled traffic window.'],
  ['Facility teams and tower or silo operators','Close-ups of upper fittings, exterior finishes and visible connections.','Above 400 ft AGL, stay within a 400 ft radius and at most 400 ft above the structure, subject to lower limits.'],
  ['Commercial brokers, residential agents and owners','High-resolution stills, property context and optional civil twilight exteriors.','Twilight requires compliant lighting. Images do not establish property lines.'],
  ['Growers and land managers','Field overviews and detail photographs of fence lines, water and visible crop conditions.','Visual capture within unaided line of sight. No crop diagnosis.']
]
const workflow=[
  ['Airspace & mission review','We check the site, weather and flight restrictions, then request LAANC authorization where required and available.'],
  ['On-site Part 107 capture','The pilot uses consistent heights, angles and overlap to capture high-resolution stills.'],
  ['EXIF tagging & annotation','We match available GPS and camera data to each photo and number areas for review.'],
  ['Deliverable handoff','Receive a branded PDF, offline interactive viewer and original high-resolution imagery, typically within 24–48 hours of capture.']
]
const specs=[
  ['FAA Part 107',brand.part107Verified?'FAA-certificated remote pilot. Currency checked before flight.':'A current, certificated remote pilot is required for each mission.'],
  ['Registration & Remote ID','Each flight requires verified FAA registration, takeoff weight under 55 lb, active Remote ID and unaided visual line of sight.'],
  ['Controlled airspace','Prior authorization where required through LAANC or FAA DroneZone. Site-specific ceilings apply.'],
  ['Wind & visibility','Wind and gusts must stay within aircraft and site limits. Minimum visibility of 3 statute miles. At least 500 ft below and 2,000 ft horizontally from clouds.'],
  ['Property & privacy','We agree on launch access, capture areas and neighboring privacy limits before arrival.'],
  ['Per-flight liability',brand.coiAvailable?'Certificate of insurance available upon request.':'Coverage and certificate of insurance availability are unconfirmed. Both require verification before booking.']
]
const faq=[
  ['What happens if the weather changes?','If wind, precipitation or visibility makes capture unsafe, we coordinate a new flight window with your site contact.'],
  ['Can you fly near Syracuse Hancock International (KSYR)?','It depends on the exact address, height and time. We check airspace restrictions and obtain any required authorization first. Approval is never guaranteed.'],
  ['When will I get the files?','Most jobs take 24–48 hours after capture. We confirm timing for larger sites and recurring visits in the quote.'],
  ['Can the report confirm damage?','The report identifies what is visible in the photographs. Your contractor, engineer or adjuster evaluates the condition and determines next steps.']
]
function Arrow(){return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>}
function Header(){
  const drawer=useRef<HTMLDialogElement>(null)
  const links=nav.map(n=><a key={n} href={'#'+anchor(n)} onClick={()=>drawer.current?.close()}>{n}</a>)
  return <header><div className="wrap flex items-center justify-between">
    <a href="#top" aria-label={brand.name+' home'}><Logo/></a>
    <nav>{links}</nav>
    <a className="btn primary" href="#quote">Request a Flight <Arrow/></a>
    <button className="toggle" aria-label="Open navigation" aria-haspopup="dialog" onClick={()=>drawer.current?.showModal()}>
      <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.7"><path d="M2 5h18M2 11h18M2 17h18"/></svg>
    </button>
    <dialog ref={drawer} aria-label="Site navigation" onClick={e=>{if(e.target===e.currentTarget)drawer.current?.close()}}>
      <div className="drawer">
        <div><Logo/><button aria-label="Close navigation" onClick={()=>drawer.current?.close()}>×</button></div>
        <nav>{links}</nav>
        <a className="btn primary" href="#quote" onClick={()=>drawer.current?.close()}>Request a Flight <Arrow/></a>
        <span className="spec">{brand.area}</span>
      </div>
    </dialog>
  </div></header>
}
function Hero(){
  return <section className="hero" id="top">
    <div className="wrap">
      <div className="heroText">
        <p className="spec kicker">{brand.area}</p>
        <h1>{brand.tagline}<span>.</span></h1>
        <p className="lede">High-resolution drone imagery and annotated visual reports for roofs, construction sites and commercial properties.</p>
        <div className="flex flex-wrap gap-3">
          <a href="#quote" className="btn primary">Request a Quote <Arrow/></a>
          <a href="#sample-report" className="btn ghost">Inspect Sample Report</a>
        </div>
      </div>
      <FlightGraphic/>
      <div className="telemetry spec"><span>FAA Part 107</span><span>LAANC by site</span><span>Standard ≤ 400 ft AGL</span><span>{brand.area}</span></div>
    </div>
  </section>
}
const symbols=[
  'M2 19 20 6l18 13M7 16v18h26V16M16 34V22h8v12M26 10V5h5v9',
  'M12 36V4l24 9H3l9-9m6 32V13m-6 5 6 6-6 6m18-17v10q3 4 5 0M6 36h18',
  'M3 34 12 6h16l9 28ZM20 9v5m0 4v5m0 5v6M10 24h5m10 0h5',
  'M11 36 20 9l9 27m-15-9h12M16 21l10 6m-12 0 10-6M13 5a10 10 0 0 0 0 12M27 5a10 10 0 0 1 0 12M8 2a15 15 0 0 0 0 18M32 2a15 15 0 0 1 0 18',
  'M4 35V16l12-5V5l18 5v25H4m12 0V11m6 4h6m-6 6h6m-6 6h6M9 21h2m-2 6h2',
  'M3 16 20 5l17 11-17 11ZM3 22l17 11 17-11M9 20 26 9M15 24l17-11',
  'M16 22V8a4 4 0 0 1 8 0v14a8 8 0 1 1-8 0M20 15v14m9-20h5m-5 7h5'
]
function Solutions(){
  const [active,set]=useState(-1)
  return <section id="services" className="pale"><div className="wrap">
    <p className="spec kicker">Services</p><h2>What we document</h2>
    <div className="cards">{services.map((s,i)=><article key={s} className={active===i?'chosen':''}>
      <button aria-expanded={active===i} onClick={()=>set(active===i?-1:i)}>
        <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><path d={symbols[i]}/></svg>
        <span>{s}</span><b>{active===i?'−':'+'}</b>
      </button>
      {active===i&&<dl>{['Ideal clients','Deliverables','Typical turnaround','Part 107 scope'].map((t,j)=><div key={t}><dt>{t}</dt><dd>{[details[i][0],details[i][1],'24–48 hours after capture',details[i][2]][j]}</dd></div>)}</dl>}
    </article>)}</div>
    <div className="future"><strong>Thermal documentation</strong><span>Coming soon</span><a href="#quote-form" onClick={()=>{const field=document.querySelector<HTMLSelectElement>('#category');if(field){field.value='Thermal interest list only';field.dispatchEvent(new Event('input',{bubbles:true}))}}}>Join the interest list →</a></div>
  </div></section>
}
const sample=demoJob()
function Sample(){
  const [index,set]=useState(0), [picked,pick]=useState(-1)
  const photo=sample.photos[index],data=photo.data
  function go(i:number){set((i+3)%3);pick(-1)}
  return <section id="sample-report" className="dark"><div className="wrap">
    <p className="spec kicker">Sample report / Syracuse, NY</p><h2>{sample.title}</h2>
    <div className="sample">
      <div>
        <Plate photo={photo} offset={index} selected={picked} onPick={()=>pick(picked===0?-1:0)}/>
        <div className="readings spec">GPS {data.latitude}, {data.longitude}　 ALT {data.altitude} m　 ISO {data.iso}　 {data.shutter} s　 {data.time}</div>
      </div>
      <div className="index">
        <div className="flex justify-between items-center"><span className="spec">Plate 0{index+1} / 03</span><div><button aria-label="Previous plate" onClick={()=>go(index-1)}>←</button><button aria-label="Next plate" onClick={()=>go(index+1)}>→</button></div></div>
        <h3>{photo.name}</h3>
        {sample.photos.map(({marks:[m]},i)=><button key={i} className={'entry '+(index===i?'active':'')} onClick={()=>{go(i);pick(0)}}>
          <span>#{i+1}　{m.zone}</span>
          {index===i&&<><small style={{borderColor:colors[m.severity]}}>{priorities[m.severity]}</small>
            {picked===0&&<span className="note">{m.note}</span>}</>}
        </button>)}
        <p>Illustrative data and diagrams. Select a pin or finding for notes.</p>
        <a className="btn primary download" href="/Upstate-Aerial-Ops-Demo.pdf" download>Download 5-Page Sample PDF</a>
      </div>
    </div>
  </div></section>
}
function Quote(){
  const [payload,setPayload]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false)
  const opened=useRef(performance.now())
  const form=useRef<HTMLFormElement>(null)
  function apply(scope:Scope){
    const target=form.current!
    for(const [key,value] of Object.entries(scope)){
      const field=target.elements.namedItem(key) as HTMLSelectElement
      field.value=value
    }
    const notes=target.elements.namedItem('Access') as HTMLTextAreaElement
    const original=notes.value.replace(/^Estimated scope · .*?(?:\n|$)/,'')
    notes.value='Estimated scope · '+Object.values(scope).join(' / ')+'\n'+original
    setStatus('Scope applied. Add your site and contact details.');setPayload('')
    document.getElementById('quote-form')!.scrollIntoView({block:'start'})
    target.querySelector('input')?.focus({preventScroll:true})
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(busy)return
    const {website,...fields}=Object.fromEntries(new FormData(event.currentTarget))
    const json=JSON.stringify(fields,null,2)
    setBusy(true);setPayload('');setStatus('')
    try{
      const response=await fetch('/api/quote',{method:'POST',body:JSON.stringify({...fields,website,elapsedMs:Math.floor(performance.now()-opened.current)}),
        headers:{'Content-Type':'application/json',Accept:'application/json'},signal:AbortSignal.timeout(12000)})
      const result=await response.json().catch(()=>null)
      if(response.ok&&result?.sent===true&&result.code==='sent'){
        setStatus('Request Sent');return
      }
      if(result?.code==='review'){setStatus('Please wait a moment, then try again.');return}
      if(result?.code==='invalid_fields'){setStatus('Check your name, site address and email or phone number.');return}
      if([404,405].includes(response.status)||result?.code==='unconfigured'){
        setStatus('Online delivery is unavailable. Nothing was sent.')
      }else if(result?.code==='rate_limited'){
        setStatus('Too many requests. Try again later or use the email option below.')
      }else setStatus('Delivery could not be confirmed. Keep a copy of your request.')
    }catch{setStatus('Delivery could not be confirmed. Keep a copy of your request.')}
    finally{setBusy(false)}
    setPayload(json)
  }
  return <section id="quote" className="pale">
    <Estimator disabled={busy} apply={apply}/>
    <div className="wrap split" id="quote-form">
    <div><p className="spec kicker">Flight request</p><h2>Request a quote</h2><p>Share the address and what you need to see. A request does not book a flight. Flight timing depends on access, airspace and weather.</p></div>
    <form ref={form} method="post" action="/api/quote" aria-busy={busy} onSubmit={submit} onInput={()=>{setPayload('');setStatus('')}}>
      <fieldset disabled={busy}>
        <label className="field">Name<input name="Name" autoComplete="name" required maxLength={160}/></label>
        <label className="field">Company<input name="Company" autoComplete="organization" maxLength={160}/></label>
        <label className="field">Email or phone<input name="Email or phone" autoCapitalize="none" spellCheck={false} required maxLength={160}/></label>
        <label className="field">Site address<input name="Site address" required maxLength={160}/></label>
        <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
        <label className="field">Service category<select id="category" name="Service">{[...services,'Thermal interest list only'].map(n=><option key={n}>{n}</option>)}</select></label>
        <label className="field">Cadence<select name="Cadence">{[...cadence,'Weekly','Other recurring'].map(n=><option key={n}>{n}</option>)}</select></label>
        <label className="field">Site size<select name="Size"><option>To confirm</option>{sizes.map(s=><option key={s}>{s}</option>)}</select></label>
        <label className="field">Requested turnaround<select name="Turnaround">{timing.map(s=><option key={s}>{s}</option>)}</select></label>
        <label className="field wide">Target window<input name="Window" placeholder="Preferred dates or timeframe" maxLength={120}/></label>
        <label className="field wide">Property access notes<textarea name="Access" maxLength={900} placeholder="Site contact and access constraints. Omit access codes."/></label>
        <div className="wide"><button disabled={status==='Request Sent'} className="btn primary">{busy?'Sending…':'Submit request'} <Arrow/></button></div>
      </fieldset>
      <div role="status">{status==='Request Sent'?<div className="sent"><strong>Request Sent</strong><p>Thanks for the site details. Flight timing still requires site and airspace review.</p></div>:<p>{status}</p>}</div>
      {payload&&<div className="flex gap-3 flex-wrap">
        <p className="w-full">Open a draft or copy the details below and email {brand.email}.</p>
        <a className="btn" href={'mailto:'+brand.email+'?subject=Flight%20request&body='+encodeURIComponent(payload)}>Open email</a>
        <button type="button" className="btn" onClick={async()=>{try{await navigator.clipboard.writeText(payload);setStatus('Copied to clipboard.')}catch{setStatus('Select the text below to copy it manually.')}}}>Copy JSON</button>
        <textarea aria-label="Request JSON" readOnly value={payload} rows={8} className="w-full"/></div>}
    </form>
  </div></section>
}
function App(){return <>
  <Header/><main><Hero/><Solutions/><Sample/>
  <section id="workflow"><div className="wrap"><p className="spec kicker">Workflow</p><h2>From flight plan to files</h2>
    <div className="steps">{workflow.map(([name,copy],i)=><div key={name}><b className="spec">0{i+1} /</b><h3>{name}</h3><p>{copy}</p></div>)}</div>
  </div></section>
  <section id="compliance" className="dark"><div className="wrap split"><div><p className="spec kicker">Compliance</p><h2>Operating limits</h2></div>
    <dl>{specs.map(([name,copy])=><div key={name}><dt>{name}</dt><dd>{copy}</dd></div>)}</dl>
  </div></section>
  <section id="faq"><div className="wrap split"><div><p className="spec kicker">FAQ</p><h2>Before your flight</h2></div>
    <div>{faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
  </div></section><Area/><Quote/></main>
  <footer className="dark"><div className="wrap"><Logo/><p>{brand.area} {brand.phone} <a href={'mailto:'+brand.email}>{brand.email}</a></p><p>{brand.disclaimer}</p></div></footer>
</>}
createRoot(document.getElementById('root')!).render(<App/>)
