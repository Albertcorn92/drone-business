'use strict'
;(()=>{
  const byId=id=>document.getElementById(id)
  const plates=[...document.querySelectorAll('article')]
  const menu=byId('plates'),priority=byId('priority')
  let index=0,zoom=1
  function scale(value){
    const port=plates[index].querySelector('.viewport')
    const image=port.querySelector('.media')
    const centerX=(port.scrollLeft+port.clientWidth/2)/port.scrollWidth
    const centerY=(port.scrollTop+port.clientHeight/2)/port.scrollHeight
    zoom=Math.max(1,Math.min(6,value))
    image.style.width=(zoom*100)+'%'
    image.style.maxWidth=(Number(image.dataset.max)*zoom)+'vh'
    port.scrollLeft=centerX*port.scrollWidth-port.clientWidth/2
    port.scrollTop=centerY*port.scrollHeight-port.clientHeight/2
    byId('fit').textContent=zoom===1?'Fit':Math.round(zoom*100)+'%'
    port.style.cursor=zoom>1?'grab':'auto'
    port.style.touchAction=zoom>1?'none':'pan-y'
  }
  function choose(i){
    plates[index].hidden=true
    index=(i+plates.length)%plates.length
    plates[index].hidden=false
    menu.value=String(index)
    scale(1)
  }
  function filter(){
    const value=priority.value
    let match=-1
    plates.forEach((plate,i)=>{
      plate.querySelectorAll('[data-priority]').forEach(el=>{
        el.toggleAttribute('hidden',value!=='all'&&el.dataset.priority!==value)
      })
      const count=plate.querySelectorAll('.finding:not([hidden])').length
      plate.querySelector('.empty').hidden=count>0
      if(count&&match<0)match=i
      menu.options[i].textContent=(i+1)+' / '+plate.querySelector('h2').textContent+' ('+count+')'
    })
    if(value!=='all'&&match>=0&&!plates[index].querySelector('.finding:not([hidden])'))choose(match)
  }
  plates.forEach(plate=>{
    plate.querySelector('.total').textContent=plates.length
    const media=plate.querySelector('.media')
    media.dataset.max=parseFloat(media.style.maxWidth)
    media.style.setProperty("--printWidth",Math.floor(Number(media.dataset.max)/65*370)+"px")
    media.style.setProperty("--ratio",String(Number(media.dataset.max)/65))
    const slider=plate.querySelector('input[type=range]')
    if(slider)slider.oninput=()=>media.style.setProperty('--split',slider.value+'%')
    const port=plate.querySelector('.viewport')
    let origin
    port.onpointerdown=e=>{
      if(!e.isPrimary||zoom===1)return
      origin=[e.clientX+port.scrollLeft,e.clientY+port.scrollTop]
      port.setPointerCapture(e.pointerId)
    }
    port.onpointermove=e=>{
      if(origin&&port.hasPointerCapture(e.pointerId))port.scrollTo(origin[0]-e.clientX,origin[1]-e.clientY)
    }
    port.onlostpointercapture=()=>{origin=null}
  })
  menu.onchange=()=>choose(Number(menu.value))
  byId('prev').onclick=()=>choose(index-1)
  byId('next').onclick=()=>choose(index+1)
  byId('in').onclick=()=>scale(zoom+.5)
  byId('out').onclick=()=>scale(zoom-.5)
  byId('fit').onclick=()=>scale(1)
  byId('marks').onclick=()=>{
    const off=document.body.classList.toggle('withoutMarks')
    byId('marks').textContent=off?'Annotations off':'Annotations on'
    byId('marks').setAttribute('aria-pressed',String(!off))
  }
  byId('copy').onclick=async()=>{
    const rows=plates.flatMap((plate,i)=>{
      const gps=plate.querySelector('code')?.textContent||'unavailable'
      return [...plate.querySelectorAll('.finding')].map(finding=>{
        const {number,zone}=finding.dataset
        const priority=finding.querySelector('span').textContent
        const note=finding.querySelector('p').textContent
        return number+'. '+priority+' | Plate '+(i+1)+' | '+(zone||'Observation')+'\n'+note+'\nApproximate camera GPS '+gps
      })
    })
    const text=[document.querySelector('h1').textContent,...(rows.length?rows:['No findings recorded.']),
      document.querySelector('.label').textContent,document.querySelector('footer').firstChild.textContent].join('\n\n')
    const manual=byId('manual')
    manual.hidden=true
    try{
      await navigator.clipboard.writeText(text)
      byId('feedback').textContent='All findings copied.'
    }catch{
      manual.hidden=false
      manual.value=text
      manual.focus()
      manual.select()
      byId('feedback').textContent='Copy the selected text below.'
    }
  }
  byId('print').onclick=()=>window.print()
  let wasOpen=false
  window.addEventListener('beforeprint',()=>{
    const details=document.querySelector('details')
    wasOpen=details.open
    details.open=true
  })
  window.addEventListener('afterprint',()=>{document.querySelector('details').open=wasOpen})
  priority.onchange=filter
  choose(0)
  filter()
})()
