import assert from 'node:assert/strict'
import {mkdtemp,readdir,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fetchPhotos} from './fetch-test-photos.mjs'

// Exercise the local downloader offline with the browser test's synthetic GPS fixture.
export async function checkPhotos(sample,plain){
  const dir=await mkdtemp(join(tmpdir(),'uao-test-'))
  try{
    const files=['missing','invalid','untagged','a','b','c','d','e','unused']
      .map(name=>[name+'.JPG',name==='untagged'?plain.length:sample.length])
    let calls=0
    const request=async url=>{
      calls++
      if(url.endsWith('missing.JPG'))return new Response(null,{status:404})
      if(url.endsWith('invalid.JPG'))return new Response(Buffer.alloc(sample.length))
      return new Response(url.endsWith('untagged.JPG')?plain:sample)
    }
    assert.equal(await fetchPhotos(dir,request,files),5)
    assert.equal(calls,8)
    assert.deepEqual((await readdir(dir)).sort(),['a.jpg','b.jpg','c.jpg','d.jpg','e.jpg'])
    assert.deepEqual(await readFile(join(dir,'a.jpg')),sample)
    assert.equal(await fetchPhotos(dir,request,files.slice(3)),5)
    assert.equal(calls,8)
  }finally{await rm(dir,{recursive:true,force:true})}
}
