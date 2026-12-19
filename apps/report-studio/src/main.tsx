import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {brand,Logo,services,blank,demoJob,type Job,type Photo} from '@ops/brand'
import {download,ingest,newJob,parseProject,describe,type Quality} from './storage'
import {loadDraft,saveDraft} from './draft'
import {Editor} from './Editor'
import {Report} from './Report'
import './studio.css'
import './print.css'
import './ops.css'
import {Billing,Invoice} from './Billing'
import {FlightLog,saveMission} from './FlightLog'
import {Meter,megabytes} from './Meter'

document.title='Report Studio | '+brand.name
const sections=[
  ['Project',[['id','Job ID'],['title','Report title'],['service','Service type']]],
  ['Client & site',[['client','Client name'],['organization','Organization'],['address','Property address']]],
  ['Pilot & aircraft',[['date','Flight date'],['pilot','Pilot name'],['certificate','Part 107 # (if verified)'],['aircraft','Aircraft model'],['registration','FAA registration # (if verified)']]],
  ['Flight log',[['weather','Weather'],['wind','Wind speed'],['visibility','Visibility'],['maxAltitude','Max altitude (AGL)'],['temperature','Temperature (optional)'],['duration','Flight duration (min)'],['laanc','LAANC / authorization reference']]],
  ['Report notes',[['summary','Executive summary'],['overview','Site overview notes']]]
] as const
function Mission({job,update}:{job:Job;update:(patch:Partial<Job>)=>void}){
  return <div className="mission">{sections.map(([title,fields])=><section key={title}>
    <h3>{title}</h3><div className="inputs">
    {fields.map(([key,label])=><label key={key} className="field">{label}
      {key==='service'?<select value={job.service} onChange={e=>update({service:e.target.value})}>{services.map(s=><option key={s}>{s}</option>)}</select>:
      key==='summary'||key==='overview'?<textarea value={job[key]} rows={5} maxLength={3000} onChange={e=>update({[key]:e.target.value})}/>:
      <input type={key==='date'?'date':key==='duration'?'number':'text'} min={key==='duration'?1:undefined} maxLength={key==='address'?130:80} value={job[key]} onChange={e=>update({[key]:e.target.value})}/>}
    </label>)}</div>
  </section>)}</div>
}
function App({initial,storageError}:{initial:Job;storageError:boolean}){
  const [job,set]=useState(initial)
  const [saving,status]=useState(storageError?'Storage unavailable · save a file':'Local draft')
  const [screen,show]=useState<'mission'|'photos'|'preview'|'billing'|'log'>('mission')
  const [index,select]=useState(0)
  const [busy,wait]=useState(false),[message,tell]=useState('')
  const [quality,qualitySet]=useState<Quality>('standard')
  const priorFile=useRef<HTMLInputElement>(null)
  const file=useRef<HTMLInputElement>(null), input=useRef<HTMLInputElement>(null)
  useEffect(()=>{
    if(storageError)return
    let current=true
    status('Saving…')
    saveDraft(job).then(()=>{if(current)status('Saved on this device')}).catch(()=>{if(current)status('Draft save failed · save a file')})
    return ()=>{current=false}
  },[job,storageError])
  const {photos}=job,photo=photos[index]
  const update=(patch:Partial<Job>)=>set(prev=>({...prev,...patch}))
  function replace(next:Job){
    const empty=blank(job.id)
    if((job.photos.length||Object.keys(empty).some(key=>key!=='photos'&&JSON.stringify(job[key as keyof Job])!==JSON.stringify(empty[key as keyof Job])))
      &&!confirm('Replace the current local draft? Save a project file first to keep it.'))return
    set(next);show(next.demo?'photos':'mission');select(0);tell('')
  }
  async function open(project:File){
    wait(true)
    try{replace(await parseProject(await project.text()))}
    catch{tell('Could not open this project. Check that it is a valid .uao.json file. Your draft is unchanged.')}
    finally{wait(false)}
  }
  async function add(files:File[]){
    if(!files.length||busy)return
    wait(true);tell('Reading photos locally…')
    const next:Photo[]=[]
    for(const [i,f] of files.entries()){
      tell('Optimizing photo '+(i+1)+' of '+files.length+' on this device…')
      try{next.push(await ingest(f,quality))}catch{ /* report skipped files below */ }
    }
    if(next.length){
      update({photos:[...photos,...next],cover:job.cover||next[0].id})
      select(photos.length)
    }
    tell(next.length===files.length?'':(files.length-next.length)+' unreadable or unsupported file(s) skipped. Choose JPEG or PNG.')
    wait(false)
  }
  function edit(photo:Photo){
    set(prev=>({...prev,photos:prev.photos.map(p=>p.id===photo.id?photo:p)}))
  }
  async function compare(file:File){
    wait(true);tell('Optimizing prior capture…')
    try{
      const prior=await ingest(file,quality)
      edit({...photo,comparison:{prior,priorDate:prior.data.time.slice(0,10),currentDate:photo.data.time.slice(0,10)||job.date}})
      tell('')
    }catch{tell('Could not read prior capture. Choose a JPEG or PNG.')}
    finally{wait(false)}
  }
  async function interactive(){
    wait(true)
    tell('Preparing interactive report on this device…')
    try{
      const {exportViewer}=await import('./Viewer')
      const size=await exportViewer(job,quality==='email')
      tell('Interactive report prepared · '+megabytes(size)+'. Review the file before sharing.')
    }
    catch{tell('Could not generate the viewer. Save your project and try a smaller batch.')}
    finally{wait(false)}
  }
  function move(to:number){
    const list=photos.slice()
    list.splice(index,1);list.splice(to,0,photo)
    update({photos:list});select(to)
  }
  function remove(){
    if(!confirm('Remove this photo and all its findings?'))return
    const list=photos.filter(p=>p!==photo)
    update({photos:list,cover:job.cover===photo.id?(list[0]?.id||''):job.cover})
    select(Math.max(0,index-1))
  }
  const preview=screen==='preview'
  return <>
    <header className="no-print">
      <div><Logo/><span>Report Studio</span></div>
      <div><small role="status">{saving}</small>
      <details className="settings"><summary>Studio settings</summary><div>
        <label className="field">Photo & export quality<select disabled={busy} value={quality} onChange={e=>qualitySet(e.target.value as Quality)}>
          <option value="standard">Standard · 2000px / 85% JPEG</option>
          <option value="email">Email-Safe (&lt;20 MB)</option>
          <option value="high">High · 3000px / 92% JPEG</option>
        </select></label><p>Email-Safe uses Standard for new photos and fits existing images to the HTML budget at export. PDF and saved photos are unchanged.</p>
      </div></details>
      <button disabled={busy} onClick={()=>replace(newJob())}>New job</button>
      <button disabled={busy} onClick={()=>file.current?.click()}>Load project file</button>
      <input hidden ref={file} type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)open(f);e.target.value=''}}/>
      <button className="btn ghost" disabled={busy} onClick={()=>download(job)}>Save project file</button></div>
    </header>
    <main className="workspace no-print">
      <div className="jobbar">
        <div><p className="spec">{job.id} {job.demo?' / SIMULATED JOB':''}</p><h1>{job.title||'Untitled report'}</h1></div>
        <div className="flex flex-wrap gap-2">
          {!preview&&<button className="btn" disabled={busy} onClick={()=>replace(demoJob())}>Load Demo Roof Report</button>}
          <button className="btn" disabled={busy||!photos.length} onClick={interactive}>Export Interactive HTML Report</button>
          {preview?<button className="btn primary" onClick={async()=>{await document.fonts.ready;for(const img of document.images)await img.decode().catch(()=>{});window.print()}}>Print / Save as PDF</button>:
          <button disabled={busy} className="btn primary" onClick={()=>show('preview')}>Preview & Export PDF</button>}
        </div>
      </div>
      <Meter job={job} email={quality==='email'}/>
      <nav><button aria-pressed={screen==='mission'} onClick={()=>show('mission')}>Mission details</button>
        <button aria-pressed={screen==='photos'} onClick={()=>show('photos')}>Photos & annotations ({photos.length})</button>
        <button aria-pressed={screen==='billing'} onClick={()=>{show('billing');tell('')}}>Handoff & Billing</button>
        <button aria-pressed={screen==='log'} onClick={()=>{show('log');tell('')}}>Flight Log</button>
        <label className="layout">Print layout<select value={job.compact?'compact':'detail'} onChange={e=>update({compact:e.target.value==='compact'})}>
          <option value="detail">1-Up Detailed Plates</option><option value="compact">2-Up Compact Plates</option>
        </select></label>
        {preview&&<span>US Letter · 100% scale · Disable browser headers and footers</span>}</nav>
      {message&&<p role="alert">{message}</p>}
      {screen==='mission'&&<>
        <div className="opsHeading" style={{marginBottom:14}}>
          <span className="spec">Mission & flight record</span>
          <button className="btn" disabled={busy} onClick={async()=>{wait(true);tell(await saveMission(job));wait(false)}}>Save to Local Flight Log</button>
        </div>
        <Mission job={job} update={update}/>
      </>}
      {screen==='billing'&&<Billing job={job} change={billing=>update({billing})}/>}
      {screen==='log'&&<FlightLog/>}
      {screen==='photos'&&<>
        <button className="drop" disabled={busy} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(Array.from(e.dataTransfer.files))}} onClick={()=>input.current?.click()}>
          + Drop photos or browse <span>JPEG / PNG · Files stay on this device</span></button>
        <input hidden ref={input} type="file" accept="image/jpeg,image/png" multiple onChange={e=>{add(Array.from(e.target.files??[]));e.target.value=''}}/>
        {photo&&<fieldset disabled={busy}>
          <div className="strip">{photos.map((p,i)=><button key={p.id} aria-pressed={index===i} onClick={()=>select(i)}>
            <img loading="lazy" src={p.src} alt={p.name}/><small>{describe(p)}</small><span>{i+1} {p.id===job.cover?' / Cover':''}{p.comparison?' / Pair':''}</span>
          </button>)}</div>
          <div className="controls"><input aria-label="Plate title" maxLength={75} value={photo.name} onChange={e=>edit({...photo,name:e.target.value})}/>
            <button disabled={!index} onClick={()=>move(index-1)}>← Earlier</button>
            <button disabled={index===photos.length-1} onClick={()=>move(index+1)}>Later →</button>
            <button disabled={photo.id===job.cover} onClick={()=>update({cover:photo.id})}>Set as cover</button>
            <button className="danger" onClick={remove}>Remove photo</button>
          </div>
          <div className="compare">
            <strong>Comparison Plate</strong>
            <input ref={priorFile} type="file" hidden accept="image/jpeg,image/png" onChange={e=>{const f=e.target.files?.[0];if(f)compare(f);e.target.value=''}}/>
            <button className="btn" onClick={()=>priorFile.current?.click()}>{photo.comparison?'Replace prior capture':'Attach prior capture'}</button>
            {photo.comparison?<><img src={photo.comparison.prior.src} alt="Prior capture"/>
              {(['priorDate','currentDate'] as const).map(k=><label className="field" key={k}>{k==='priorDate'?'Prior Capture':'Current Capture'}
                <input type="date" value={photo.comparison![k]} onChange={e=>edit({...photo,comparison:{...photo.comparison!,[k]:e.target.value}})}/></label>)}
              <button className="danger" onClick={()=>{if(confirm('Remove prior capture?'))edit({...photo,comparison:undefined})}}>Remove comparison</button>
            </>:<span>Use a matching angle. Mark the current image below.</span>}
          </div>
          <Editor key={photo.id} photo={photo} offset={photos.slice(0,index).reduce((n,p)=>n+p.marks.length,0)}
            update={edit}/>
        </fieldset>}
      </>}
      {preview&&(!photos.length||!job.client||!job.pilot||!job.address||photos.some(p=>p.marks.some(m=>!m.zone||!m.note)))&&<p role="alert">Draft has missing client, pilot, address, photo or finding details. Review before sharing.</p>}
    </main>
    {screen==='billing'&&<Invoice job={job}/>}
    {preview&&<Report job={job}/>}
    <footer className="no-print">Local storage only · Save a project file before clearing browser data or switching devices. {brand.disclaimer}</footer>
  </>
}
const root=createRoot(document.getElementById('root')!)
loadDraft().then(job=>root.render(<App initial={job??newJob()} storageError={false}/>))
  .catch(()=>root.render(<App initial={newJob()} storageError={true}/>))
