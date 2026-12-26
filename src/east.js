import {tau} from './builders.js'

const {sin,cos,PI}=Math
const brass=0xc07d3f,ink=0x21233f,amber=0xffca76
const sides=[-1,1]

export function east(b){
 if(b.i===1)cairo(b)
 if(b.i===2)padua(b)
}

// Stepped brackets on the two pillars at the entrance.
function brackets(b,sign){
 const {box,rod,cube,blue,gold}=b
 const z=5.7
 box(blue,sign*3.6,6.57,z,2.78,.23,.33)
 box(gold,sign*3.6,6.7,z,2.85,.055,.37)
 rod(brass,[sign*4.5,5.38,z],[sign*3.08,6.53,z],.105,cube)
 box(gold,sign*2.23,6.59,z,.26,.26,.39,[0,0,PI/4])
}

function cairo(b){
 const {box,rod,cube,round,ball,cone,add,base,blue,light,gold,lit,simple}=b
 const z=-7.6, jade=0x11a5a6
 // A pointed arch of alternating glazed and pale voussoirs.
 const stone=(u,a)=>[a*(3.95-3.95*u*u),7.9+4.16*u-1.02*u*u,z]
 for(const a of sides){
  const x=3.95*a
  for(const [h,w,t,c] of [[7.13,1.33,.58,base],[7.5,1.37,.16,blue],[7.72,1.47,.29,light],[7.92,1.56,.1,gold]]){
   box(c,x,h,z,w,t,1.6)
  }
  for(let j=0;j<12;j++){
   const p=stone(j/12,a),q=stone((j+1)/12,a)
   const x=(p[0]+q[0])*.5,y=(p[1]+q[1])*.5
   const dx=q[0]-p[0],dy=q[1]-p[1],angle=Math.atan2(dy,dx),len=Math.hypot(dx,dy)
   box(j%2?light:blue,x,y,z,len+.048,.8,1.04,[0,0,angle])
   for(const c of sides)box(gold,x-c*sin(angle)*.415,y+c*cos(angle)*.415,z,len+.09,.076,1.1,[0,0,angle])
   box(j%2?jade:gold,x,y,z+.536,.235,.235,.06,[0,0,angle+PI/4])
  }
  brackets(b,a)
 }
 function star(x,y,z,r){
  for(const k of [0,1])box(blue,x,y,z,r*1.48,r*1.48,.155,[0,0,k*PI/4])
  for(let j=0;j<8;j++){
   const t=tau*j/8
   box(gold,x+.675*r*sin(t),y+.675*r*cos(t),z+.082,r*.5,r*.5,.054,[0,0,PI/4-t])
  }
  box(jade,x,y,z+.107,r*.85,r*.85,.08,[0,0,PI/4])
  box(light,x,y,z+.16,r*.32,r*.32,.025)
 }
 star(0,11,z+.56,.75)
 // Eight-pointed carved screens behind the reading desk.
 const lattice=-8.26
 for(let j=0;j<7;j++)box(blue,-6.455,j,lattice,5,.075,.115)
 for(let j=0;j<6;j++)box(blue,-8.955+j,3,lattice,.071,6,.115)
 for(let k=0;k<5;k++){
  const x=-8.455+k
  for(let j=0;j<6;j++){
   const y=.5+j
   for(let a=1;a<8;a+=2){
    const t=tau*a/8
    box(brass,x+.362*sin(t),y+.362*cos(t),lattice-.028,.77,.056,.092,[0,0,-t])
   }
  }
 }
 // Pierced metal lanterns with jewel-coloured glass.
 function lantern(x,y,z,top,r,c){
  rod(brass,[x,y+r,z],[x,top,z],.029,cube)
  for(const a of sides){
   add(cone,blue,x,y+a*r*1.19,z,r,.81*r,r,[a===1?0:PI,0,0])
   add(ball,gold,x,y+a*r*1.61,z,.165*r,.34*r,.165*r)
   for(let j=0;j<8;j++){
    const t=tau*j/8
    box(gold,x+.89*r*sin(t),y+a*r*.844,z+.89*r*cos(t),.784*r,.15*r,.105*r,t)
   }
  }
  add(round,c,x,y,z,.79*r,r*1.15,.79*r,0,lit,false)
  for(let k=0;k<6;k++){
   const t=tau*k/6
   box(brass,x+.78*r*sin(t),y,z+.78*r*cos(t),.083*r,1.74*r,.083*r,t)
  }
 }
 for(const a of sides){
  lantern(a*2.57,5.42,5.7,6.54,.321,0xffe4a2)
  lantern(a*3.25,4.72,5.7,6.54,.246,0x9dfff2)
  star(a*4.51,6.57,6.29,.56)
 }
 // Riverfront pavilion, visible from either side of the central instrument.
 for(const a of sides){
  const x=a*6,z=-22
  const slab=(c,y,w,h)=>add(cube,c,x,y,z,w,h,w,0,simple,false)
  slab(base,-.35,5,11)
  slab(blue,5.17,5.36,.28)
  slab(light,5.44,5.54,.29)
  add(round,jade,x,5.45,z,2.4,2.28,2.4,0,simple,false)
  add(cone,gold,x,8.04,z,.13,1.21,.13,0,simple,false)
  for(let j=-2;j<=2;j++){
   add(cube,ink,x+.84*j,3.4,z+2.5,.47,1.87,.15,0,simple,false)
   add(cube,amber,x+.84*j,3.44,z+2.6,.28,1.37,.1,0,lit,false)
   add(cube,base,x+.84*j,5.82,z+2.41,.51,.55,.51,0,simple,false)
  }
 }
}

function padua(b){
 const {add,rod,box,base,blue,light,gold,lit,simple,cube,cyl,round,ball,cone}=b
 const verdigris=0x206a76,brick=0xb25738
 const X=6.55,Z=-20.6
 function tower(g,c,y,r,h,angle=0){
  add(g,c,X,y,Z,r,h,r,angle,simple,false)
 }
 // Octagonal brick campanile and the open loggia under its copper cupola.
 tower(cube,brick,1.85,4.45,15.5)
 for(const a of sides)for(const d of sides){
  for(let j=0;j<11;j++){
   add(cube,base,X+2.08*a,1.32+j*.724,Z+2.08*d,j%2?.59:.43,.63,j%2?.43:.59,0,simple,false)
  }
 }
 for(const [y,w,h,c] of [[4.61,4.69,.31,base],[8.75,4.66,.35,base],[9,4.89,.14,brick],[9.32,5.09,.46,light]])tower(cube,c,y,w,h)
 for(let j=-1;j<=1;j++){
  for(const a of sides){
   add(cube,ink,X+1.13*j,2.83,Z+2.24*a,.59,1.64,.14,0,simple,false)
   add(cube,amber,X+1.13*j,2.86,Z+2.31*a,.36,1.29,.096,0,lit,false)
  }
 }
 for(const [y,r,h,c] of [[9.69,2.23,.26,ink],[9.88,2.3,.16,base],[10.98,1.54,2.19,ink],[12.06,2.21,.26,base],[12.27,2.33,.16,brass],[12.43,2.44,.2,light]])tower(cyl,c,y,r,h)
 tower(round,verdigris,12.48,2.29,2.14)
 tower(cyl,light,14.61,.34,.99)
 tower(cone,brass,15.4,.54,1.02)
 tower(ball,gold,15.97,.12,.28)
 for(let j=0;j<12;j++){
  const t=tau*j/12,x=sin(t),z=cos(t)
  add(cyl,base,X+x*2,10.96,Z+z*2,.132,2.21,.132,0,simple,false)
  add(cube,amber,X+x*1.53,10.95,Z+z*1.53,.48,1.55,.13,t,lit,false)
  for(let k=0;k<6;k++){
   const p=k=>[X+x*2.27*cos(k*PI/12),12.51+2.16*sin(k*PI/12),Z+z*2.27*cos(k*PI/12)]
   rod(brass,p(k),p(k+1),.065,cube,simple,false)
  }
 }
 // Brass star clock.
 for(const [r,c,d] of [[1.72,brass,.12],[1.53,ink,.21],[.78,blue,.29]]){
  add(cyl,c,X,6.8,Z+2.23+d,r,.17,r,[PI/2,0,0],simple,false)
 }
 for(let k=0;k<24;k++){
  const t=k*tau/24
  box(amber,X+1.28*sin(t),6.8+1.28*cos(t),Z+2.55,.072,k%2?.14:.36,.068,[0,0,-t],lit,false)
 }
 box(amber,X+.34,7.17,Z+2.65,.106,1.37,.085,[0,0,-.74],lit,false)
 box(amber,X-.34,6.61,Z+2.65,.094,1.04,.085,[0,0,1.04],lit,false)

 // Hanging brass astrolabes with fine wire circles in two planes.
 for(const a of sides){
  brackets(b,a)
  const x=a*2.82,y=4.32,z=5.7
  rod(brass,[x,y+.64,z],[x,6.6,z],.026,cube)
  for(let j=0;j<32;j++){
   const t=j*tau/32,u=(j+1)*tau/32
   const p=t=>[x+.608*sin(t),y+.608*cos(t),z]
   const q=t=>[x+.445*sin(t)+.15*a*cos(t),y+.216*cos(t)-.31*a*sin(t),z+.4*cos(t)]
   rod(gold,p(t),p(u),.043,cube)
   rod(amber,q(t),q(u),.019,cube,lit,false)
   if(j%4===0)box(amber,...p(t),.05,.121,.066,[0,0,-t],lit,false)
  }
  add(round,0xffde89,x,y,z,.149,.149,.149,0,lit,false)
  add(round,0xa5e5ff,x+.15*a,y+.216,z+.4,.078,.078,.078,0,lit,false)
  rod(brass,[x,y-.64,z],[x,y-.91,z],.027,cube)
  add(ball,amber,x,y-.99,z,.082,.225,.082,0,lit,false)
 }
}
