import type {Capture,Job,Photo} from '@ops/brand'

export const target=20_000_000
// All sizes are bytes of the final data URLs, including base64 expansion.
// Redistribute the unused allowance of small captures to larger ones.
export function budget(sizes:number[],overhead:number){
  let remaining=target-1-overhead
  const sorted=[...sizes].sort((a,b)=>a-b)
  let allowance=0
  for(const [index,size] of sorted.entries()){
    allowance=Math.max(0,Math.floor(remaining/(sizes.length-index)))
    if(size>allowance)break
    remaining-=size
  }
  const bytes=overhead+sizes.reduce((sum,size)=>sum+size,0)
  const projected=overhead+sizes.reduce((sum,size)=>sum+Math.min(size,allowance),0)
  const edge=Math.min(3000,Math.max(640,Math.round(Math.sqrt(allowance*3.5))))
  const quality=sizes.length<=5 ? .91 : sizes.length<=10 ? .86 : .82
  return {allowance,bytes,projected,edge,quality}
}
export function captures(job:Job){
  return job.photos.flatMap(p=>p.comparison?[p,p.comparison.prior]:[p])
}
export const raster=(p:Capture)=>!p.src.startsWith('data:image/svg+xml')
export function projectedJob(job:Job,replace:(p:Capture)=>string){
  return {...job,photos:job.photos.map(p=>({...p,src:replace(p),comparison:p.comparison&&{
    ...p.comparison,prior:{...p.comparison.prior,src:replace(p.comparison.prior)}
  }}))}
}

async function fit<T extends Capture>(p:T,plan:ReturnType<typeof budget>):Promise<T>{
  if(!raster(p)||p.src.length<=plan.allowance)return p
  const image=new Image()
  image.src=p.src
  await image.decode()
  const canvas=document.createElement('canvas')
  try{
    let edge=plan.edge
    for(let attempt=0;attempt<10;attempt++){
      const ratio=Math.min(1,edge/Math.max(image.naturalWidth,image.naturalHeight))
      canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio))
      canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio))
      const ctx=canvas.getContext('2d')
      if(!ctx)break
      ctx.fillStyle='white'
      ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(image,0,0,canvas.width,canvas.height)
      const src=canvas.toDataURL('image/jpeg',Math.max(.55,plan.quality-attempt*.06))
      if(!src.startsWith('data:image/jpeg;'))break
      if(src.length<=plan.allowance)return {...p,src,aspect:canvas.width/canvas.height}
      edge=Math.floor(Math.max(canvas.width,canvas.height)*Math.min(.94,Math.sqrt(plan.allowance/src.length)*.99))
      if(edge<320)break
    }
    throw Error('Budget too small')
  }finally{
    canvas.width=canvas.height=0
    image.removeAttribute('src')
  }
}
export async function fitForEmail(job:Job,plan:ReturnType<typeof budget>){
  const photos:Photo[]=[]
  for(const photo of job.photos){
    const current=await fit(photo,plan)
    const pair=photo.comparison
    photos.push(pair?{...current,comparison:{...pair,prior:await fit(pair.prior,plan)}}:current)
  }
  return {...job,photos}
}
