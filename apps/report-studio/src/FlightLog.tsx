import {useEffect,useState} from 'react'
import type {Job} from '@ops/brand'
import {columns,flightCsv,record,type Flight} from './flights'
import {flightTable} from './draft'
import {saveFile} from './storage'

export async function saveMission(job:Job){
  const row=record(job)
  if(!job.id.trim()||!job.date||!job.address.trim()||!Number.isInteger(Number(job.duration))||Number(job.duration)<=0){
    return 'Enter a job ID, flight date, site address and positive whole minutes before logging.'
  }
  try{
    const existing=await flightTable(t=>t.get(row.key))
    if(existing&&!confirm('Replace the existing flight log entry for this job and date?'))return 'Existing entry retained.'
    await flightTable(t=>t.put(row),true)
    return job.demo?'Demo saved separately from mission totals.':'Mission saved to the local flight log.'
  }catch{return 'Flight log unavailable. Check browser storage and try again.'}
}

export function FlightLog(){
  const [rows,setRows]=useState<Flight[]>([])
  const [error,setError]=useState('')
  useEffect(()=>{
    flightTable(t=>t.getAll()).then(list=>setRows(list.sort((a,b)=>b.date.localeCompare(a.date))))
      .catch(()=>setError('Could not read the local flight log.'))
  },[])
  async function remove(row:Flight){
    if(!confirm('Delete '+row.id+' from the local log? The project will remain intact.'))return
    try{
      await flightTable(t=>t.delete(row.key),true)
      setRows(current=>current.filter(f=>f.key!==row.key))
    }catch{setError('Could not delete the entry.')}
  }
  const live=rows.filter(r=>r.source!=='Demo')
  const minutes=live.reduce((sum,row)=>sum+Number(row.duration),0)
  return <section className="opsPanel">
    <div className="opsHeading"><h3>Local flight log</h3>
      <button disabled={!rows.length} className="btn primary" onClick={()=>saveFile('Flight-Log','.csv',
        new Blob(['\uFEFF',flightCsv(rows)],{type:'text/csv;charset=utf-8'}))}>Export Flight Log CSV</button></div>
    <p className="logTotals">{live.length} missions　{minutes} flight minutes</p>
    <p>Stored in this browser. Demo records are labeled in the CSV and excluded from totals. Export a backup before clearing browser data.</p>
    {error&&<p role="alert">{error}</p>}
    {rows.length?<div className="logScroll"><table><thead><tr><th>Manage</th>{Object.values(columns).map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(row=><tr key={row.key}>
        <td><button className="danger" onClick={()=>remove(row)}>Delete entry</button></td>
        {(Object.keys(columns) as (keyof typeof columns)[]).map(k=><td key={k}>{row[k]||'—'}</td>)}</tr>)}</tbody></table></div>:
      <p>No flights saved. Use Mission details to add one.</p>}
  </section>
}
