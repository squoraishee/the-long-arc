import * as T from 'three'
import {tau,V} from './builders.js'
const {cos,sin,PI}=Math
export function panorama(b){
 const {s,i,rnd,base,rim,gold,light,pick,tint,simple,lit,cube,ball,round,cyl,cone,pot,add,glow,anim}=b
 const hill=[0x6598a0,0xc88d67,0x444676,0x65977e,0x8a6876,0x6f659a][i]
 const roof=[0xc1673d,0x25858c,0xcc613e,0x4c505c,0x373746,0x606383][i]
 const geom=new T.DodecahedronGeometry()
 function far(g,c,...p){add(g,c,...p,simple,false)}
 for(let k=0;k<95;k++){
  const a=k*2.4,r=54+rnd()*39,h=9+rnd()**2*14
  far(geom,tint(hill,.52+rnd()*.45),sin(a)*r,-12,cos(a)*r,22,h,16,[rnd()*.3,a,rnd()*.6])
 }
 function town(x,z,sz,num){
  far(geom,hill,x,-7,z,sz,6,sz*.65,.2)
  for(let k=0;k<num;k++){
   const u=x+(rnd()-.5)*sz*1.35,v=z+(rnd()-.5)*sz*.7,w=1+rnd()*1.8,h=2+rnd()*4+Math.max(0,3-Math.abs(x-u)*.3),c=pick([base,light,base,rim])
   far(cube,c,u,h*.5-3.7,v,w,h,w,.03)
   const y=h-3.7
   if(i===1||i===5){far(round,roof,u,y,v,w*.47,w*.49,w*.47,0)}
   else{far(cone,roof,u,y+.42,v,w*.78,1.2,w*.78,.3)}
   if(k%3===0)for(let a=-1;a<2;a++)add(cube,i===2||i===5?0xffc477:0x624d52,u+a*w*.26,y-.7,v+w*.511,.17,.46,.14,0,lit,false)
  }
 }
 town(-24,-30,15,48);town(27,-29,17,44);town(-39,14,17,35);town(22,38,20,47)
 function spire(x,z,sc){
  function part(g,c,y,w,h,rot=0){far(g,c,x,y*sc,z,sc*w,sc*h,sc*w,rot)}
  part(cube,base,2.2,3.9,9,.26)
  for(let j=0;j<3;j++){
   const y=1+j*2
   for(let n=-1;n<=1;n++)far(cube,0x543f47,x+n*.87,y*sc,z+1.91*sc-n*.2,.24,.84,.46,.26)
  }
  part(cube,rim,6.65,4.3,.46,.26);part(cube,light,6.95,4.55,.22,.26)
  part(cyl,base,9,1.41,4);part(cyl,rim,11,1.69,.35);part(cyl,base,11.3,1.84,.27)
  if(i===0){
   for(let j=0;j<8;j++)far(cyl,light,x+cos(j*PI/4)*sc,12.6*sc,z+sin(j*PI/4)*sc,.13*sc,2.42*sc,.13*sc,0)
   add(round,0xffeda1,x,12.55*sc,z,.67,1,.67,0,lit,false);glow(x,12.6*sc,z,9,0xffc86a,.8)
  }else part(cyl,light,12.4,1,2.5)
  part(cyl,rim,13.75,1.41,.32)
  part(i===1||i===5?round:cone,roof,14.48,1.36,i===0?1.35:3.7)
  part(cone,gold,16,.22,2.3)
 }
 spire(-11.2,-26,.76)
 if(i===1){spire(-24,-30,.81);spire(16,-28,1.2)}
 if(i>=3){
  for(let k=0;k<(i===3?5:14);k++){
   const x=16+rnd()*15,h=rnd()*9+5
   far(cyl,rim,x,h/2,-23,.54,h,.54,0);far(cyl,base,x,h,-23,.71,.44,.71,0)
   if(i===3)far(cone,roof,x,h+1.4,-23,.86,2.8,.86,0)
  }
 }
 // Sailing vessels in the channels
 const sail=new T.BufferGeometry().setFromPoints([V(0,0,0),V(0,4,0),V(1.9,.55,0)])
 sail.computeVertexNormals()
 const canvas=new T.MeshLambertMaterial({side:T.DoubleSide})
 for(let k=0;k<12;k++){
  const a=k*2.4,r=26+rnd()*11,x=r*sin(a),z=r*cos(a)
  far(ball,0x692f23,x,-5.24,z,2.5,.7,.74,.2)
  far(cyl,0x623c28,x,-2.8,z,.055,5.4,.055,0)
  for(const side of [-1,1]){
   add(sail,side<0?light:0xf9b985,x,-4.68,z,1,1,1,side<0?PI+.2:.2,canvas,false)
  }
 }
 const birds=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(13*18),3)
 birds.setAttribute('position',verts)
 const flock=new T.Mesh(birds,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x42394b}));flock.frustumCulled=false;s.add(flock)
 anim.push(t=>{
  for(let k=0;k<13;k++){
   const a=t*.083+k*.19,x=23*sin(a)-7,z=-20-6*cos(a*2)-k%5,y=7+k%4+.6*sin(2*a)+.43*k
   for(let w=0;w<2;w++){
    const j=k*6+w*3;verts.setXYZ(j,x-.22,y,z);verts.setXYZ(j+1,x+.21,y,z)
    verts.setXYZ(j+2,x-.25,y+.35*sin(4*t+k),z+(w?1:-1)*.8)
   }
  }verts.needsUpdate=true
 })
}
