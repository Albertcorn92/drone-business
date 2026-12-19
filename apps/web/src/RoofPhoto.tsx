import {useRef} from 'react'
import {colors,priorities} from '@ops/brand'
import {roofViews} from './roof'

function RoofImage({hero=false,detail=false}:{hero?:boolean;detail?:boolean}){
  return <img src="/roof-aerial.webp" width="1920" height="1200"
    srcSet="/roof-aerial-sm.webp 960w, /roof-aerial.webp 1920w"
    sizes={detail?'1920px':'(max-width: 760px) 108vw, (max-width: 1190px) 905px, 76vw'}
    loading={hero?'eager':'lazy'}
    fetchPriority={hero?'high':'auto'} decoding="async" alt="Aerial view of a gray shingle roof, lower side wing and front gutter"/>
}

export function HeroPhoto({resetSample}:{resetSample:()=>void}){
  const ridge=roofViews[0]
  return <div className="heroScene">
    <div className="heroShot">
      <RoofImage hero/>
      <a href="#sample-report" onClick={resetSample} className="target" style={{left:ridge.x+'%',top:ridge.y+'%'}}
        aria-label="See the main ridge in the sample report">
        <span className="focusDot"/>
        <span className="leader"/>
        <span className="targetLabel"><b>01</b>{ridge.zone}
          <svg width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>
        </span>
      </a>
    </div>
  </div>
}

const number=(i:number)=>String(i+1).padStart(2,'0')
function View({index,select}:{index:number;select?:()=>void}){
  const plate=roofViews[index]
  const [x,y,w,h]=plate.crop
  return <div className="plateImage">
    <div style={{width:1920/w*100+'%',left:-x/w*100+'%',top:-y/h*100+'%'}}><RoofImage detail={index!==0}/></div>
    <button type="button" data-mark={index} aria-label={'Show observation for '+plate.zone}
      disabled={!select} style={{left:plate.x+'%',top:plate.y+'%'}} onClick={select}>
      <span style={{background:colors[plate.severity]}}>{index+1}</span>
    </button>
  </div>
}
function Controls({go}:{go:(step:number)=>void}){
  return <div className="arrows">{[-1,1].map(dir=>
    <button key={dir} type="button" onClick={()=>go(dir)} aria-label={dir===1?'Next plate':'Previous plate'}>
      <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
        <path d={dir===1?'M4 12h16m-7-7 7 7-7 7':'M20 12H4m7 7-7-7 7-7'}/>
      </svg>
    </button>)}</div>
}
export function Sample({index,setIndex}:{index:number;setIndex:(index:number)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const active=roofViews[index]
  const go=(step:number)=>setIndex((index+step+roofViews.length)%roofViews.length)
  const count='Plate '+number(index)+' / '+number(roofViews.length)
  const open=()=>dialog.current?.showModal()
  return <section id="sample-report" className="dark"><div className="wrap">
    <p className="spec kicker">Interactive sample report</p>
    <div className="sampleHeading"><h2>Roof documentation</h2>
      <a className="btn ghost download" href="/Upstate-Aerial-Ops-Demo.pdf" download>
        <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true"><path d="M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
        Download 5-Page Sample PDF
      </a>
    </div>
    <div className="sample">
      <div className="photoPane">
        <View index={index} select={open}/>
        <div className="photoCaption">
          <span>{number(index)}　{active.name}</span>
          <button type="button" onClick={open} aria-label="Enlarge photo">
            <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" fill="none"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/></svg>
          </button>
        </div>
      </div>
      <div className="index">
        <div className="indexHead"><span className="spec">{count}</span><Controls go={go}/></div>
        <h3>Observations</h3>
        {roofViews.map((view,i)=><div className={'entry '+(index===i?'active':'')} key={view.name}>
          <button type="button" aria-pressed={index===i} onClick={()=>setIndex(i)}>
            <span className="spec">{number(i)}</span>{view.zone}
            <span className="statusDot" style={{background:colors[view.severity]}}/>
          </button>
          {index===i&&<div className="note" aria-live="polite">
            <small style={{borderColor:colors[view.severity]}}>{priorities[view.severity]}</small>
            <p>{view.note}</p>
          </div>}
        </div>)}
      </div>
    </div>
    <div className="credits"><span>Simulated report · One reference photo and two detail crops.</span><span>Photo by Paragon Exterior on Unsplash</span></div>
    <dialog className="lightbox" ref={dialog} aria-label="Enlarged sample photo"
      onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}
      onKeyDown={e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)}}>
      <div className="lightHead"><span className="spec">{count}</span>
        <button type="button" aria-label="Close photo" onClick={()=>dialog.current?.close()}>×</button>
      </div>
      <View index={index}/>
      <div className="lightFoot">
        <div aria-live="polite"><strong>{active.zone}</strong><p>{active.note}</p></div>
        <Controls go={go}/>
      </div>
    </dialog>
  </div></section>
}
