import {brand, initials, services} from './brand.config'

export type Tool = 'Pin'|'Arrow'|'Rectangle'|'Circle'
export type Mark = {
  tool:Tool; x:number; y:number; endX:number; endY:number
  severity:0|1|2; zone:string; note:string
}
export const labels = {
  latitude:'Latitude', longitude:'Longitude', altitude:'GPS altitude (m)', time:'Capture time',
  make:'Camera make', model:'Model', focal:'Focal length (mm)', iso:'ISO', shutter:'Exposure (s)'
}
export type Telemetry = Record<keyof typeof labels,string>
export type Capture = {
  id:string; name:string; src:string; aspect:number; data:Telemetry
  resolution?:string; bytes?:number
}
export type Photo = Capture & {
  marks:Mark[]
  comparison?:{prior:Capture; priorDate:string; currentDate:string}
}
export function freshBilling(){
  return {
    items:[{description:'',qty:'1',rate:''}],travel:'',priority:'',tax:false,taxRate:'',
    terms:'Due on receipt',instructions:brand.paymentInstructions,media:''
  }
}
export function blank(id:string) {
  return {
    version:3, duration:'', billing:freshBilling(), compact:false, demo:false, id, title:'Aerial visual documentation', service:services[0],
    client:'', organization:'', address:'', date:new Date().toLocaleDateString('sv-SE'),
    pilot:'', certificate:brand.part107Verified?brand.certificate:'', aircraft:'', registration:'',
    weather:'', wind:'', visibility:'', maxAltitude:'', temperature:'', laanc:'', summary:'', overview:'',
    cover:'', photos:[] as Photo[]
  }
}
export type Job = ReturnType<typeof blank>
export function upgrade(j:Job){
  if(j?.version===1)Object.assign(j,{version:2,compact:false,maxAltitude:'',temperature:''})
  if(j?.version===2)Object.assign(j,{version:3,duration:'',billing:freshBilling()})
  return j
}

// Three views of a single fictional roof. Self-contained SVG keeps demo exports portable.
function roof(view:string){
  const repeats = (count:number, fn:(i:number)=>string)=>Array.from({length:count},(_,i)=>fn(i)).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="1440" height="900">
  <defs>
    <pattern id="seams" width="84" height="210" patternUnits="userSpaceOnUse">
      <rect width="84" height="210" fill="#c5ccd0"/><path d="M0 210V0H84" stroke="#9ca7ac" stroke-width="3" fill="none"/>
      <path d="M3 210V3H84" stroke="#f5f5f4" fill="none"/>
    </pattern>
    <pattern id="vent" width="5" height="6" patternUnits="userSpaceOnUse"><rect width="5" height="6" fill="#42505c"/><path d="M0 0H5" stroke="#a7b0b5" stroke-width="2"/></pattern>
    <g id="unit">
      <path d="M0 0H165L210 40V128H45L0 88Z" fill="#283946" opacity=".62"/>
      <rect x="-5" y="-5" width="175" height="98" fill="#54606a" stroke="#eff2f5" stroke-width="4"/>
      <rect width="165" height="88" fill="#939ea4" stroke="#535e65" stroke-width="4"/>
      <rect width="72" height="78" x="88" y="5" fill="url(#vent)"/>
      <circle cx="43" cy="44" r="36" fill="#202c35" stroke="#e5e7ea" stroke-width="3"/>
      ${repeats(18,i=>`<path d="M43 10V78" transform="rotate(${i*10} 43 44)" stroke="#77848e"/>`)}
      <circle cx="43" cy="44" r="10" fill="#a4afb4"/>
    </g>
  </defs>
  <rect width="1200" height="750" fill="#39464d"/>
  ${repeats(16,i=>`<path d="M${i*85} 670v80" stroke="#9ba4a3" stroke-width="3"/>`)}
  <rect x="60" y="35" width="1070" height="647" fill="url(#seams)" stroke="#e9edf1" stroke-width="17"/>
  <path d="M70 678V46H1120" stroke="#344452" opacity=".5" stroke-width="18" fill="none"/>
  <path d="M65 96H750V305H1000M132 50V550H375" stroke="#71838d" stroke-width="12" fill="none"/>
  <path d="M62 92H746V301H1000M128 46V546H375" stroke="#fafafa" stroke-width="6" fill="none"/>
  ${[170,512,846].map(x=>`<use href="#unit" x="${x}" y="150"/><use href="#unit" x="${x}" y="436"/>`).join('')}
  ${repeats(6,i=>`<g transform="translate(${210+i*152},355)"><ellipse cx="9" cy="9" rx="24" ry="16" fill="#53636e"/><circle r="17" fill="#fafafa" stroke="#83929b" stroke-width="4"/></g>`)}
  <path d="M240 251Q253 221 317 245T438 264Q462 295 366 306T240 251" fill="#3d738c" opacity=".72"/>
  <path d="M1090 443h50v80h-50" fill="#23313d"/>
  ${repeats(35,i=>`<ellipse cx="${1080+Math.sin(i)*30}" cy="${483+Math.cos(i*37)*39}" rx="11" ry="5" fill="${['#8a663d','#51463c','#b39a6a'][i%3]}" transform="rotate(${i*17} 1080 483)"/>`)}
  <path d="M800 22L905 9L930 50L807 69Z" fill="#2e3f4b"/><path d="M800 24L904 9L910 31L801 45Z" fill="#fafafa"/>
  </svg>`
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
function pin(x:number,y:number,severity:Mark['severity'],zone:string,note:string):Mark{
  return {tool:'Pin',x,y,endX:x,endY:y,severity,zone,note}
}
export function demoJob():Job {
  const views = ['0 0 1200 750','615 0 480 300','760 345 440 275']
  const marks = [
    pin(29,37,1,'Ponding near RTU curb','Standing water is visible along the south side of the equipment curb. Compare after a dry interval.'),
    pin(51,13,2,'Lifted edge flashing','A gap is visible along the north edge. Refer this view to the roofing contractor for review.'),
    pin(74,50,0,'Debris at primary scupper','Leaves are visible at the east opening. Flow was not evaluated.')
  ]
  return {...blank(initials+'-2026-DEMO'),demo:true,title:'Commercial Flat Roof Visual Documentation',
    client:'Alex Taylor',organization:'Example Facilities Group',address:'100 Example Plaza, Syracuse, NY',
    date:'2026-09-18',pilot:'Demo pilot',certificate:'SAMPLE',aircraft:'Mavic 3E',registration:'SAMPLE',
    duration:'24',weather:'Clear, dry',wind:'6 mph NW',visibility:'10 SM',maxAltitude:'180 ft AGL',temperature:'65 °F',laanc:'Simulated only · DEMO-0918',
    summary:'Three visible conditions are marked for facilities review. Start with the north edge flashing on plate 02. The photographs do not establish the cause or extent of any condition.',
    overview:'The overview faces north. Detail views show the north parapet and east scupper. No interior access or materials testing was performed.',
    cover:'0',photos:views.map((v,i)=>({
      id:String(i),name:['Roof overview','North parapet','East scupper'][i],aspect:1.6,src:roof(v),marks:[marks[i]],
      data:{latitude:'43.04'+[810,842,807][i],longitude:'-76.14'+[760,721,695][i],altitude:['171','158','155'][i],
      time:'2026-09-18 10:'+['22','26','31'][i]+':04',make:'DJI',model:'M3E',focal:'12.3',iso:'100',shutter:'1/800'}
    }))
  }
}
