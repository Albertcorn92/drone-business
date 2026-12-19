import {useRef,useState} from 'react'
import {brand,Logo,priorities,type Job} from '@ops/brand'

type Bill=Job['billing']
const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
function cents(value:string){
  return Math.round(Math.max(0,Number(value)||0)*100)
}
function totals(b:Bill){
  const amounts=b.items.map(row=>Math.round(cents(row.rate)*Math.max(0,Number(row.qty)||0)))
  const subtotal=amounts.reduce((sum,x)=>sum+x,0)+cents(b.travel)+cents(b.priority)
  const tax=b.tax?Math.round(subtotal*Math.max(0,Number(b.taxRate)||0)/100):0
  return {amounts,subtotal,tax,total:subtotal+tax}
}
const usd=(n:number)=>currency.format(n/100)
function Copy({label,text}:{label:string;text:string}){
  const [message,set]=useState('')
  const field=useRef<HTMLTextAreaElement>(null)
  async function copy(){
    try{await navigator.clipboard.writeText(text);set('Copied')}
    catch{field.current?.select();set('Copy the selected text')}
  }
  return <div className="copyField">
    <div className="opsHeading"><button type="button" onClick={copy}>Copy {label}</button><small role="status">{message}</small></div>
    <textarea aria-label={label} ref={field} readOnly value={text} rows={label==='Subject'?2:17}/>
  </div>
}
function handoff(j:Job){
  const marks=j.photos.flatMap(p=>p.marks)
  const summary=[2,1,0].map(i=>priorities[i]+' — '+marks.filter(m=>m.severity===i).length)
  const subject=[j.demo?'DEMO':'',j.id,j.address,'Aerial documentation'].filter(Boolean).join(' · ')
  const body=[
    'Hello'+(j.client?' '+j.client:'')+',','',
    'Here are the aerial records for '+(j.address||'[site]')+' captured on '+(j.date||'[date]')+'.',
    'Job '+j.id+' · '+j.photos.length+' photo plates','',...summary,'',
    'Delivery checklist','• PDF visual report','• Interactive HTML report (download and open in a browser)',
    ...(j.billing.media.trim()?['• Original media — '+j.billing.media.trim()]:[]),'',
    'The numbered observations are review prompts for your team.',brand.disclaimer,'',
    'Thank you,',brand.name,brand.email
  ].join('\n')
  return {subject,body}
}
export function Billing({job:j,change}:{job:Job;change:(b:Bill)=>void}){
  const b=j.billing
  const {subject,body}=handoff(j)
  const patch=(values:Partial<Bill>)=>change({...b,...values})
  const input=(key:'travel'|'priority'|'taxRate',label:string)=><label className="field">{label}
    <input type="number" step="any" min="0" placeholder="0" value={b[key]} onChange={e=>patch({[key]:e.target.value})}/></label>
  return <div className="opsGrid">
    <section className="opsPanel">
      <h3>Client delivery email</h3>
      <label className="field">Original media link (optional)<input type="url" placeholder="https://" value={b.media} onChange={e=>patch({media:e.target.value})}/></label>
      <Copy label="Subject" text={subject} key={subject}/>
      <Copy label="Email" text={body} key={body}/>
      <p>Review recipients and attach the files in your email app. This studio never sends email.</p>
    </section>
    <section className="opsPanel">
      <div className="opsHeading"><h3>Invoice draft</h3><button className="btn" onClick={()=>patch({items:[...b.items,{description:'',qty:'1',rate:''}]})}>Add line</button></div>
      {b.items.map((item,i)=><div className="billLine" key={i}>
        {(['description','qty','rate'] as const).map(k=><label key={k} className="field">
          {{description:'Service',qty:'Qty',rate:'Rate ($)'}[k]}
          <input type={k==='description'?'text':'number'} min={0} step="any" maxLength={150} value={item[k]}
            placeholder={k==='description'?(i===0?j.service:'Description'):'0'}
            onChange={e=>patch({items:b.items.map((r,n)=>n===i?{...r,[k]:e.target.value}:r)})}/>
        </label>)}
        <button aria-label={'Remove line '+(i+1)} disabled={b.items.length===1} onClick={()=>patch({items:b.items.filter((_,n)=>n!==i)})}>×</button>
      </div>)}
      <div className="inputs">
        {input('travel','Travel fee ($)')}{input('priority','Priority fee ($)')}
        <label className="tax"><input type="checkbox" checked={b.tax} onChange={e=>patch({tax:e.target.checked})}/> Apply tax to subtotal</label>
        {b.tax&&input('taxRate','Tax rate (%)')}
      </div>
      <label className="field">Payment terms<input maxLength={120} value={b.terms} onChange={e=>patch({terms:e.target.value})}/></label>
      <label className="field">Payment instructions<textarea maxLength={600} value={b.instructions} onChange={e=>patch({instructions:e.target.value})}/></label>
      <div className="opsHeading"><strong>Total {usd(totals(b).total)}</strong>
        <button className="btn primary" onClick={()=>window.print()}>Print / Save Invoice PDF</button></div>
      <p>Review the invoice below. Rates and tax are manual. Payment details stay in the project file and invoice.</p>
    </section>
  </div>
}
export function Invoice({job:j}:{job:Job}){
  const b=j.billing
  const {amounts,subtotal,tax,total}=totals(b)
  return <article className="invoice">
    <div className="opsHeading"><Logo/><span className="spec">{j.demo?'Demo · ':''}Invoice draft / {j.id}</span></div>
    <h1>Invoice & job summary</h1>
    <p>Billing contact · {brand.email}</p>
    <div className="invoiceInfo">
      <div><small>Bill to</small><strong>{j.organization||j.client||'Client pending'}</strong>{j.organization&&j.client}<p>{j.address}</p></div>
      <div><small>Capture date</small><strong>{j.date}</strong>{j.photos.length} plates · {j.photos.reduce((s,p)=>s+p.marks.length,0)} findings</div>
    </div>
    <table><thead><tr><th>Service</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
      <tbody>{b.items.map((item,i)=><tr key={i}><td>{item.description||(i===0?j.service:'Additional service')}</td><td>{item.qty}</td><td>{usd(cents(item.rate))}</td><td>{usd(amounts[i])}</td></tr>)}
      {([['Travel',b.travel],['Priority',b.priority]] as const).map(([label,fee])=>cents(fee)>0&&<tr key={label}><td colSpan={3}>{label}</td><td>{usd(cents(fee))}</td></tr>)}
      <tr><td colSpan={3}>Subtotal</td><td>{usd(subtotal)}</td></tr>
      {b.tax&&<tr><td colSpan={3}>Tax ({b.taxRate||0}%)</td><td>{usd(tax)}</td></tr>}
      <tr className="total"><td colSpan={3}>Total due · USD</td><td>{usd(total)}</td></tr></tbody>
    </table>
    <section><strong>{b.terms}</strong><p>{b.instructions}</p></section>
    <p>{brand.disclaimer}</p>
  </article>
}
