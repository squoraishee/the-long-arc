import * as T from 'three'
import {texture, glowMap} from './atmosphere.js'
const {sin,cos,PI}=Math
export const tau=PI*2
export const colors=[0x124879,0x086065,0x502155,0x8a3034,0x124445,0x1f3469]
export const V=(...p)=>new T.Vector3(...p)
export function builders(s,i,rnd,anim,blocks){
 const base=[0xffe3b2,0xe9b57d,0xeed8bd,0xe8d1af,0xddab85,0xe8d8cd][i],rim=[0xc69967,0xba794a,0x9c7563,0x927462,0x824843,0xa99388][i],gold=0xfbb547,blue=colors[i],light=0xfff1c9
 const pick=a=>a[Math.floor(rnd()*a.length)]
 const tint=(c,v=1)=>new T.Color(c).multiplyScalar(v)
 const stone=texture((g,w)=>{
  g.fillStyle='#fafafa';g.fillRect(0,0,w,w)
  for(let a=1;a<512;a*=2){
   const t=document.createElement('canvas');t.width=t.height=a;const b=t.getContext('2d')
   for(let k=0;k<a*a;k++){
    const h=Math.floor(120+135*rnd());b.fillStyle='rgb('+h+','+h+','+h+')';b.fillRect(k%a,Math.floor(k/a),1,1)
   }
   g.globalAlpha=a>100?.15:.076;g.drawImage(t,0,0,w,w)
  }
  g.globalAlpha=.22
  for(let k=0;k<1400;k++){g.fillStyle=pick(['#a88a6b','#654537','#fff']);g.fillRect(w*rnd(),w*rnd(),rnd()*3,rnd()*1.9)}
 },512)
 stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.anisotropy=4
 const halo=glowMap()
 const mat=new T.MeshLambertMaterial({map:stone}),simple=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial()
 const ao=new T.MeshBasicMaterial({transparent:true,opacity:.62,map:halo,depthWrite:false})
 const pl=new T.PlaneGeometry(1,1).rotateX(-PI/2)
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),round=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,16),cone=new T.CylinderGeometry(.01,1,1,10),pot=new T.CylinderGeometry(.68,1,1,14)
 const buf=new Map(),obj=new T.Object3D()
 function add(g,c,x,y,z,w=1,h=1,d=1,rot=0,m=mat,shadow=true){
  const k=g.id+'-'+m.id+'-'+shadow
  if(!buf.has(k))buf.set(k,{g,m,shadow,a:[]})
  obj.position.set(x,y,z);obj.scale.set(w,h,d)
  if(rot.isQuaternion)obj.quaternion.copy(rot)
  else if(Array.isArray(rot))obj.rotation.set(...rot,'YXZ')
  else obj.rotation.set(0,rot,0)
  obj.updateMatrix()
  buf.get(k).a.push([obj.matrix.clone(),new T.Color(c)])
 }
 function finish(){
  for(const {g,m,shadow,a} of buf.values()){
   const batch=new T.InstancedMesh(g,m,a.length)
   a.forEach(([tr,c],k)=>{batch.setMatrixAt(k,tr);batch.setColorAt(k,c)})
   batch.castShadow=shadow; batch.receiveShadow=shadow;s.add(batch)
  }
  buf.clear()
 }
 const box=(...args)=>add(cube,...args)
 const drum=(c,x,y,z,r,h,m,sh)=>add(cyl,c,x,y,z,r,h,r,0,m,sh)
 function rod(c,a,b,r,g=cyl,m,sh){
  const v=V(...a),u=V(...b).sub(v);v.addScaledVector(u,.5)
  add(g,c,v.x,v.y,v.z,r,u.length(),r,new T.Quaternion().setFromUnitVectors(V(0,1,0),u.normalize()),m,sh)
 }
 function blob(x,y,z,w,d=w,rot=0,c=0x3f1a22){add(pl,c,x,y+.009,z,w,1,d,rot,ao,false)}
 function glow(x,y,z,size,col=0xffb434,opacity=.55){
  const spr=new T.Sprite(new T.SpriteMaterial({color:col,map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity}))
  spr.scale.setScalar(size);spr.position.set(x,y,z);s.add(spr);return spr
 }
 function block(x,z,r,h=7){blocks.push({x,z,r,h})}
 return {s,i,rnd,anim,blocks,base,rim,gold,blue,light,pick,tint,halo,mat,simple,lit,ao,pl,cube,ball,round,cyl,cone,pot,add,finish,box,drum,rod,blob,glow,block}
}
