import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {brand} from '../../packages/brand/brand.config'

const title=brand.name+' | '+brand.tagline
const description='Request roof imagery, construction progress photos and annotated aerial reports for commercial properties in Syracuse and Central New York.'
const schema={
  '@context':'https://schema.org','@type':'LocalBusiness',name:brand.name,description,
  areaServed:['Syracuse','Onondaga County','Oswego County','Madison County','Cayuga County','Oneida County'].map(name=>name+', NY'),
  ...(brand.phone?{telephone:brand.phone}:{}),
  ...(!brand.email.endsWith('@example.com')?{email:brand.email}:{})
}
export default defineConfig({plugins:[react(),tailwind(),{
  name:'share-metadata',
  transformIndexHtml(){
    return [
      {tag:"link",attrs:{rel:"canonical",href:"/"}},
      {tag:'title',children:title.replaceAll('&','&amp;').replaceAll('<','&lt;')},
      ...Object.entries({description,'twitter:card':'summary_large_image','twitter:title':title,
        'twitter:description':description,'twitter:image':'/og-card.png','twitter:image:alt':title
      }).map(([name,content])=>({tag:'meta',attrs:{name,content}})),
      ...Object.entries({type:'website',locale:'en_US',site_name:brand.name,title,description,url:'/',
        image:'/og-card.png','image:type':'image/png','image:width':'1200','image:height':'630','image:alt':title
      }).map(([name,content])=>({tag:'meta',attrs:{property:'og:'+name,content}})),
      {tag:'script',attrs:{type:'application/ld+json'},children:JSON.stringify(schema).replace(/</g,'\\u003c')}
    ]
  }
}]})
