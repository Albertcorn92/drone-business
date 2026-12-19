// Keep GitHub-readable Markdown synchronized without modifying unrelated addresses.
import {readFile,writeFile} from 'node:fs/promises'
import {brand} from '../packages/brand/brand.config.ts'

const sync=process.argv.includes('--write')
const fields={
  'client-agreement-template':['**Provider email** '],
  'b2b-outreach-kit':['[Name] · Upstate Aerial Ops · '],
  'launch-checklist':['**Quote inbox** ','- [ ] Verify ','Resend account registered to ','QUOTE_TO_EMAIL=']
}
for(const [name,prefixes] of Object.entries(fields)){
  const path='docs/ops/'+name+'.md'
  const source=await readFile(path,'utf8')
  let updated=source
  for(const prefix of prefixes){
    const start=updated.indexOf(prefix)
    const offset=start+prefix.length
    const address=updated.slice(offset).match(/^[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0]
    if(start<0||!address)throw Error('Missing business contact after '+prefix+' in '+path)
    updated=updated.slice(0,offset)+brand.email+updated.slice(offset+address.length)
  }
  if(updated!==source){
    if(!sync)throw Error('Outdated business contact in '+path+'. Run npm run sync:contact.')
    await writeFile(path,updated)
  }
}
