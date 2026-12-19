import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'

// Composed patterns keep restricted marketing language out of the repository.
const rules=[
  /\bland\s+survey(?:ing)?\b/, /survey\s+grade\s+accuracy/, /certified\s+mapping/,
  /legal\s+boundary\s+mapping/, /certified\s+volumetric\s+calculations?/,
  /certified\s+roof\s+inspector/, /licensed\s+home\s+inspector/, /structural\s+engineer/,
  /agricultural\s+spraying/, /package\s+delivery/, /\bbvlos\b/, /laanc\s+authorized/
]
let scanned=0
function audit(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const path=join(dir,entry.name)
    if(entry.isDirectory()){
      if(!['node_modules','dist','.vite'].includes(entry.name))audit(path)
    }else if(/\.(html|[jt]sx?|css|svg|json|md)$/.test(path)){
      scanned++
      const source=readFileSync(path,'utf8').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ')
      if(rules.some(r=>r.test(source)))throw Error('Review operating claims in '+path)
    }
  }
}
audit('apps')
audit('packages')
audit("docs/ops")
console.log('Copy audit passed for '+scanned+' files')
