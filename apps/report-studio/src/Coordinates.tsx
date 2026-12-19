import {brand,type Capture,type Photo} from '@ops/brand'

export function gps(p:Capture){
  const {latitude,longitude}=p.data
  const valid=(value:string,max:number)=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())&&Math.abs(Number(value))<=max
  if(!valid(latitude,90)||!valid(longitude,180))return
  const pair=latitude.trim()+', '+longitude.trim()
  return {pair,url:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(pair.replace(' ',''))}
}
export function Coordinates({photos,start=0,links=false}:{photos:Photo[];start?:number;links?:boolean}){
  return <section className="coordinates">
    <h3>Plate coordinate reference</h3>
    <p>{brand.gpsDisclaimer}. Altitudes are camera GPS values, not AGL.</p>
    <table><thead><tr><th>Plate</th><th>Title</th><th>Capture time</th><th>Alt (m)</th><th>Latitude / Longitude</th></tr></thead>
      <tbody>{photos.map((p,i)=>{
        const point=gps(p)
        return <tr key={p.id}>
          <td>{String(start+i+1).padStart(2,'0')}</td><td>{p.name}</td><td>{p.data.time||'—'}</td><td>{p.data.altitude||'—'}</td>
          <td>{point&&links?<a href={point.url} target="_blank" rel="noopener noreferrer">{point.pair}</a>:point?.pair??'—'}</td>
        </tr>
      })}</tbody>
    </table>
  </section>
}
