import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {brand,Logo,services,demoJob,type Job,type Photo} from '@ops/brand'
import {download,ingest,loadDraft,newJob,parseProject,saveDraft} from './storage'
import {Editor} from './Editor'
import {Report} from './Report'
import './studio.css'
import './print.css'

document.title='Report Studio | '+brand.name
const sections=[
  ['Project',[['id','Job ID'],['title','Report title'],['service','Service type']]],
  ['Client & site',[['client','Client name'],['organization','Organization'],['address','Property address']]],
  ['Pilot & aircraft',[['date','Flight date'],['pilot','Pilot name'],['certificate','FAA Part 107 certificate #'],['aircraft','Aircraft model'],['registration','FAA registration #']]],
  ['Flight log',[['weather','Weather'],['wind','Wind speed'],['visibility','Visibility'],['laanc','LAANC / authorization reference']]],
  ['Report notes',[['summary','Executive summary'],['overview','Site overview notes']]]
] as const
function Mission({job,update}:{job:Job;update:(patch:Partial<Job>)=>void}){
  return <div className="mission">{sections.map(([title,fields])=><section key={title}>
    <h3>{title}</h3><div className="inputs">
    {fields.map(([key,label])=><label key={key} className="field">{label}
      {key==='service'?<select value={job.service} onChange={e=>update({service:e.target.value})}>{services.map(s=><option key={s}>{s}</option>)}</select>:
      key==='summary'||key==='overview'?<textarea value={job[key]} rows={5} maxLength={3000} onChange={e=>update({[key]:e.target.value})}/>:
      <input type={key==='date'?'date':'text'} maxLength={key==='address'?130:80} value={job[key]} onChange={e=>update({[key]:e.target.value})}/>}
    </label>)}</div>
  </section>)}</div>
}
function App({initial,storageError}:{initial:Job;storageError:boolean}){
  const [job,set]=useState(initial)
  const [saving,status]=useState(storageError?'Storage unavailable · save a file':'Local draft')
  const [screen,show]=useState<'mission'|'photos'|'preview'>('mission')
  const [index,select]=useState(0)
  const [busy,wait]=useState(false),[message,tell]=useState('')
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
    if((job.demo||photos.length||job.client||job.address||JSON.stringify(job)!==JSON.stringify(initial)||initial.organization||initial.summary||initial.pilot)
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
    for(const f of files){
      try{next.push(await ingest(f))}catch{ /* report skipped files below */ }
    }
    if(next.length){
      update({photos:[...photos,...next],cover:job.cover||next[0].id})
      select(photos.length)
    }
    tell(next.length===files.length?'':(files.length-next.length)+' unreadable or unsupported file(s) skipped. Choose JPEG or PNG.')
    wait(false)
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
          {preview?<button className="btn primary" onClick={async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,img=>img.decode().catch(()=>{})));window.print()}}>Print / Save as PDF</button>:
          <button disabled={busy} className="btn primary" onClick={()=>show('preview')}>Preview & Export PDF</button>}
        </div>
      </div>
      <nav><button aria-pressed={screen==='mission'} onClick={()=>show('mission')}>Mission details</button>
        <button aria-pressed={screen==='photos'} onClick={()=>show('photos')}>Photos & annotations ({photos.length})</button>
        {preview&&<span>US Letter · 100% scale · Disable browser headers and footers</span>}</nav>
      {message&&<p role="alert">{message}</p>}
      {screen==='mission'&&<Mission job={job} update={update}/>}
      {screen==='photos'&&<>
        <button className="drop" disabled={busy} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(Array.from(e.dataTransfer.files))}} onClick={()=>input.current?.click()}>
          + Drop photos or browse <span>JPEG / PNG · Files stay on this device</span></button>
        <input hidden ref={input} type="file" accept="image/jpeg,image/png" multiple onChange={e=>{add(Array.from(e.target.files??[]));e.target.value=''}}/>
        {photo&&<fieldset disabled={busy}>
          <div className="strip">{photos.map((p,i)=><button key={p.id} aria-pressed={index===i} onClick={()=>select(i)}>
            <img src={p.src} alt={p.name}/><span>{i+1} {p.id===job.cover?' / Cover':''}</span>
          </button>)}</div>
          <div className="controls"><strong>{photo.name}</strong>
            <button disabled={!index} onClick={()=>move(index-1)}>← Earlier</button>
            <button disabled={index===photos.length-1} onClick={()=>move(index+1)}>Later →</button>
            <button disabled={photo.id===job.cover} onClick={()=>update({cover:photo.id})}>Set as cover</button>
            <button className="danger" onClick={remove}>Remove photo</button>
          </div>
          <Editor key={photo.id} photo={photo} offset={photos.slice(0,index).reduce((n,p)=>n+p.marks.length,0)}
            update={next=>set(prev=>({...prev,photos:prev.photos.map(p=>p.id===next.id?next:p)}))}/>
        </fieldset>}
      </>}
      {preview&&(!photos.length||!job.client||!job.pilot||!job.address||photos.some(p=>p.marks.some(m=>!m.zone||!m.note)))&&<p role="alert">Draft has missing client, pilot, address, photo or finding details. Review before sharing.</p>}
    </main>
    {preview&&<Report job={job}/>}
    <footer className="no-print">Local storage only · Save a project file before clearing browser data or switching devices. {brand.disclaimer}</footer>
  </>
}
const root=createRoot(document.getElementById('root')!)
loadDraft().then(job=>root.render(<App initial={job??newJob()} storageError={false}/>))
  .catch(()=>root.render(<App initial={newJob()} storageError={true}/>))
