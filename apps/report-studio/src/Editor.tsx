import {useState,type PointerEvent} from 'react'
import {Plate,colors,labels,priorities,type Mark,type Photo,type Tool,type Telemetry} from '@ops/brand'

type Props={photo:Photo;offset:number;update:(p:Photo)=>void}
type Point={x:number;y:number}

export function Editor({photo,offset,update}:Props){
  const [tool,choose]=useState<Tool>('Pin')
  const [selected,pick]=useState(photo.marks.length?0:-1)
  const [draft,setDraft]=useState<Mark>()
  const [history,push]=useState<Mark[][]>([])
  const {marks}=photo,m=marks[selected]
  const change=(patch:Partial<Mark>)=>update({...photo,marks:marks.map((a,i)=>i===selected?{...a,...patch}:a)})
  function replace(next:Mark[],index:number){
    push([...history.slice(-49),marks])
    update({...photo,marks:next});pick(index)
  }
  function position(e:PointerEvent<HTMLDivElement>):Point{
    const bounds=e.currentTarget.getBoundingClientRect()
    const clamp=(n:number)=>Math.max(0,Math.min(100,n))
    return {x:clamp(100*(e.clientX-bounds.left)/bounds.width),y:clamp(100*(e.clientY-bounds.top)/bounds.height)}
  }
  function start(e:PointerEvent<HTMLDivElement>){
    if(!e.isPrimary||e.button!==0||(e.target as Element).closest('[data-mark]'))return
    e.currentTarget.setPointerCapture(e.pointerId)
    const {x,y}=position(e)
    setDraft({tool,x,y,endX:x,endY:y,severity:0,zone:'',note:''})
  }
  function move(e:PointerEvent<HTMLDivElement>,finish=false){
    if(!e.isPrimary||!draft)return
    const {x,y}=position(e)
    const next={...draft,endX:x,endY:y}
    if(finish){
      setDraft(undefined)
      if(tool!=='Pin'&&Math.hypot(draft.x-x,draft.y-y)<.4)return
      replace([...marks,next],marks.length)
    }else setDraft(next)
  }
  return <div className="editor">
    <div className="room">
      <div className="tools">
        {(['Pin','Arrow','Rectangle','Circle'] as Tool[]).map(t=><button key={t} aria-pressed={tool===t} onClick={()=>choose(t)}>{t}</button>)}
        <button disabled={!history.length} onClick={()=>{
          const last=history.at(-1)!
          push(history.slice(0,-1));update({...photo,marks:last});pick(last.length-1)
        }}>Undo</button>
        <button disabled={!marks.length} onClick={()=>{if(confirm('Clear all annotations on this photo?'))replace([],-1)}}>Clear photo</button>
      </div>
      <div className="stage">
        <div className="drawing" style={{width:'min(100%, '+(photo.aspect*57)+'vh)'}} onPointerDown={start}
          onPointerMove={e=>move(e)} onPointerUp={e=>move(e,true)} onPointerCancel={()=>setDraft(undefined)}>
          <Plate photo={photo} selected={selected} draft={draft} offset={offset} onPick={pick}/>
        </div>
      </div>
      <p className="hint">{tool==='Pin'?'Click the photo to place a numbered pin.':tool==='Circle'?'Drag from the center to set the radius.':'Drag across the photo to draw.'} Select a number to edit.</p>
    </div>
    <aside>
      <h3>Findings <small>{marks.length}</small></h3>
      <div className="numberList">{marks.map((a,i)=><button key={i} style={{borderBottomColor:colors[a.severity]}} aria-pressed={selected===i} onClick={()=>pick(i)}>#{offset+i+1}</button>)}</div>
      {m?<div className="inputs">
        <label className="field">Severity<select value={m.severity} onChange={e=>change({severity:Number(e.target.value) as Mark['severity']})}>
          {priorities.map((p,i)=><option key={p} value={i}>{p}</option>)}</select></label>
        <label className="field">Zone / location<input maxLength={70} placeholder="North parapet" value={m.zone} onChange={e=>change({zone:e.target.value})}/></label>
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
