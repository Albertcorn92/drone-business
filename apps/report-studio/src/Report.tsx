import {brand,colors,Logo,Plate,priorities,labels,type Job,type Mark,type Telemetry} from '@ops/brand'
import {Fragment,type ReactNode} from 'react'

type Row={mark:Mark;plate:number;number:number}
const pad=(n:number)=>String(n).padStart(2,'0')
function Cells({items}:{items:[string,string][]}) {
  return <dl className="cells">{items.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value||'—'}</dd></div>)}</dl>
}
function Table({rows}:{rows:Row[]}){
  return <table><thead><tr><th>#</th><th>Plate</th><th>Priority</th><th>Zone</th><th>Observation</th></tr></thead>
    <tbody>{rows.map(({mark:m,plate,number})=><tr key={number}>
      <td>{number}</td><td>{pad(plate)}</td><td><i style={{background:colors[m.severity]}}/>{priorities[m.severity]}</td>
      <td>{m.zone||'—'}</td><td>{m.note||'—'}</td>
    </tr>)}</tbody></table>
}
// Reserve space for the masthead and footer, then group paragraphs and complete rows.
type Section = {cost:number; content:ReactNode}
function paginate(blocks:Section[],limit:number){
  const groups:{items:ReactNode[];used:number}[]=[{items:[],used:0}]
  for(const {cost,content} of blocks){
    if(groups.at(-1)!.used+cost>limit)groups.push({items:[],used:0})
    const current=groups.at(-1)!
    current.items.push(content)
    current.used+=cost
  }
  return groups
}
function rowGroups(rows:Row[],budget:number){
  const groups:Row[][]=[[]]
  let used=0
  for(const row of rows){
    const lines=(s:string,n:number)=>s.split(/\n/).reduce((v,line)=>v+Math.max(1,Math.ceil(line.length/n)),0)
    const height=18+16*Math.max(2,lines(row.mark.note,32),lines(row.mark.zone,15))
    if(used+height>budget){groups.push([]);used=0;budget=740}
    groups.at(-1)!.push(row);used+=height
  }
  return groups
}
export function Report({job:j}:{job:Job}){
  const cover=j.photos.find(p=>p.id===j.cover)
  let count=0
  const perPlate=j.photos.map((p,i)=>p.marks.map(mark=>({mark,plate:i+1,number:++count})))
  const rows=perPlate.flat()
  const pages:ReactNode[]=[]
  pages.push(<div className="cover">
    <p className="spec">{j.service}</p><h1>{j.title}</h1><h3>{j.address||'Address pending'}</h3>
    <p>Prepared for {j.client||'—'}　{j.organization}</p>
    {cover?<img className="coverImg" src={cover.src} alt={cover.name}/>:<div className="coverImg">No cover photo selected</div>}
    <Cells items={[['Flight date',j.date],['Aircraft',j.aircraft],['Pilot',j.pilot],['Weather',j.weather],['Wind',j.wind],['Visibility',j.visibility]]}/>
    <div className="counts">{priorities.map((p,i)=><div key={p} style={{borderTopColor:colors[i]}}><b>{rows.filter(r=>r.mark.severity===i).length}</b>{p}</div>)}</div>
  </div>)
  const notes=[j.summary,j.overview].flatMap((text,i)=>{
    const chunks=(text.trim().replace(/\s+/g,' ')||'—').match(/.{1,600}(?:\s|$)|.{1,600}/gu)??[]
    return chunks.map((chunk,n)=>({cost:46+Math.ceil(chunk.length/74)*21,content:<Fragment key={i+'-'+n}>
      <h3>{i?'Site overview':'Executive summary'}{n?' · continued':''}</h3><p className="prose">{chunk}</p>
    </Fragment>}))
  })
  const log={cost:225+Math.max(0,...[j.pilot,j.aircraft,j.registration,j.certificate,j.laanc,j.wind,j.weather,j.visibility].map(s=>Math.ceil(s.length/28)-1))*45,content:<Fragment key="log"><h3>Flight & airspace log</h3>
    <Cells items={[['Date',j.date],['Pilot',j.pilot],['Part 107 certificate',j.certificate],['Aircraft',j.aircraft],['FAA registration',j.registration],['LAANC / authorization',j.laanc],['Weather',j.weather],['Wind',j.wind],['Visibility',j.visibility]]}/></Fragment>}
  const summary=paginate([...notes,log],750)
  const used=summary.at(-1)!.used
  const index=rowGroups(rows,Math.max(0,740-used))
  summary.forEach((group,i)=>pages.push(<><h2>Mission summary {i?'· continued':''}</h2>{group.items}
    {i===summary.length-1&&<><h3>Findings index · {count}</h3>{index[0].length?<Table rows={index[0]}/>:<p>{count?'See following page.':'No findings recorded.'}</p>}</>}</>))
  index.slice(1).forEach(group=>pages.push(<><h2>Findings index · continued</h2><Table rows={group}/></>))
  j.photos.forEach((p,i)=>{
    const offset=perPlate.slice(0,i).reduce((n,a)=>n+a.length,0)
    rowGroups(perPlate[i],210).forEach((group,page)=>pages.push(<>
      <h2>Plate {pad(i+1)} {page?'· continued':''}</h2><p className="fileName">{p.name}</p>
      {!page&&<>
        <div className="frame"><div style={{width:Math.min(712,382*p.aspect)}}><Plate photo={p} offset={offset}/></div></div>
        <Cells items={(Object.keys(labels) as (keyof Telemetry)[]).map(k=>[labels[k],p.data[k]])}/>
      </>}
      <h3>Plate findings</h3>{group.length?<Table rows={group}/>:<p>{p.marks.length?'See following page.':'No findings recorded.'}</p>}
    </>))
  })
  return <div className="report">{pages.map((page,i)=><section className="sheet" key={i}>
    <div className="mast"><Logo/><span className="spec">{j.demo?'DEMO / ':''}{j.id}</span></div>
    <div className="sheetBody">{page}</div>
    <div className="folio"><div><strong>{brand.name} · Part 107</strong> {j.demo&&' / Simulated data'}<br/>{brand.disclaimer}</div>
      <span>{pad(i+1)} / {pad(pages.length)}</span></div>
  </section>)}</div>
}
