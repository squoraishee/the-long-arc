import * as T from 'three'
import {tau,V} from './builders.js'
const {cos,sin,PI}=Math
export function garden(b){
 const {s,i,rnd,pick,tint,add,ball,round,cone,pot,rod,blob,simple,block,anim}=b
 const green=[0x73862a,0x45631f,0x4d7844,0x51753a,0x757529,0x356552][i]
 const leaves=[[0x315538,0x56803c,0x8c9e37,0xaab635],[0x306048,0x448654,0x84ae46,0x8ea745],[0x254950,0x387268,0x699356,0x92ae49],[0x4a6529,0x819034,0xa69b31,0xefae36],[0x98452a,0xb53523,0xea6523,0xffb83d],[0x70334c,0xb3395d,0xec688e,0xffa39b]][i]
 // Faceted bifurcated fronds with split tips
 const palm=new T.BufferGeometry(),p=[]
 for(let n=0;n<21;n++){
  const v=n/21,u=v+.048
  const edge=q=>[q,.33*sin(q*PI)-.22*q*q,0]
  const blade=(q,a)=>[q+.106*sin(q*PI),edge(q)[1]-.073*sin(q*PI),a*.147*sin(q*PI)**.68]
  for(let a of [-1,1])p.push(...edge(v),...edge(u),...blade(v,a),...blade(v,a),...edge(u),...blade(u-.013,a))
 }
 palm.setAttribute('position',new T.Float32BufferAttribute(p,3));palm.computeVertexNormals()
 const foliage=new T.MeshLambertMaterial({side:T.DoubleSide})
 const grass=new T.BufferGeometry(),q=[]
 for(let k=0;k<7;k++){
  const a=k*2.4,x=cos(a)*rnd()*.6,z=sin(a)*rnd()*.6
  q.push(x-.1,0,z-.05,x+.1,0,z+.05,x+x*.8,.4+rnd()*.83,z+z*.78)
 }
 grass.setAttribute('position',new T.Float32BufferAttribute(q,3));grass.computeVertexNormals()
 function tree(x,z,h,type){
  blob(x,0,z,4);block(x,z,.58,h)
  const angle=rnd()*6,dx=cos(angle)*.105*h,dz=sin(angle)*.105*h
  let u=x,v=z
  const bark=[0x74452b,0x71442a,0x513b39,0x653831,0x5c342b,0x512d32][i]
  for(let n=0;n<6;n++){
   const a=angle+n*2.4
   rod(bark,[x+cos(a)*h*.16,.09,z+sin(a)*h*.16],[x,h*.128,z],h*.027,pot)
  }
  for(let k=0;k<5;k++){
   const t=(k+1)/5,r=x+dx*(t*t-1.6*t),a=z+dz*t
   rod(tint(bark,.75+k*.09),[u,h*k/5,v],[r,h*t+.06,a],(.058-k*.007)*h,pot)
   u=r;v=a
  }
  if(type==='palm'){
   for(let k=0;k<15;k++){
    const a=2.4*k,sz=h*(.39+rnd()*.18)
    add(palm,tint(leaves[k%4],.75+rnd()*.5),u,h-.2,v,sz,sz,sz,[0,a,(k/14-.45)*1.35],foliage)
   }
   for(let k=0;k<6;k++)add(ball,0xaa6432,u+cos(k)*.31,h-.51,v+sin(k)*.31,.22,.28,.23,k,simple)
  }else if(type==='spire'){
   for(let j=0;j<7;j++){
    const r=h*(.143-.012*j)
    add(ball,tint(leaves[0],.48+j*.125),x+.08*sin(j),h*(.27+j*.104),z,r,h*.26,r,j,simple)
   }
  }else{
   for(let j=0;j<9;j++){
    const a=j*2.4,d=(j/9)**.5*h*.5,cx=u+cos(a)*d,cy=h*(1.2-.39*j/9),cz=v+sin(a)*d
    rod(bark,[x,h*(.48+rnd()*.25),z],[cx,cy,cz],h*.032,pot)
    for(let k=0;k<11;k++){
     const r=h*(.068+rnd()*.112),f=k*2.4,l=.24*h*Math.sqrt(rnd())
     const height=(1-l/(.24*h))*h*.107+rnd()*h*.083
     add(k<1?round:ball,tint(leaves[Math.min(3,Math.floor(height/h*19))],.73+rnd()*.41),cx+cos(f)*l,cy+height,cz+sin(f)*l,r,r*.75,r*.96,[rnd()*.42,f,.22],simple)
    }
   }
  }
 }
 const bloom=new T.OctahedronGeometry()
 const flowers=[[0xf86c35,0xffca46,0xfff8df,0xb098ff],[0xff5877,0xffbf35,0xfff0c1],[0xbeb9ff,0x77eaff,0xfba4c6],[0xeb4431,0xffaf29,0xfff9e0],[0xf5a64f,0xff553c,0xfbcd7b],[0xffccfc,0xb69bff,0xe95588]][i]
 function bed(x,z,r,d,count){
  add(round,green,x,-.2,z,r,.57,d,0,simple)
  for(let k=0;k<count;k++){
   const a=k*2.4,b=Math.sqrt(rnd()),u=x+cos(a)*b*r,v=z+sin(a)*b*d,y=.26-.23*b*b,H=rnd()*.44+.18
   if(u<-9.2&&Math.abs(v+.82)<1.64)continue
   if(!(k%5))add(ball,pick(leaves),u,y,v,H*.87,H*.69,H*.8,a,simple)
   else add(grass,tint(green,.72+rnd()*1.14),u,y,v,.33,H,.33,a,foliage,false)
   if(k%4===0){
    const col=pick(flowers)
    for(let n=0;n<4;n++){
     const size=.038+rnd()*.047
     add(bloom,col,u+cos(n*2.4)*.17,y+H*(.69+rnd()*.6),v+sin(n*2.4)*.18,size,size*.82,size,n,simple,false)
    }
   }
  }
 }
 for(let sign of [-1,1]){
  for(let j=0;j<5;j++)bed(sign*4.25,7+j*3.08,1.94,2.3,140)
  for(let j=0;j<5;j++)bed(sign*11.4,-9+j*4,2.3,3.1,108)
  bed(sign*4.3,-10,2.1,2.45,90)
  bed(sign*8,7.8,3.1,1.7,124)
  tree(sign*5.7,12.1,6.7,sign===1&&i<2?'palm':'pine')
  tree(sign*6.8,6.2,sign===-1?5.9:7.7,i<2?'palm':'pine')
  tree(sign*10.8,4.4,5.9,'pine')
  tree(sign*11,-5.7,7.4,i===1?'palm':'pine')
  tree(sign*4.6,-9.3,5.5,'spire')
  tree(sign*5.7,-10.1,4.2,'spire')
  for(let j=0;j<5;j++)tree(sign*(10.8+rnd()*1.4),-10+4*j+(sign<0&&j===2?-2:0),4.6+rnd()*3.3,'spire')
 }
 const dust=new T.BufferGeometry(),data=new Float32Array(840),arr=new T.BufferAttribute(data,3)
 for(let k=0;k<data.length;k+=3){data[k]=rnd()*26-13;data[k+1]=rnd()*8;data[k+2]=rnd()*30-11}
 dust.setAttribute('position',arr)
 const points=new T.Points(dust,new T.PointsMaterial({size:.063,map:b.halo,transparent:true,opacity:.96,color:i===5?0xff9bcc:0xffe585,depthWrite:false,blending:T.AdditiveBlending}))
 s.add(points);anim.push((t,dt)=>{for(let k=0;k<data.length;k+=3){
  data[k]+=dt*(.12+.12*cos(t*.8+k));data[k+1]+=dt*(.13+.087*sin(t+k));if(data[k+1]>8)data[k+1]=0;if(data[k]>13)data[k]=-13
 }arr.needsUpdate=true})
}
