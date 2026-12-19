import type {Job} from '@ops/brand'

export const columns={
  id:'Job ID',date:'Flight date',address:'Property / city',aircraft:'Aircraft',registration:'FAA registration',
  pilot:'Pilot',laanc:'LAANC reference',maxAltitude:'Max altitude AGL',weather:'Weather',wind:'Wind',
  duration:'Minutes',source:'Record type'
}
export type Flight=Record<keyof typeof columns,string>&{key:string}
export function record(j:Job):Flight{
  const {id,date,address,aircraft,registration,pilot,laanc,maxAltitude,weather,wind,duration}=j
  const source=j.demo?'Demo':'Mission'
  return {key:JSON.stringify([source,id.trim(),date]),id,date,address,aircraft,registration,pilot,laanc,maxAltitude,weather,wind,duration,source}
}
function escapeField(value:string){
  const safe=/^\s*[=+@-]|^[\t\r\n]/.test(value)?"'"+value:value
  return '"'+safe.replaceAll('"','""')+'"'
}
export function flightCsv(rows:Flight[]){
  const keys=Object.keys(columns) as (keyof typeof columns)[]
  return [Object.values(columns),...rows.map(row=>keys.map(k=>row[k]))]
    .map(row=>row.map(escapeField).join(',')).join('\r\n')+'\r\n'
}
