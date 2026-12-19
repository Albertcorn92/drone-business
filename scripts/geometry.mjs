import assert from 'node:assert/strict'
import {normalized,translate} from '../apps/report-studio/src/geometry.ts'

for(const [width,height] of [[400,300],[600,400],[1600,900],[300,500]]){
  for(const zoom of [1,1.5,4]){
    const rect={left:-35,top:91,width:width*zoom,height:height*zoom}
    const point=(x,y)=>normalized(rect,rect.left+x*rect.width,rect.top+y*rect.height)
    assert.deepEqual(point(-1,2),{x:0,y:100})
    assert.deepEqual(point(.25,.75),{x:25,y:75})
    for(const tool of ['Pin','Arrow','Rectangle','Circle']){
      const m={tool,x:25,y:75,endX:65,endY:5}
      for(const dest of [point(-1,2),point(1,0),point(.5,.5)]){
        const moved=translate(m,point(.25,.75),dest)
        assert([moved.x,moved.y,moved.endX,moved.endY].every(n=>n>=0&&n<=100))
        if(tool!=='Pin'){
          assert.equal(moved.endX-moved.x,40)
          assert.equal(moved.endY-moved.y,-70)
        }
      }
    }
  }
}
console.log('Annotation bounds and translations passed')
