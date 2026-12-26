import {Vector3} from 'three'

const {abs,hypot,min,max,sin,cos,atan2,PI}=Math
export const clamp=(x,a,b)=>min(b,max(a,x))
export const angle=a=>atan2(sin(a),cos(a))
export const dist=(p,b)=>hypot(b.x-p.x,b.z-p.z)
export const turn=(p,b)=>atan2(b.x-p.x,p.z-b.z)
export const locations=[{x:0,z:0,r:4.65,y:6.9},{x:-21.15,z:-.82,r:2.74,y:2.5},{x:6.455,z:-7.6,r:3.05,y:4.85}]
export function navigation(level){
 const {blocks,actor}=level,p=actor.position
 function fit(x,z){
  z=clamp(z,-10.14,16.45)
  const side=z>8.97?3.38:z>6.63?3.38+(8.97-z)*2.5:9.16
  if(x<-17.65){
   const r=hypot(x+21.15,z+.82)
   if(r>3.5){x=-21.15+3.5*(x+21.15)/r;z=-.82+3.5*(z+.82)/r}
  }else if(x<-9.16&&Math.abs(z+.82)<1.46){
   z=clamp(z,-2.04,.4)
  }else x=clamp(x,-side,side)
  for(const b of blocks){
   const dx=x-b.x,dz=z-b.z,r=b.r+.32
   if(abs(dx)>r||abs(dz)>r)continue
   const d=hypot(dx,dz)
   if(d<r){x=b.x+dx*r/(d||1);z=b.z+(d?dz/d:1)*r}
  }
  return {x,z}
 }
 function valid(x,z){const v=fit(x,z);return abs(v.x-x)+abs(v.z-z)<.0001}
 function move(dx,dz){
  let v=fit(p.x+dx,p.z+dz)
  if(dist(p,v)>.22){
   const a=fit(p.x+dx,p.z),b=fit(p.x,p.z+dz)
   v=dist(p,a)<.2?a:dist(p,b)<.2?b:p
  }
  p.x=v.x;p.z=v.z;p.y=p.x<-17.5?.09:p.x<-10.5?.045:clamp((5.35-hypot(p.x,p.z))*.37,0,.225)
 }
 // Breadth-first paths on a small half-metre grid. Skip nodes along visible segments.
 function plan(dest){
  const goal=fit(dest.x,dest.z)
  const list=[{x:p.x,z:p.z}],seen=new Set()
  if(dest.r){
   const d=dist(dest,p),t=1-(dest.r-.38)/d
   const x=p.x+(dest.x-p.x)*t,z=p.z+(dest.z-p.z)*t
   let direct=true
   for(let a=0;a<=1;a+=.012)if(!valid(p.x+(x-p.x)*a,p.z+(z-p.z)*a)){direct=false;break}
   if(direct)return [{x,z}]
  }
  let best=list[0],score=Infinity
  for(let k=0;k<list.length;k++){
   const q=list[k],d=dist(dest.r?dest:goal,q)
   if(d<score){score=d;best=q}
   if(d<(dest.r?dest.r-.32:.43))break
   for(let a=-1;a<=1;a++)for(let h=-1;h<=1;h++){
    if(!a&&!h)continue
    const x=Math.round(q.x*2+a)/2,z=Math.round(q.z*2+h)/2,id=x+64*z
    if(!seen.has(id)&&valid(x,z)){seen.add(id);list.push({x,z,prev:q})}
   }
  }
  const path=[]
  while(best.prev){path.unshift(best);best=best.prev}
  for(let a=0;a<path.length;a++){
   const from=a===0?p:path[a-1]
   for(let k=path.length-1;k>a;k--){
    let ok=true
    const end=path[k],steps=Math.ceil(dist(from,end)*5)
    for(let n=1;n<steps;n++)if(!valid(from.x+(end.x-from.x)*n/steps,from.z+(end.z-from.z)*n/steps)){ok=false;break}
    if(ok){path.splice(a,k-a);break}
   }
  }
  return path
 }
 const offset=new Vector3()
 let camDist=7
 function follow(camera,yaw,pitch,zoom,dt){
  const d=zoom*cos(pitch),h=zoom*sin(pitch)
  offset.set(-sin(yaw)*d,h,cos(yaw)*d)
  let target=zoom
  level.scene.userData.camera=camera.position
  for(const b of blocks){
   const x=b.x-p.x,z=b.z-p.z
   const proj=(x*offset.x+z*offset.z)/d
   const radius=b.r+.19,perp=x*x+z*z-proj*proj
   if(proj<=0||perp>radius*radius||b.h<1.4+proj*h/d)continue
   const hit=proj-Math.sqrt(radius*radius-perp)
   target=min(target,max(1.14,hit/cos(pitch)))
  }
  camDist=target<camDist?target:camDist+(target-camDist)*(1-Math.exp(-7*dt))
  camera.position.copy(p).addScaledVector(offset,camDist/zoom)
  camera.position.y=clamp(camera.position.y+1.6,.52,p.x<-17?4.22:6.24)
  const tilt=Math.atan2(camera.position.y-p.y-1.6,camDist*cos(pitch))
  camera.rotation.set(-tilt+.127*min(camDist/3,1),-yaw,0,'YXZ')
  camera.updateMatrixWorld()
  actor.visible=camDist>2.02
 }
 return {plan,move,follow}
}
