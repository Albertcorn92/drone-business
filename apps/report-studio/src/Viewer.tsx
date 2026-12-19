import {renderToStaticMarkup as render} from 'react-dom/server'
import {brand,colors,Logo,Plate,priorities,type Job,type Photo} from '@ops/brand'
import {Coordinates,gps} from './Coordinates'
import {budget,captures,fitForEmail,projectedJob,raster,target} from './budget'
import {saveFile} from './storage'
import styles from './viewer.css?raw'
import controls from './viewer.js?raw'

function Overview({job:j}:{job:Job}){
  return <>
    <header><Logo/><span>{j.demo?'DEMO / SIMULATED DATA · ':''}{j.id}</span>
      <div className="actions"><button id="copy">Copy Findings Summary</button><button id="print">Print / Save PDF</button></div>
    </header>
    <div id="feedback" role="status"></div><textarea hidden id="manual" readOnly aria-label="Findings summary"/>

    <div className="heading">
      <small>{j.service}　/　{j.date}</small><h1>{j.title}</h1>
      <p>{[j.client,j.organization,j.address].filter(Boolean).join(' · ')}</p>
      <details><summary>Mission summary & coordinates</summary>
        <p>{j.summary}</p><p>{j.overview}</p>
        <p>{[j.aircraft,j.weather,j.wind,j.temperature,j.visibility,j.maxAltitude].filter(Boolean).join(' · ')}</p>
        <Coordinates photos={j.photos} links/>
      </details>
    </div>
    <nav>
      <button id="prev" aria-label="Previous plate">←</button>
      <select id="plates" aria-label="Select plate">{j.photos.map((p,i)=><option key={p.id} value={i}>{i+1} / {p.name}</option>)}</select>
      <button id="next" aria-label="Next plate">→</button>
      <select id="priority" aria-label="Filter by priority"><option value="all">All priorities</option>
        {[2,1,0].map(i=><option key={i} value={i}>{priorities[i]}</option>)}</select>
      <button id="marks" aria-pressed="true">Annotations on</button>
      <div><button id="out" aria-label="Zoom out">−</button> <button id="fit">Fit</button> <button id="in" aria-label="Zoom in">+</button></div>
    </nav>
  </>
}
function View({p,i,offset}:{p:Photo;i:number;offset:number}){
  const pair=p.comparison,point=gps(p)
  return <article hidden={i!==0} data-plate={i}>
    <div className="grid">
      <div className="stage">
        <div className="viewport">
          <div className="media" style={{maxWidth:p.aspect*65+'vh'}}>
            <Plate photo={p} offset={offset}/>
            {pair&&<><div className="prior"><img alt="Prior capture" src={pair.prior.src} draggable={false}/></div><div className="divider"/></>}
          </div>
        </div>
        {pair&&<label className="compare">
          <span>Prior Capture · {pair.priorDate||'Undated'}</span><span>Current Capture · {pair.currentDate||'Undated'}</span>
          <input type="range" min="0" max="100" defaultValue="50" aria-label="Compare prior and current captures"/>
          <small>Move left for the full current view and its annotations. Images are not geometrically aligned.</small>
        </label>}
      </div>
      <aside><small>Plate {i+1} of <span className="total"/></small><h2>{p.name}</h2>
        <p>{[p.data.time,p.data.altitude&&p.data.altitude+' m GPS',p.data.model].filter(Boolean).join(' · ')}</p>
        {point?<><code>{point.pair}</code><a href={point.url} target="_blank" rel="noopener noreferrer">View Approximate GPS Pin in Google Maps</a></>:<p>Camera coordinates unavailable</p>}
        <p className="label">{brand.gpsDisclaimer}</p>
        <h3>{pair?'Current capture findings':'Findings'}</h3>
        {p.marks.map((m,k)=><div className="finding" data-number={offset+k+1} data-zone={m.zone} data-priority={m.severity} key={k}>
          <strong>#{offset+k+1}　{m.zone||'Observation'}</strong>
          <span style={{borderColor:colors[m.severity]}}>{priorities[m.severity]}</span><p>{m.note}</p>
        </div>)}
        <p className="empty">No matching findings on this plate.</p>
      </aside>
    </div>
  </article>
}
// Render all untrusted text through React. Only fixed local resources enter style and script.
function viewerBlob(job:Job){
  const parts:BlobPart[]=['<!doctype html><html lang="en"><head><meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">`,
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Interactive aerial report</title><style>',
    styles,'</style></head><body>',render(<Overview job={job}/>)]
  let offset=0
  job.photos.forEach((p,i)=>{
    parts.push(new Blob([render(<View p={p} i={i} offset={offset}/>)]))
    offset+=p.marks.length
  })
  parts.push(render(<footer><span>{brand.name} · Part 107 · <a href={'mailto:'+brand.email}>{brand.email}</a>{job.demo&&' · Simulated data'}{' '}<br/>{brand.disclaimer}</span><p>Opens offline. Following a Maps link shares those coordinates with Google.</p></footer>),
    '<script>',controls,'</script></body></html>')
  return new Blob(parts,{type:'text/html;charset=utf-8'})
}

// Determine layout overhead without serializing every embedded image on each edit.
export function estimate(job:Job){
  const stub='data:image/jpeg;base64,AA=='
  const photos=captures(job).filter(raster)
  const template=projectedJob(job,p=>raster(p)?stub:p.src)
  const overhead=viewerBlob(template).size-photos.length*stub.length
  return budget(photos.map(p=>p.src.length),overhead+photos.length*60)
}
export async function exportViewer(job:Job,email=false){
  const plan=estimate(job)
  const fitted=email&&plan.bytes>=target?await fitForEmail(job,plan):job
  const file=viewerBlob(fitted)
  if(email&&file.size>=target)throw Error('Report exceeds email budget')
  saveFile(job.id,'-Interactive-Report.html',file)
  return file.size
}
