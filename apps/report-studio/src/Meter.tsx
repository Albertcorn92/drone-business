import {useEffect,useState} from 'react'
import {type Job} from '@ops/brand'
import {budget,target} from './budget'

export const megabytes=(bytes:number)=>(Math.ceil(bytes/10000)/100).toFixed(2)+' MB'
export function Meter({job,email}:{job:Job;email:boolean}){
  const [plan,set]=useState<ReturnType<typeof budget>>()
  useEffect(()=>{
    const timer=setTimeout(async()=>{
      const {estimate}=await import('./Viewer')
      set(estimate(job))
    },160)
    return ()=>clearTimeout(timer)
  },[job])
  if(!plan)return null
  const size=email?plan.projected:plan.bytes
  return <div className="meter">
    <span>HTML estimate · {megabytes(size)} / 20 MB</span>
    <progress aria-label="Estimated attachment size" max={target} value={Math.min(target,size)}/>
    <small>{size>=target?'Over target. Choose Email-Safe or split the job.':email?'Email-Safe · checked on export':'HTML only · allow space for the PDF'}</small>
  </div>
}
