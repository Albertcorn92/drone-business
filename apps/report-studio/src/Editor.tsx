import {useState,useRef,type PointerEvent} from 'react'
import {Plate,colors,labels,priorities,type Mark,type Photo,type Tool,type Telemetry} from '@ops/brand'

import {normalized,translate,type Point} from './geometry'
import {phrases} from './phrases'

type Props={photo:Photo;offset:number;update:(p:Photo)=>void}

export function Editor({photo,offset,update}:Props){
  const [tool,choose]=useState<Tool>('Pin')
  const [selected,pick]=useState(photo.marks.length?0:-1)
  const [zoom,setZoom]=useState(1)
  const [pan,setPan]=useState(false)
  const stage=useRef<HTMLDivElement>(null)
  const session=useRef<{origin:Point;index:number;mark:Mark;pan?:Point}|null>(null)
  const [preview,show]=useState<{index:number;mark:Mark}>()
  const [history,push]=useState<Mark[][]>([])
  const {marks}=photo,m=marks[selected]
  const change=(patch:Partial<Mark>)=>update({...photo,marks:marks.map((a,i)=>i===selected?{...a,...patch}:a)})
  function replace(next:Mark[],index:number){
    push([...history.slice(-49),marks])
    update({...photo,marks:next});pick(index)
  }
  function position(e:PointerEvent<HTMLDivElement>){
    return normalized(e.currentTarget.getBoundingClientRect(),e.clientX,e.clientY)
  }
  function start(e:PointerEvent<HTMLDivElement>){
    if(!e.isPrimary||e.button!==0)return
    const hit=(e.target as Element).closest<SVGElement>('[data-mark]')
    const index=hit?Number(hit.dataset.mark):-1
    e.currentTarget.setPointerCapture(e.pointerId)
    const origin=position(e)
    if(index>=0&&!pan)pick(index)
    session.current={origin,index,mark:marks[index]??{
      tool,...origin,endX:origin.x,endY:origin.y,severity:0,zone:'',note:''
    },pan:pan?{x:e.clientX+stage.current!.scrollLeft,y:e.clientY+stage.current!.scrollTop}:undefined}
  }
  function move(e:PointerEvent<HTMLDivElement>,finish=false){
    if(!e.isPrimary||!session.current)return
    const {origin,index,mark,pan:scroll}=session.current
    if(finish){session.current=null;show(undefined)}
    if(scroll){
      stage.current!.scrollTo(scroll.x-e.clientX,scroll.y-e.clientY)
      return
    }
    const point=position(e)
    const next=index>=0?translate(mark,origin,point):tool==='Pin'
      ?{...mark,...point,endX:point.x,endY:point.y}
      :{...mark,endX:point.x,endY:point.y}
    if(!finish){show({index,mark:next});return}
    if((index>=0||tool!=='Pin')&&Math.hypot(origin.x-point.x,origin.y-point.y)<.3)return
    if(index>=0)replace(marks.map((a,i)=>i===index?next:a),index)
    else replace([...marks,next],marks.length)
  }
  const display=preview&&preview.index>=0
    ?{...photo,marks:marks.map((a,i)=>i===preview.index?preview.mark:a)}:photo
  return <div className="editor">
    <div className="room">
      <div className="tools">
        {(['Pin','Arrow','Rectangle','Circle'] as Tool[]).map(t=><button key={t} aria-pressed={!pan&&tool===t} onClick={()=>{choose(t);setPan(false)}}>{t}</button>)}
        <button disabled={!history.length} onClick={()=>{
          const last=history.at(-1)!
          push(history.slice(0,-1));update({...photo,marks:last});pick(last.length-1)
        }}>Undo</button>
        <button disabled={!marks.length} onClick={()=>{if(confirm('Clear all annotations on this photo?'))replace([],-1)}}>Clear photo</button>
      </div>
      <div className="zoomBar">
        <button aria-label="Zoom out" disabled={zoom===1} onClick={()=>{setZoom(zoom-.5);if(zoom===1.5)setPan(false)}}>−</button>
        <button onClick={()=>{setZoom(1);setPan(false)}}>{zoom*100}% · Fit</button>
        <button aria-label="Zoom in" disabled={zoom>=4} onClick={()=>setZoom(zoom+.5)}>+</button>
        <button disabled={zoom===1} aria-pressed={pan} onClick={()=>setPan(!pan)}>Pan</button>
      </div>
      <div className="stage" ref={stage}>
        <div className="drawing" style={{width:'min('+(zoom*100)+'%, '+(photo.aspect*57*zoom)+'vh)',cursor:pan?'grab':'crosshair'}} onPointerDown={start}
          onPointerMove={e=>move(e)} onPointerUp={e=>move(e,true)} onPointerCancel={()=>{session.current=null;show(undefined)}}>
          <Plate photo={display} selected={selected} draft={preview?.index===-1?preview.mark:undefined} offset={offset} onPick={pick}/>
        </div>
      </div>
      <p className="hint">{tool==='Pin'?'Click the photo to place a numbered pin.':tool==='Circle'?'Drag from the center to set the radius.':'Drag across the photo to draw.'} Drag a number to move it. Select Pan when zoomed in.</p>
    </div>
    <aside>
      <h3>Findings <small>{marks.length}</small></h3>
      <div className="numberList">{marks.map((a,i)=><button key={i} style={{borderBottomColor:colors[a.severity]}} aria-pressed={selected===i} onClick={()=>pick(i)}>#{offset+i+1}</button>)}</div>
      {m?<div className="inputs">
        <label className="field">Severity<select value={m.severity} onChange={e=>change({severity:Number(e.target.value) as Mark['severity']})}>
          {priorities.map((p,i)=><option key={p} value={i}>{p}</option>)}</select></label>
        <label className="field">Zone / location<input maxLength={70} placeholder="North parapet" value={m.zone} onChange={e=>change({zone:e.target.value})}/></label>
        <label className="field">Quick-Insert Compliant Phrasing
          <select value="" onChange={e=>{
            const note=[m.note,e.target.value].filter(Boolean).join(' ')
            if(note.length<=400)change({note})
            else alert('Shorten the existing note before inserting this phrase.')
          }}>
            <option value="" disabled>Choose an observation…</option>
            {Object.entries(phrases).map(([service,items])=><optgroup key={service} label={service}>
              {items.map(text=><option key={text}>{text}</option>)}
            </optgroup>)}
          </select></label>
        <label className="field">Observation note<textarea rows={4} maxLength={400} value={m.note} onChange={e=>change({note:e.target.value})}/></label>
        <button className="danger" onClick={()=>replace(marks.filter((_,i)=>i!==selected),Math.min(selected,marks.length-2))}>Delete selected annotation</button>
      </div>:<p>Choose a tool and mark a visible condition on the photo.</p>}
      <details><summary>EXIF & GPS</summary>
        <div className="inputs">{(Object.keys(labels) as (keyof Telemetry)[]).map(k=><label key={k} className="field">{labels[k]}
          <input maxLength={40} value={photo.data[k]} onChange={e=>update({...photo,data:{...photo.data,[k]:e.target.value}})}/></label>)}</div>
      </details>
    </aside>
  </div>
}
