import exifr from 'exifr'
import {upgrade,blank,demoJob,initials,labels,type Job,type Photo,type Capture,type Telemetry,type Mark} from '@ops/brand'

export function newJob(){
  const year=new Date().getFullYear(), key='job-sequence-'+year
  let serial=String(Date.now()).slice(-7)
  try{
    serial=String(Number(localStorage.getItem(key))+1).padStart(3,'0')
    localStorage.setItem(key,serial)
  }catch{ /* unique fallback for restricted storage */ }
  return blank(initials+'-'+year+'-'+serial)
}
export type Quality='standard'|'high'|'email'
export function describe(p:Capture){
  const kb=Math.round((p.bytes??new Blob([p.src]).size)/1024)
  return [p.resolution,kb>1024?(kb/1024).toFixed(1)+' MB':kb+' KB'].filter(Boolean).join(' · ')
}

async function optimize(file:File,quality:Quality){
  const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'})
  const canvas=document.createElement('canvas')
  try{
    const resolution=bitmap.width+'×'+bitmap.height
    const factor=Math.min(1,(quality==='high'?3000:2000)/Math.max(bitmap.width,bitmap.height))
    canvas.width=Math.max(1,Math.round(bitmap.width*factor))
    canvas.height=Math.max(1,Math.round(bitmap.height*factor))
    const ctx=canvas.getContext('2d')
    if(!ctx)throw Error('Canvas unavailable')
    ctx.imageSmoothingQuality='high'
    ctx.fillStyle='white'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
    bitmap.close()
    const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(
      b=>b?resolve(b):reject(Error('JPEG encoding failed')),'image/jpeg',quality==='high' ? 0.92 : 0.85))
    return {resolution,bytes:blob.size,src:await read(blob),aspect:canvas.width/canvas.height}
  }finally{
    bitmap.close()
    canvas.width=canvas.height=0
  }
}
function read(file:Blob){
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
export async function ingest(file:File,quality:Quality):Promise<Photo>{
  if(!['image/jpeg','image/png'].includes(file.type))throw Error('Choose JPEG or PNG files.')
  const e=await exifr.parse(file,{tiff:true,exif:true,gps:true,mergeOutput:true}).catch(()=>null) || {}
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
  return {id:crypto.randomUUID(),name:file.name,...await optimize(file,quality),marks:[],data}
}
export function saveFile(id:string,suffix:string,blob:Blob){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=(id.replace(/[^a-z0-9_-]/gi,'_')||'project')+suffix
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export function download(job:Job){
  // Serialize one plate at a time to avoid another job-sized JS string.
  const {photos,...mission}=job
  const chunks:BlobPart[]=[JSON.stringify(mission).slice(0,-1)+',"photos":[']
  photos.forEach((p,i)=>chunks.push(new Blob([i?',':'',JSON.stringify(p)])))
  chunks.push(']}')
  saveFile(job.id,'.uao.json',new Blob(chunks,{type:'application/json'}))
}
function validMark(m:Mark){
  return m&&['Pin','Rectangle','Arrow','Circle'].includes(m.tool)&&
    [m.x,m.y,m.endX,m.endY].every(n=>Number.isFinite(n)&&n>=0&&n<=100)&&
    [0,1,2].includes(m.severity)&&typeof m.zone==='string'&&typeof m.note==='string'
}
export async function parseProject(text:string){
  const job=upgrade(JSON.parse(text))
  const base=blank('')
  const fail=()=>{throw Error('Invalid or incompatible project file.')}
  if(!job||job.version!==3||!Array.isArray(job.photos)||Object.keys(base).some(k=>typeof job[k as keyof Job]!==typeof base[k as keyof Job]))fail()
  const b=job.billing
  if(!b||Object.keys(base.billing).some(k=>typeof b[k as keyof typeof b]!==typeof base.billing[k as keyof typeof b])||
     !Array.isArray(b.items)||!b.items.every(item=>item&&[item.description,item.rate,item.qty].every(v=>typeof v==='string')))fail()
  const seen=new Set<string>()
  const examples=demoJob().photos.map(p=>p.src)
  async function validate(p:Capture){
    if(!p||!p.id||typeof p.id!=='string'||seen.has(p.id)||typeof p.name!=='string'||typeof p.src!=='string'||
      (p.resolution!==undefined&&typeof p.resolution!=='string')||
      (p.bytes!==undefined&&!Number.isFinite(p.bytes))||!p.data||
      Object.keys(labels).some(k=>typeof p.data[k as keyof Telemetry]!=='string'))fail()
    if(examples.includes(p.src))job.demo=true
    else if(!/^data:image\/(jpeg|png);base64,/.test(p.src))fail()
    p.aspect=await ratio(p.src)
    seen.add(p.id)
  }
  for(const p of job.photos){
    await validate(p)
    if(!Array.isArray(p.marks)||!p.marks.every(validMark))fail()
    if(p.comparison!==undefined){
      if(!p.comparison||typeof p.comparison.priorDate!=='string'||typeof p.comparison.currentDate!=='string')fail()
      await validate(p.comparison.prior)
    }
  }
  if(job.photos.length&&!seen.has(job.cover))job.cover=job.photos[0].id
  return job
}
