import {useState} from 'react'
import {brand,services} from '@ops/brand'

export const sizes=['Small','Medium','Large commercial']
export const cadence=['One-time','Monthly recurring','Quarterly']
export const timing=['Standard · 24–48 hr','Priority · same-day or next-day']
const packs=[
  ['Roof overview, edge details and rooftop equipment',5],
  ['Site overview, fixed-angle views and work areas',6],
  ['Lot overview, traffic lanes, surface details and inlets',5],
  ['Structure context, exterior connections and upper details',4],
  ['Property context, approaches and exterior elevations',4],
  ['Field overview, fence lines and visible drainage features',5]
] as const
export type Scope={Service:string;Size:string;Cadence:string;Turnaround:string}
export function Estimator({apply,disabled}:{apply:(scope:Scope)=>void;disabled:boolean}){
  const [scope,set]=useState<Scope>({Service:services[0],Size:sizes[0],Cadence:cadence[0],Turnaround:timing[0]})
  const size=sizes.indexOf(scope.Size)
  const [description,base]=packs[services.indexOf(scope.Service)]
  const low=base*[1,2,4][size]
  function field(key:keyof Scope,label:string,items:string[]){
    return <label className="field">{label}<select value={scope[key]} onChange={e=>set({...scope,[key]:e.target.value})}>
      {items.map(item=><option key={item}>{item}</option>)}</select></label>
  }
  return <div className="estimate wrap">
    <div className="choices">
      <p className="spec kicker">Flight planning</p><h2>Mission Scope Estimator</h2>
      <div className="estimateFields">
        {field('Service','Service type',services)}{field('Size','Approximate site size',sizes)}
        {field('Cadence','Visit cadence',cadence)}{field('Turnaround','Turnaround',timing)}
      </div>
    </div>
    <div className="pack" aria-live="polite">
      <span className="spec">Estimated Deliverable Pack</span>
      <h3>{low}–{low+[3,5,8][size]} plates per visit</h3>
      <p>{description}.{scope.Cadence!==cadence[0]?' Repeat angles and comparison views when prior images are available.':''}</p>
      <p>PDF, interactive HTML viewer, EXIF GPS index where available and original stills.</p>
      <p>{scope.Turnaround===timing[0]?'Typical delivery within 24–48 hours after capture.':'Same-day or next-day delivery subject to crew availability and scope.'}</p>
      <strong>{brand.showBallparkPricing?'Indicative base price per visit · '+brand.priceRanges[size]:'Custom quote based on airspace & site access'}</strong>
      <button disabled={disabled} className="btn primary" onClick={()=>apply(scope)}>Apply to Quote Form ↓</button>
    </div>
  </div>
}
export function Area(){
  return <div className="area dark"><div className="wrap">
    <div><span className="spec">01 / Local service</span><h3>Syracuse & Onondaga County</h3>
      <p>{brand.travelRadiusMiles?'Standard travel within '+brand.travelRadiusMiles+' miles of Syracuse.':'Travel radius and fees confirmed by site address from Syracuse.'}</p></div>
    <div><span className="spec">02 / Central NY</span><h3>Regional coverage</h3>
      <p>Oswego, Madison, Cayuga and Oneida counties. Group multiple sites into one travel request.</p></div>
    <div><span className="spec">03 / KSYR airspace</span><h3>Hancock International</h3>
      <p>We check each site and coordinate through LAANC where applicable. Required authorization must be in place before flight.</p></div>
  </div></div>
}
