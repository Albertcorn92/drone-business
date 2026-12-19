import type {Mark} from '@ops/brand'
export type Point={x:number;y:number}
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value))
export function normalized(bounds:DOMRect,x:number,y:number):Point{
  return {
    x:clamp(100*(x-bounds.left)/bounds.width,0,100),
    y:clamp(100*(y-bounds.top)/bounds.height,0,100)
  }
}
// Translate both endpoints by the same amount, even when a drag leaves the image.
export function translate(mark:Mark,from:Point,to:Point):Mark{
  const {x,y}=mark
  const endX=mark.tool==='Pin'?x:mark.endX,endY=mark.tool==='Pin'?y:mark.endY
  const dx=clamp(to.x-from.x,-Math.min(x,endX),100-Math.max(x,endX))
  const dy=clamp(to.y-from.y,-Math.min(y,endY),100-Math.max(y,endY))
  return {...mark,x:x+dx,y:y+dy,endX:endX+dx,endY:endY+dy}
}
