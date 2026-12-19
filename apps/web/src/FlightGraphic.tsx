// Original front-quarter airframe drawing. Local SVG, no third-party asset requests.
const series=(n:number)=>Array.from({length:n},(_,i)=>i)
function Rotor({x,y,size=1}:{x:number;y:number;size?:number}){
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse rx="125" ry="31" stroke="#7395c2" strokeDasharray="4 5" opacity=".65" fill="#81bbff" fillOpacity=".035"/>
    <ellipse rx="119" ry="29" stroke="#90c6ff" opacity=".38" fill="none"/>
    <path d="M-24 8v31l12 9h24l12-9V8z" fill="url(#alloy)"/>
    <ellipse cy="8" rx="24" ry="8" fill="#566779"/>
    {series(4).map(i=><path key={i} d={`M-24 ${13+i*4}q24 14 48 0`} stroke="#a9bfd5" opacity=".45" fill="none"/>)}
    <path d="M-21 31q21 12 42 0" stroke="#368aff" strokeWidth="4"/>
    {[0,180].map(a=><path key={a} transform={`rotate(${a})`} d="M0 0L44 -11Q63 -15 101 -16L109 -13L44 -5L18 3Z" fill="url(#shell)" strokeWidth="1.2"/>)}
    <ellipse rx="12" ry="5" fill="#1a2c40"/>
    <path d="M-8 0v-6q9-6 16 0v6q-8 5-16 0Z" fill="#7c8ea0"/>
  </g>
}
export function FlightGraphic(){
  return <svg className="airframe" viewBox="0 0 800 590" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="shell" x2=".35" y2="1"><stop stopColor="#d0dfec"/><stop offset=".28" stopColor="#92a5ba"/><stop offset=".72" stopColor="#485d74"/><stop offset="1" stopColor="#263a51"/></linearGradient>
      <linearGradient id="alloy"><stop stopColor="#162638"/><stop offset=".36" stopColor="#566c84"/><stop offset=".59" stopColor="#213449"/><stop offset="1" stopColor="#0a131f"/></linearGradient>
      <radialGradient id="optic"><stop stopColor="#3273b8"/><stop offset=".28" stopColor="#050a14"/><stop offset=".7" stopColor="#173357"/><stop offset="1" stopColor="#030913"/></radialGradient>
      <pattern id="mesh" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 0h6v5" stroke="#aacdee" strokeWidth=".7"/></pattern>
    </defs>
    <g stroke="#84baff" transform="translate(404 300)">
      {[229,243,280].map(r=><circle key={r} r={r} opacity=".21" strokeDasharray={r===243?'1 5':'none'}/>)}
      {series(72).map(i=><path key={i} d={'M0 -230v'+(i%3===0?14:6)} transform={`rotate(${5*i})`} opacity={i%3===0?'.72':'.32'}/>)}
      <path d="M-383 0h766M0 -275v550" strokeDasharray="8 8" opacity=".28"/>
      <path d="M-168 -118v-28h28m280 0h28v28m0 236v28h-28m-280 0h-28v-28" strokeWidth="2" stroke="#489bff"/>
    </g>
    <g stroke="#a8bdd3" strokeWidth="1.3" strokeLinejoin="round">
      <Rotor x={289} y={166} size={.74}/><Rotor x={638} y={151} size={.78}/>
      <path d="M280 197l17-5 163 37 164-60 22 13-149 85h-95Z" fill="url(#alloy)"/>
      <path d="M281 195l168 39 178-63 12 3-173 84Z" fill="url(#shell)"/>
      <path d="M297 236l116-43 92 9 32 44-65 74-122 28-67-37-13-46Z" fill="url(#alloy)"/>
      <path d="M296 231l127-44 82 14 22 32-143 33-112-8Z" fill="url(#shell)"/>
      <path d="M297 232l98 7 98-32-67-14Z" fill="#9eb2c7" opacity=".6"/>
      <path d="M303 240l83 7 128-34m-97-17 45 4-92 27-44-3Z" stroke="#e4f1ff" opacity=".62"/>
      <path d="M275 253l106 9 18 37-22 35-93-21-19-37Z" fill="#213349"/>
      <path d="M276 266l97 8 9 21-99-12Z" fill="#0b1523"/>
      {[292,358].map((x,i)=><circle key={x} cx={x} cy={276+i*6} r="7" fill="url(#optic)"/>)}
      <path d="M292 296l76 10-4 14-67-13Z" fill="url(#mesh)" stroke="none"/>
      <path d="M397 268l104-29-6 25-91 31Z" fill="url(#mesh)"/>
      <path d="M320 326v29l68 15 23-14v-30" fill="url(#alloy)"/>
      <path d="M290 349l19-13 63 10 17 17-3 46-21 12-64-9-12-13Z" fill="url(#alloy)"/>
      <path d="M290 352l75 11v57l-67-8-10-11Z" fill="#1a2c40"/>
      <g transform="translate(320 383) skewY(7)">
        {[33,29,25,21,17].map((r,i)=><circle key={r} r={r} fill={i===4?'url(#optic)':'#0a1420'} stroke={i%2?'#53718f':'#99b3cc'}/>)}
        <circle cx="-6" cy="-7" r="4" fill="#82ceff" opacity=".65"/>
      </g>
      <path d="M295 267l-22 30-130-11-14-24 21-8Z" fill="url(#alloy)"/>
      <path d="M292 264l-16 14-132-9-6-17Z" fill="url(#shell)"/>
      <path d="M150 278l19 5 26 100-15 9-22-55Z" fill="url(#alloy)"/>
      <path d="M427 291l15-28 202 30-10 33-30 9-152-19Z" fill="url(#alloy)"/>
      <path d="M427 291l10-32 31-4 175 35-20 14Z" fill="url(#shell)"/>
      <path d="M450 297l137 12m-122-4 108 10" opacity=".6"/>
      <path d="M632 315l-12 110-19 6-4-16 5-92Z" fill="url(#alloy)"/>
      <path d="M609 346l-4 67" stroke="#7fa5cc"/>
      <Rotor x={148} y={232}/><Rotor x={635} y={264} size={1.12}/>
    </g>
    <g stroke="#89bfff" opacity=".9">
      <path d="M320 420v34l-47 42h-98M629 225l42-43h79M162 188l-35-43H52"/>
      <circle cx="320" cy="420" r="3" fill="#4698ff"/><circle cx="629" cy="225" r="3"/><circle cx="162" cy="188" r="3"/>
    </g>
    <g fill="#c0d5ef" fontSize="12" fontFamily="var(--mono)" letterSpacing="1.6">
      <text x="52" y="135">UAS / 01</text><text x="678" y="171">VLOS</text><text x="175" y="518">3-AXIS GIMBAL</text>
    </g>
  </svg>
}
