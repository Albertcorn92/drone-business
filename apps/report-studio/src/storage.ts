import exifr from 'exifr'
import {blank,demoJob,initials,labels,type Job,type Photo,type Telemetry,type Mark} from '@ops/brand'

export function newJob(){
  const year=new Date().getFullYear(), key='job-sequence-'+year
  let serial=String(Date.now()).slice(-7)
  try{
    serial=String(Number(localStorage.getItem(key))+1).padStart(3,'0')
    localStorage.setItem(key,serial)
  }catch{ /* unique fallback for restricted storage */ }
  return blank(initials+'-'+year+'-'+serial)
}
let db:Promise<IDBDatabase>|undefined
async function draft(action:'load'|'save',job?:Job){
  db??=new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('flight-studio',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('jobs')
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
  const connection=await db
  return new Promise<Job|undefined>((resolve,reject)=>{
    const transaction=connection.transaction('jobs',action==='load'?'readonly':'readwrite')
    const jobs=transaction.objectStore('jobs')
    const request=action==='load'?jobs.get('current'):jobs.put(job,'current')
    transaction.oncomplete=()=>resolve(action==='load'?request.result:undefined)
    transaction.onabort=()=>reject(transaction.error)
  })
}
export const loadDraft=()=>draft('load')
export const saveDraft=(j:Job)=>draft('save',j)

function read(file:File){
  return new Promise<string>((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(String(reader.result))
    reader.onerror=()=>reject(reader.error)
    reader.readAsDataURL(file)
  })
}
async function ratio(src:string){
  const image=new Image()
  image.src=src
  await image.decode()
  return image.naturalWidth/image.naturalHeight
}
export async function ingest(file:File):Promise<Photo>{
  if(!['image/jpeg','image/png'].includes(file.type))throw Error('Choose JPEG or PNG files.')
  const src=await read(file)
  const aspect=await ratio(src)
  const e=await exifr.parse(file).catch(()=>null) || {}
  const coordinate=(n:unknown)=>typeof n==='number'?n.toFixed(6):''
  const timestamp=e.DateTimeOriginal??e.CreateDate
  const time=timestamp instanceof Date?timestamp.toLocaleString('sv-SE'):String(timestamp??'')
  const exposure=Number(e.ExposureTime)
  const data:Telemetry={
    latitude:coordinate(e.latitude),longitude:coordinate(e.longitude),
    altitude:e.GPSAltitude==null?'':String((e.GPSAltitudeRef===1?-1:1)*e.GPSAltitude),
    time,make:String(e.Make??''),model:String(e.Model??''),iso:String(e.ISO??''),
    focal:String(e.FocalLength??''),shutter:exposure>0&&exposure<1?'1/'+Math.round(1/exposure):String(e.ExposureTime??'')
  }
  return {id:crypto.randomUUID(),name:file.name,src,aspect,marks:[],data}
}
export function download(job:Job){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(job)],{type:'application/json'}))
  a.download=(job.id.replace(/[^a-z0-9_-]/gi,'_')||'project')+'.uao.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function validMark(m:Mark){
  return m&&['Pin','Rectangle','Arrow','Circle'].includes(m.tool)&&
    [m.x,m.y,m.endX,m.endY].every(n=>Number.isFinite(n)&&n>=0&&n<=100)&&
    [0,1,2].includes(m.severity)&&typeof m.zone==='string'&&typeof m.note==='string'
}
export async function parseProject(text:string){
  const job:Job=JSON.parse(text)
  const base=blank('')
  const fail=()=>{throw Error('Invalid or incompatible project file.')}
  if(!job||job.version!==1||!Array.isArray(job.photos)||Object.keys(base).some(k=>typeof job[k as keyof Job]!==typeof base[k as keyof Job]))fail()
  const seen=new Set<string>()
  const examples=demoJob().photos.map(p=>p.src)
  for(const p of job.photos){
    if(!p||!p.id||typeof p.id!=='string'||seen.has(p.id)||typeof p.name!=='string'||typeof p.src!=='string'||
      !Array.isArray(p.marks)||!p.marks.every(validMark)||!p.data||
      Object.keys(labels).some(k=>typeof p.data[k as keyof Telemetry]!=='string'))fail()
    if(examples.includes(p.src))job.demo=true
    else if(!/^data:image\/(jpeg|png);base64,/.test(p.src))fail()
    p.aspect=await ratio(p.src)
    seen.add(p.id)
  }
  if(job.photos.length&&!seen.has(job.cover))job.cover=job.photos[0].id
  return job
}
