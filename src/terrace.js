import * as T from 'three'
import {texture} from './atmosphere.js'
import {tau,V} from './builders.js'
const {cos,sin,PI}=Math
export function terrace(b,solved){
 const {s,i,rnd,pick,tint,anim,base,rim,gold,blue,light,box,drum,rod,blob,glow,block,add,ball,round,cube,cyl,cone,pot,simple,mat,lit}=b
 const ink=0x27394a,bronze=0x955831
 // Staggered paving stones, bronze and glazed borders
 box(rim,0,-3,0,25,5.72,22);box(rim,0,-3,15,11,5.72,9)
 const tiles=[0xf4daac,0xe7be8d,0xb0a9aa,0xe5cdac,0xc18e6e,0xb6a0aa]
 for(let j=-9;j<=15;j++){
  const n=j<9?8:3
  for(let k=-n;k<=n;k++){
   const x=k*1.47+j%2*.58
   box(tint(tiles[i],.86+rnd()*.21),x,-.11-rnd()*.018,j*1.22,1.458,.22,1.205,(rnd()-.5)*.009)
  }
 }
 for(let a of [-1,1]){
  const x=2.14*a
  box(blue,x,.009,12,.31,.025,15)
  for(let k of [-1,1])box(gold,x+.155*k,.027,12,.031,.019,15)
  for(let k=0;k<46;k++)box(k%3?rim:gold,x,.028,4.73+.32*k,.107,.02,.107,PI/4)
  // coping around sea terraces
  for(let j=0;j<13;j++){
   const axis=j*1.94-11.64
   box(base,axis,.16,-11.14,1.93,.35,.64);box(light,axis,.4,-11.14,1.92,.15,.81)
   if(j%3===0)box(rim,axis,.57,-11.14,.72,1.2,.72)
  }
 }
 function ring(r,w,y,c,x=0,z=0){
  const geo=new T.RingGeometry(r-w,r,96).rotateX(-PI/2)
  add(geo,c,x,y,z,1,1,1,0,simple)
 }
 function disk(r,y,h,c){
  add(new T.CylinderGeometry(r,r,h,80),c,0,y,0)
 }
 disk(5.18,.034,.12,rim);disk(5.1,.112,.083,base);disk(4.72,.173,.081,tiles[i])
 for(const [r,w,c] of [[5,.19,blue],[4.95,.03,gold],[4.6,.05,rim],[3.7,.38,blue],[3.67,.032,gold],[3.39,.03,gold],[3.22,.055,bronze]])ring(r,w,.22+r/1000,c)
 for(let k=0;k<96;k++){
  const a=k*tau/96,x=sin(a),z=cos(a)
  box(gold,x*3.53,.228,z*3.53,k%4?.027:.135,.013,k%4?.119:.135,a+(k%4?0:PI/4))
  if(k%4===0)box(rim,x*4.12,.22,z*4.12,.055,.014,.51,a)
 }
 for(const [r,y,h,c] of [[2.84,.245,.09,rim],[2.72,.36,.16,base],[2.57,.48,.08,gold],[2.52,.59,.14,ink],[2.56,.69,.07,gold],[2.66,.76,.09,light],[2.48,.824,.06,blue]])disk(r,y,h,c)
 blob(0,.855,0,5)
 block(0,0,2.75)
 const col=new T.CylinderGeometry(.43,.53,1,48,1,true)
 const attr=col.attributes.position
 for(let k=0;k<attr.count;k++)if(k%49%3===1||k%49%3===2){attr.setX(k,attr.getX(k)*.943);attr.setZ(k,attr.getZ(k)*.943)}
 col.computeVertexNormals()
 function column(x,z,h,r=1,broken=false){
  block(x,z,.69*r,h);blob(x,0,z,3*r)
  box(rim,x,.14,z,1.58*r,.28,1.58*r)
  box(base,x,.345,z,1.43*r,.14,1.43*r)
  for(const [y,rad,len,c] of [[.45,.72,.11,light],[.53,.6,.09,rim],[.62,.66,.14,base],[.76,.55,.11,gold]])drum(c,x,y,z,rad*r,len)
  const len=h-1.67
  add(col,i===4?ink:base,x,.81+len/2,z,r,len,r)
  for(let j=1;j<len/1.65;j++)drum(rim,x,.81+j*1.65,z,r*(.526-j*1.65*.1/len),.021)
  if(broken)return
  for(let j=0;j<2;j++){
   drum(j?blue:rim,x,.89+j*.118,z,.54*r,.118)
   drum(gold,x,.956+j*.118,z,.552*r,.026)
  }
  for(const [y,rad,len,c] of [[.85,.48,.15,gold],[.66,.5,.25,blue],[.53,.58,.084,gold],[.43,.65,.16,light],[.3,.75,.13,rim]])drum(c,x,h-y,z,rad*r,len)
  box(base,x,h-.13,z,1.68*r,.27,1.68*r)
  if(i===0||i===2)for(let a of [-1,1])for(let side of [-1,1]){
   add(cyl,base,x+side*.57*r,h-.4,z+a*.49*r,.244*r,.38,.244*r,[PI/2,0,0])
   add(cyl,gold,x+side*.57*r,h-.4,z+a*.69*r,.119*r,.044,.119*r,[PI/2,0,0])
  }
 }
 function arch(x,z,r,y,angle,thick=.5){
  for(let j=0;j<19;j++){
   const a=(j-9)*PI/19,mid=j===9
   box(mid?gold:j%2&&i===1?rim:base,x+sin(a)*r*cos(angle),y+cos(a)*r,z-sin(a)*r*sin(angle),r*.175,mid?thick*1.5:thick,mid?.91:.72,[0,angle,-a])
  }
 }
 const cloth=texture((g,w,h)=>{
  g.fillStyle='#'+blue.toString(16).padStart(6,'0');g.fillRect(0,0,w,h)
  g.strokeStyle=g.fillStyle='#ffcf6a'
  for(let off of [10,22,47]){g.lineWidth=off===22?8:2;g.strokeRect(off,0,w-2*off,h-125-off*.6)}
  g.translate(256,588)
  for(let n=0;n<24;n++){
   g.rotate(PI/12);g.beginPath();g.moveTo(-8,94);g.lineTo(0,n%3?138:190);g.lineTo(8,94);g.fill()
  }
  for(let r of [44,57,78,90,153]){g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=r===90?7:4;g.stroke()}
  for(let j=0;j<5;j++){g.beginPath();g.moveTo(-24,-240-j*70);g.lineTo(0,-274-j*70);g.lineTo(24,-240-j*70);g.lineTo(0,-206-j*70);g.closePath();g.stroke()}
  for(let k=0;k<9;k++){g.rotate(PI/19);g.fillRect(0,110,7,7)}
 },512,1280)
 const fabric=new T.MeshBasicMaterial({map:cloth,side:T.DoubleSide,vertexColors:true})
 function banner(x,z,y,w,sign){
  rod(bronze,[x-w*.64,y,z],[x+w*.64,y,z],.048)
  for(let side of [-1,1])add(ball,gold,x+w*.64*side,y,z,.096,.096,.096)
  const g=new T.PlaneGeometry(w,w*2.5,12,15),v=g.attributes.position,cols=[]
  for(let j=0;j<v.count;j++){
   const a=v.getX(j)/w,t=.5-v.getY(j)/(w*2.5),k=.85+.19*cos(a*21)-.15*t
   cols.push(k,k,k)
   v.setY(j,-w*2.5*t+Math.abs(a)*.86*w*t**8)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  const m=new T.Mesh(g,fabric);m.position.set(x,y,z);m.castShadow=true;s.add(m)
  anim.push(()=>{
   const cam=s.userData.camera
   m.visible=!cam||Math.abs(cam.z-z)>2.35||Math.abs(cam.x-x)>1.9
  })
  anim.push(t=>{
   for(let j=0;j<v.count;j++){
    const u=v.getX(j),a=-v.getY(j)/(2.5*w)
    v.setZ(j,.06*sin(u*13)+a*(.27+.21*sin(t*1.6+u*3+a*4+sign)))
   }
   v.needsUpdate=true
  })
 }
 const pool=new T.MeshBasicMaterial({map:b.halo,transparent:true,depthWrite:false,opacity:i===2||i===5?.55:.22,blending:T.AdditiveBlending})
 function lamp(x,z,y=0){
  block(x,z,.45,1.62);blob(x,y,z,1.6)
  box(rim,x,y+.14,z,.73,.28,.73)
  box(base,x,y+.61,z,.56,.78,.56)
  box(light,x,y+1.07,z,.77,.17,.77)
  for(let a of [-1,1]){
   box(blue,x,y+.61,z+.283*a,.295,.58,.026)
   box(gold,x,y+.63,z+.311*a,.122,.122,.03,[0,0,PI/4])
   box(gold,x,y+.63,z+.305*a,.035,.427,.028)
  }
  drum(blue,x,y+1.23,z,.34,.18)
  drum(gold,x,y+1.34,z,.39,.06)
  add(round,0xfff2a5,x,y+1.56,z,.195,.36,.195,0,lit,false)
  for(let k=0;k<4;k++)drum(bronze,x+cos(k*PI/2)*.24,y+1.6,z+sin(k*PI/2)*.24,.028,.48)
  add(cone,gold,x,y+1.93,z,.38,.27,.38);add(ball,gold,x,y+2.1,z,.06,.12,.06)
  glow(x,y+1.57,z,2.33,0xff9934,.84)
  add(b.pl,0xffae42,x,.039,z,3.7,1,3.7,0,pool,false)
 }
 for(const a of [-1,1]){
  column(4.35*a,9.5,7.92,1.23)
  banner(3.73*a,10.41,6.87,1.53,a)
  column(4.51*a,5.7,6.43,1.03)
  box(base,4.35*a,8.08,11.2,2,.34,5.43)
  column(3.95*a,-7.6,6.84)
  column(8.96*a,-7.6,6.84)
  if(a<0){
   if(i!==0)arch(-6.455,-7.6,2.51,4,0,.8)
   else{
    for(let j=0;j<12;j++){
     const x=-9.22+j*.5
     box(blue,x,7.105,-6.88,.291,.414,.046)
     box(gold,x,7.105,-6.847,.132,.132,.039,[0,0,PI/4])
    }
    for(let a of [-1,1])rod(base,[-6.45+a*3.61,7.9,-7.6],[-6.45,9.29,-7.6],.29,cube)
   }
   box(base,-6.45,7.13,-7.6,6.6,.6,1.42)
   box(blue,-6.45,7.5,-7.6,6.84,.16,1.56)
   box(light,-6.45,7.72,-7.6,7.04,.29,1.72)
  }
  for(let j=0;j<3;j++){
   const z=-3+j*4.35
   column(a*10,z,6.6,.85)
   if(j!==2)arch(a*10,z+2.175,2.175,4.26,PI/2,.6)
  }
  box(rim,a*10,6.74,1.27,1.57,.31,10.34)
  box(base,a*10,6.98,1.27,1.69,.18,10.43)
  lamp(2.86*a,6.13);lamp(2.87*a,12.78)
  lamp(2.82*a,-5.2)
  if(i===1||i===5)for(let j=0;j<2;j++){
   const x=a*10,y=7.1,z=-1+j*5
   add(round,blue,x,y,z,2.12,1.75,2.12)
   add(cone,gold,x,y+1.83,z,.27,1.48,.27)
  }
 }
 // Gate of the next century
 const X=6.455,Z=-7.6
 arch(X,Z,2.49,3.35,0,.79)
 for(let a of [-1,1])drum(gold,X+a*2.48,3.37,Z,.69,.22)
 const portalMap=texture((g,w)=>{
  const r=g.createRadialGradient(128,145,2,128,128,129)
  r.addColorStop(0,'#ffffff');r.addColorStop(.65,'#68f3ec');r.addColorStop(.93,'#2e7fc2');r.addColorStop(1,'#f8ce6b')
  g.fillStyle=r;g.fillRect(0,0,w,w)
 })
 const gate=new T.Mesh(new T.CircleGeometry(1,60),new T.MeshBasicMaterial({map:portalMap,transparent:true,side:T.DoubleSide,color:0x92eaff}))
 gate.scale.set(2.12,4.1,1);gate.position.set(X,1.36,Z);s.add(gate)
 const ringGeo=new T.TorusGeometry(1,.015,6,72)
 for(let j=0;j<3;j++)add(ringGeo,gold,X,2.38,Z+.3,1.7-j*.18,1.7-j*.18,1,0,lit)
 for(let j=0;j<48;j++){
  const a=j*PI/24
  box(j%4?gold:light,X+sin(a)*1.53,2.38+cos(a)*1.53,Z+.32,j%4?.037:.124,j%4?.09:.124,.03,[0,0,PI/4-a],lit,false)
 }
 const shine=glow(X,2.35,Z+.33,7,0x74fffe)
 anim.push(t=>{gate.material.opacity=solved()?.81+.12*sin(t*2):.17;shine.material.opacity=solved()?.62:.06})
 block(X,Z,1.26,5)
 // Scholar's desk, open book and brass bound scrolls
 const x=-21.15,z=-.82
 // Covered reading terrace across the western channel
 box(rim,-14.9,-.44,z,10,.61,3.68)
 for(let j=0;j<18;j++)box(j%3?base:light,-10.65-.46*j,-.08,z,.445,.22,3.53)
 drum(rim,x,-3.09,z,3.97,5.87)
 drum(base,x,-.12,z,4.25,.31)
 drum(blue,x,.04,z,3.72,.038)
 drum(base,x,.06,z,3.41,.042)
 ring(3.6,.063,.064,gold,x,z)
 for(const a of [-1,1]){
  for(let j=0;j<6;j++){
   const u=-11-j*1.34
   box(base,u,.46,z+a*1.68,.244,.92,.244)
   box(gold,u,.91,z+a*1.68,.308,.14,.308)
  }
  box(blue,-14.25,.76,z+a*1.68,7.1,.14,.14)
  box(gold,-14.25,.52,z+a*1.68,7.1,.06,.06)
  lamp(-13.4,z+a*1.68); lamp(x-1.22,z+a*2.98)
 }
 for(let j=0;j<6;j++){
  const a=j*PI/3+PI/6,u=x+3.86*cos(a),v=z+3.86*sin(a)
  column(u,v,4.42,.61)
  rod(base,[u,4.47,v],[x+3.86*cos(a+PI/3),4.47,z+3.86*sin(a+PI/3)],.35,cube)
  rod(gold,[u,4.77,v],[x,6.77,z],.09)
  if(j===0||j===5)continue
  for(let k=0;k<3;k++){
   const px=u+(x-u)*.13,pz=v+(z-v)*.13
   if(!k) {
    box(bronze,px,1.37,pz,1.76,2.56,.216,PI/2-a)
    block(px,pz,.71,2.6)
   }
   box(ink,px,1.03+k*.64,pz,1.78,.104,.4,PI/2-a)
   for(let n=0;n<11;n++){
    const l=(n-5)*.148,h=.31+.25*rnd()
    box(pick([0x842e20,blue,bronze,0x29664e]),px-l*sin(a),1.082+k*.64+h*.5,pz+l*cos(a),.124,h,.28,PI/2-a)
   }
  }
 }
 drum(blue,x,4.77,z,4.38,.22)
 drum(gold,x,4.9,z,4.42,.076)
 add(cone,blue,x,5.82,z,4.38,1.79,4.38)
 add(round,gold,x,6.87,z,.26,.44,.26)
 add(round,0xfff0a4,x,3.66,z,.22,.44,.22,0,lit)
 rod(gold,[x,3.97,z],[x,4.78,z],.045)
 glow(x,3.54,z,3)
 
 block(x,z,1,1.42);blob(x,0,z,3.6,2)
 box(rim,x,.54,z,.83,1.08,1.54)
 box(gold,x,1.03,z,1.14,.087,1.99)
 box(ink,x,1.13,z,1.26,.15,2.13)
 for(let a of [-1,1]){
  box(0x7c3523,x,1.31,z-.29*a,.61,.13,.79,[-.32,PI/2,a*.16])
  box(light,x,1.39,z-.29*a,.57,.074,.75,[-.32,PI/2,a*.16])
  for(let j=0;j<6;j++)box(rim,x-.174+j*.069,1.49-.023*j,z-.29*a,.388,.012,.017,[-.32,PI/2,a*.16])
  for(let j=0;j<2;j++)add(cyl,base,x,1.33+j*.204,z+a*.82,.124,.88,.124,[PI/2,PI/2+.13*a,0])
 }
 glow(x,1.59,z,1.94,0xffcf74,.57)
}
