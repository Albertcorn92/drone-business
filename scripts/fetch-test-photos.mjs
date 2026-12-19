// Original Autel JPEGs from https://github.com/OpenDroneMap/odm_data_helenenschacht
// Pin the revision and byte counts so incomplete or substituted downloads are skipped.
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

// Reuse the Studio parser so files must have coordinates Studio can actually read.
const exifr=createRequire(new URL('../apps/report-studio/package.json',import.meta.url))('exifr')
const folder=fileURLToPath(new URL('../client-jobs/test-drone-photos/',import.meta.url))
const base='https://raw.githubusercontent.com/OpenDroneMap/odm_data_helenenschacht/eece33e9ece2ff358a7bdc02e1db6f67925e00c4/images/'
const samples=[
  ['MAX_0102.JPG',15767550],
  ['MAX_0112.JPG',15261591],
  ['MAX_0122.JPG',14134337],
  ['MAX_0132.JPG',14081590],
  ['MAX_0142.JPG',13989308],
  ['MAX_0152.JPG',16093393],
  ['MAX_0162.JPG',15450809],
  ['MAX_0172.JPG',15519995]
]

async function verify(bytes,size){
  if(bytes.length!==size||bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||
     bytes.lastIndexOf(Buffer.from([255,217]))<3)throw Error('Incorrect size or invalid JPEG')
  const gps=await exifr.gps(bytes)
  if(!Number.isFinite(gps?.latitude)||Math.abs(gps.latitude)>90||
     !Number.isFinite(gps.longitude)||Math.abs(gps.longitude)>180)throw Error('No usable EXIF GPS')
}

export async function fetchPhotos(dir=folder,request=fetch,files=samples){
  await mkdir(dir,{recursive:true})
  let count=0
  for(const [name,size] of files){
    if(count===5)break
    const path=join(dir,name.toLowerCase())
    try{
      let bytes
      try{bytes=await readFile(path)}catch(error){if(error.code!=='ENOENT')throw error}
      const cached=Boolean(bytes)
      if(!cached){
        const response=await request(base+name,{signal:AbortSignal.timeout(90000)})
        if(!response.ok)throw Error('HTTP '+response.status)
        bytes=Buffer.from(await response.arrayBuffer())
      }
      await verify(bytes,size)
      if(!cached)await writeFile(path,bytes,{flag:'wx'})
      console.log(cached?'Verified existing':'Saved',name.toLowerCase(),'(JPEG + GPS)')
      count++
    }catch(error){
      console.warn('Skipping',name,'—',error.message)
    }
  }
  return count
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  console.log('Third-party OpenDroneMap images for local Report Studio testing only. Never commit or upload to the public website.')
  console.log('Folder:',folder)
  const count=await fetchPhotos()
  console.log(count,'verified files. Existing files are never overwritten.')
  if(count)console.log('Run npm run dev:studio and start a test job. Drag the JPEGs into Photos & annotations, then open EXIF & GPS.')
  if(count<4){
    console.error('Fewer than four samples available. Check connectivity, move any damaged files aside and rerun npm run test-photos.')
    process.exitCode=1
  }
}
