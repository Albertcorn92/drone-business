import {upgrade,type Job,type Capture} from '@ops/brand'

// Large, immutable image data is separate from the frequently changing notes.
let connection:Promise<IDBDatabase>
function connect(){
  return connection??=new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('flight-studio',3)
    req.onupgradeneeded=()=>{
      if(!req.result.objectStoreNames.contains('jobs'))req.result.createObjectStore('jobs')
      if(!req.result.objectStoreNames.contains('images'))req.result.createObjectStore('images')
      req.result.createObjectStore('flights',{keyPath:'key'})
    }
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
let previous=new Map<string,string>()
export async function loadDraft(){
  const db=await connect()
  return new Promise<Job|undefined>((resolve,reject)=>{
    const tx=db.transaction(['jobs','images'])
    const job=tx.objectStore('jobs').get('current')
    const keys=tx.objectStore('images').getAllKeys()
    const values=tx.objectStore('images').getAll()
    tx.onabort=()=>reject(tx.error)
    tx.oncomplete=()=>{
      const j:Job|undefined=job.result
      if(!j)return resolve(undefined)
      if(j.version===1)return resolve(upgrade(j))
      previous=new Map(keys.result.map((k,i)=>[String(k),values.result[i]]))
      for(const p of j.photos){
        p.src=previous.get(p.id)??''
        if(p.comparison)p.comparison.prior.src=previous.get(p.comparison.prior.id)??''
        if(!p.src||(p.comparison&&!p.comparison.prior.src))return reject(Error('Missing image'))
      }
      resolve(upgrade(j))
    }
  })
}
async function write(job:Job){
  const db=await connect()
  const next=new Map<string,string>()
  function detach<T extends Capture>(photo:T){
    next.set(photo.id,photo.src)
    return {...photo,src:''}
  }
  const photos=job.photos.map(p=>({...detach(p),comparison:p.comparison&&{
    ...p.comparison,prior:detach(p.comparison.prior)
  }}))
  await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction(['jobs','images'],'readwrite')
    const images=tx.objectStore('images')
    tx.oncomplete=()=>resolve()
    tx.onabort=()=>reject(tx.error)
    for(const [id,src] of next)if(previous.get(id)!==src)images.put(src,id)
    for(const id of previous.keys())if(!next.has(id))images.delete(id)
    tx.objectStore('jobs').put({...job,photos},'current')
  })
  previous=next
}
let queued=Promise.resolve()
export function saveDraft(job:Job){
  const result=queued.then(()=>write(job))
  queued=result.catch(()=>{})
  return result
}

export async function flightTable<T>(action:(table:IDBObjectStore)=>IDBRequest<T>,write=false){
  const db=await connect()
  return new Promise<T>((resolve,reject)=>{
    const tx=db.transaction('flights',write?'readwrite':'readonly')
    const req=action(tx.objectStore('flights'))
    tx.oncomplete=()=>resolve(req.result)
    tx.onabort=()=>reject(tx.error)
  })
}
