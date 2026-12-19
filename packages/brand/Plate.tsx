import {colors} from './brand.config'
import type {Photo, Mark} from './demo'

export function Plate({photo,offset=0,selected=-1,onPick,draft}:{
  photo:Photo;offset?:number;selected?:number;onPick?:(index:number)=>void;draft?:Mark
}){
  const h=1000/photo.aspect
  const scale=Math.min(1,h/500)
  return <div style={{position:'relative',aspectRatio:photo.aspect,width:'100%'}}>
    <img src={photo.src} alt={photo.name} draggable={false} style={{width:'100%',height:'100%',display:'block'}}/>
    <svg preserveAspectRatio="none" viewBox={'0 0 1000 '+h} style={{position:'absolute',inset:0,width:'100%',height:'100%',overflow:'hidden'}}>
      {(draft?[...photo.marks,draft]:photo.marks).map((m,i)=>{
        const x=m.x*10,y=m.y*h/100,X=m.endX*10,Y=m.endY*h/100
        const c=colors[m.severity], r=21*scale
        const clamp=(v:number,max:number)=>Math.max(r+3,Math.min(max-r-3,v))
        const angle=Math.atan2(Y-y,X-x)*180/Math.PI
        return <g key={i} data-mark={i} data-priority={m.severity} onClick={onPick?()=>onPick(i):undefined}
          role={onPick?'button':undefined} tabIndex={onPick?0:undefined} aria-label={'Finding '+(offset+i+1)+' '+m.zone}
          onKeyDown={e=>{if(onPick&&['Enter',' '].includes(e.key)){e.preventDefault();onPick(i)}}}
          style={{cursor:onPick?'pointer':undefined}}>
          <g fill="none" stroke={c} strokeWidth={4*scale}>
            {m.tool==='Arrow'&&<><path d={`M${x} ${y}L${X} ${Y}`}/><path transform={`translate(${X} ${Y}) rotate(${angle}) scale(${scale})`} d="M-18 -8L0 0L-18 8Z" fill={c}/></>}
            {m.tool==='Rectangle'&&<rect x={Math.min(x,X)} y={Math.min(y,Y)} width={Math.abs(X-x)} height={Math.abs(Y-y)}/>}
            {m.tool==='Circle'&&<circle cx={x} cy={y} r={Math.hypot(X-x,Y-y)}/>}
          </g>
          <g transform={`translate(${clamp(x,1000)},${clamp(y,h)})`}>
            {i===selected&&<circle r={r*1.46} fill={c} fillOpacity=".33" stroke="white" strokeWidth="2"/>}
            <circle r={r} fill="#10171e" stroke="white" strokeWidth={2*scale}/>
            <circle r={r-3*scale} fill={c}/>
            <text y={7*scale} fill="#060c12" textAnchor="middle" fontSize={(offset+i>=99?15:21)*scale} fontWeight="700">{offset+i+1}</text>
          </g>
        </g>
      })}
    </svg>
  </div>
}
