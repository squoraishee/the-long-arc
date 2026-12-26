// The instruments are enlarged, emblematic kinetic sculptures, not scale replicas.
import * as T from 'three';

const TAU = 2 * Math.PI, {sin, cos, PI} = Math;
const gold = 0xeeb04f, light = 0xffdf8c, brass = 0xa15b2b, copper = 0xe3783f;
const teal = 0x087d82, jade = 0x3feaca, blue = 0x163c53, ink = 0x102434;
const ivory = 0xffedba, wood = 0x71302a, red = 0xb52f26;
const V = (...p) => new T.Vector3(...p);

function picture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function atlas() {
  // Simplified coastlines for the painted globe. Coordinates are longitude, latitude.
  const lands = [
    [-17,14,-13,26,-9,31,-5,36,11,37,12,33,22,32,31,31,35,26,42,11,52,12,49,5,42,-2,40,-11,36,-19,34,-23,30,-31,20,-35,16,-29,12,-17,13,-9,9,-4,8,5,1,6,-5,5,-12,8],
    [44,-14,50,-12,49,-21,45,-25,43,-22],
    [-9,36,-10,44,-2,44,-5,48,4,51,10,55,14,54,22,56,23,60,28,60,25,65,22,65,17,60,12,56,5,59,8,64,19,70,31,71,40,67,43,65,48,67,56,68,67,72,83,73,100,77,114,74,125,73,141,71,158,69,171,70,180,66,175,62,161,60,164,55,156,51,156,61,149,61,142,59,136,55,141,49,133,44,127,41,129,35,126,34,124,40,120,39,122,32,119,25,109,22,106,19,109,11,103,10,101,14,104,2,99,7,97,15,95,17,91,22,86,20,80,14,78,8,74,14,71,22,66,25,58,26,50,30,52,24,57,25,60,22,54,17,44,13,41,18,36,29,34,29,36,36,26,36,27,41,33,42,38,40,41,43,33,45,28,45,27,41,21,39,24,37,22,36,18,42,13,45,17,40,15,38,11,43,6,43,3,42,0,39],
    [-9,50,-5,54,-6,59,-2,58,2,52],[-11,52,-10,55,-6,55,-6,51],
    [-25,65,-18,67,-14,65,-20,63], [131,32,138,37,142,43,142,37,137,34],
    [97,5,104,0,106,-6,102,-4],[106,-6,115,-8,113,-9,106,-8],
    [109,1,116,6,119,2,116,-4,110,-3],[121,18,125,12,126,6,121,10],
    [131,-2,137,-2,150,-6,149,-10,143,-8,139,-5,134,-5],
    [113,-22,122,-17,126,-13,132,-11,138,-17,142,-11,145,-16,150,-23,154,-27,150,-35,145,-39,140,-38,136,-34,130,-32,123,-34,116,-35,114,-29],
    [145,-41,149,-41,147,-44], [174,-35,177,-38,175,-41,173,-39],[173,-41,172,-45,167,-47,168,-44],
    [-80,9,-75,11,-68,11,-61,9,-54,5,-50,1,-45,-2,-35,-6,-39,-18,-43,-23,-48,-25,-54,-34,-58,-39,-64,-42,-67,-49,-64,-55,-72,-54,-75,-47,-73,-37,-70,-27,-71,-18,-77,-13,-81,-5,-79,0,-77,5],
    [-168,66,-155,71,-138,69,-122,70,-107,68,-96,72,-82,66,-91,63,-94,57,-82,54,-78,61,-67,59,-58,51,-69,47,-65,44,-73,41,-76,36,-81,30,-80,25,-84,28,-90,30,-97,26,-97,20,-90,19,-87,22,-88,16,-84,15,-83,10,-78,9,-79,8,-84,8,-92,14,-102,18,-110,25,-115,32,-116,29,-112,24,-115,25,-118,33,-124,38,-124,48,-130,55,-140,60,-148,59,-162,55,-159,59,-166,61],
    [-72,79,-53,83,-28,83,-12,80,-20,75,-22,70,-42,60,-51,64,-56,74],
    [-86,23,-80,23,-74,20,-78,20],[-74,19,-68,19,-72,18],
    [-180,-72,-100,-69,-68,-63,-58,-74,-20,-79,30,-70,75,-68,120,-65,180,-70,180,-90,-180,-90]
  ];
  return picture(1536,768,(c,w,h)=>{
    const gradient = stops => {
      const g = c.createLinearGradient(0,0,0,h);
      stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
      return g;
    };
    c.fillStyle = gradient(['#4a96ad','#1e7598','#17578a','#154371','#103454']);
    c.fillRect(0,0,w,h);
    c.lineJoin = 'round';
    c.beginPath();
    for(const poly of lands){
      for(let i=0;i<poly.length;i+=2){
        c[i?'lineTo':'moveTo']((poly[i]+180)*w/360,(90-poly[i+1])*h/180);
      }
      c.closePath();
    }
    for(const [size,color] of [[20,'#2887aa'],[11,'#41bfc8'],[4,'#fff2a8']]){
      c.strokeStyle=color; c.lineWidth=size; c.stroke();
    }
    c.fillStyle=gradient(['#e6efd7','#67d8ae','#79d59a','#3fb5a2','#c1ebe0']);
    c.fill();
    c.strokeStyle='#ffedac88'; c.lineWidth=1.15;
    for(let i=0;i<24;i++){
      c.beginPath();c.moveTo(i*w/24,0); c.lineTo(i*w/24,h); c.stroke();
      c.beginPath();c.moveTo(0,i*h/12); c.lineTo(w,i*h/12); c.stroke();
    }
  });
}

// Each rigid assembly becomes one indexed mesh per finish. Preserve independent
// transforms only on articulated parts, so the many studs and ticks cost no draws.
function bake(frame, moving) {
  const batches = new Map();
  const collect = node => {
    if(moving.has(node)){ bake(node,moving); return; }
    if(node.isSprite || node.material?.map) return;
    if(node.isMesh){
      if(!batches.has(node.material)) batches.set(node.material,[]);
      batches.get(node.material).push(node);
    } else node.children.forEach(collect);
  };
  frame.children.forEach(collect);
  const inverse = frame.matrixWorld.clone().invert();
  for(const [material, parts] of batches){
    let verts=0, count=0;
    for(const {geometry:g} of parts){
      verts+=g.attributes.position.count;
      count+=g.index?.count ?? g.attributes.position.count;
    }
    const p=new Float32Array(verts*3), n=new Float32Array(verts*3), c=new Float32Array(verts*3);
    const idx=verts>65535 ? new Uint32Array(count) : new Uint16Array(count);
    let vi=0, ii=0;
    for(const obj of parts){
      const g=obj.geometry;
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld));
      const pos=g.attributes.position;
      p.set(pos.array,vi*3); n.set(g.attributes.normal.array,vi*3);
      const color=new T.Color(obj.userData.tint);
      if(material.isMeshPhongMaterial) color.multiplyScalar(1.29);
      for(let i=0;i<pos.count;i++) color.toArray(c,(vi+i)*3);
      if(g.index) for(const k of g.index.array) idx[ii++]=vi+k;
      else for(let k=0;k<pos.count;k++) idx[ii++]=vi+k;
      vi+=pos.count;
      obj.removeFromParent();
      g.dispose();
    }
    const g=new T.BufferGeometry();
    for(const [name,values] of [['position',p],['normal',n],['color',c]]) g.setAttribute(name,new T.BufferAttribute(values,3));
    g.setIndex(new T.BufferAttribute(idx,1));
    const mesh=new T.Mesh(g,material);
    mesh.castShadow=mesh.receiveShadow=!material.transparent && !material.isMeshBasicMaterial;
    frame.add(mesh);
  }
  for(const child of [...frame.children]) if(child.isGroup && child.children.length===0 && !moving.has(child)) child.removeFromParent();
}

export function instrument(index) {
  const root=new T.Group();
  const ticks=[], moving=new Set();
  const enamel=new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x40404c});
  const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0xffe593});
  const luminous=new T.MeshBasicMaterial({vertexColors:true});
  const glass=new T.MeshPhongMaterial({vertexColors:true,shininess:80,specular:0xffffff,transparent:true,opacity:.28,depthWrite:false});
  const polished=new Set([gold,light,brass,copper]);
  function place(parent,obj,x=0,y=0,z=0){
    obj.position.set(x,y,z); parent.add(obj); return obj;
  }
  const group=(parent,...pos)=>place(parent,new T.Group(),...pos);
  const animate=(obj,fn)=>{moving.add(obj);ticks.push(fn)};
  function mesh(parent,g,color,x,y,z,mat=polished.has(color)?metal:enamel) {
    const obj=place(parent,new T.Mesh(g,mat),x,y,z);
    obj.userData.tint=color;
    return obj;
  }
  const ball=(p,c,x,y,z,r,m,detail=10)=>mesh(p,new T.SphereGeometry(r,detail,Math.max(6,Math.floor(detail*.63))),c,x,y,z,m);
  const box=(p,c,x,y,z,w,h,d,m)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z,m);
  const cyl=(p,c,y,r,h,top=r,n=26,m)=>mesh(p,new T.CylinderGeometry(top,r,h,n),c,0,y,0,m);
  const loop=(p,c,r,w,z=0,m,n=r<.45?18:r<1.2?32:60)=>mesh(p,new T.TorusGeometry(r,w,5,n),c,0,0,z,m);
  const gem=(p,c,x,y,z,r,m)=>mesh(p,new T.OctahedronGeometry(r),c,x,y,z,m);
  const horizontal=(p,c,y,r,w,m)=>{const o=loop(p,c,r,w,0,m,r<.32?16:r<.56?24:36);o.rotation.x=PI/2;o.position.y=y;return o};
  function bar(p,c,from,to,r,top=r,n=10,m){
    const a=V(...from), b=V(...to), dir=b.clone().sub(a);
    const o=mesh(p,new T.CylinderGeometry(top,r,dir.length(),n),c,...a.lerp(b,.5).toArray(),m);
    o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return o;
  }
  function wire(p,c,coords,r=.025,m,steps=28){
    const path=new T.CatmullRomCurve3(coords.map(pt=>V(...pt)));
    return mesh(p,new T.TubeGeometry(path,steps,r,6),c,0,0,0,m);
  }
  function mapSurface(p,geometry,map,x,y,z){
    const o=place(p,new T.Mesh(geometry,new T.MeshPhongMaterial({map,color:new T.Color(1.36,1.43,1.4),specular:0x3e515c,shininess:16})),x,y,z);
    o.castShadow=true; return o;
  }
  let haze;
  function glow(p,c,x,y,z,d){
    haze??=picture(96,96,ctx=>{
      const g=ctx.createRadialGradient(48,48,0,48,48,48);
      for(const [a,b] of [[0,1],[.16,.8],[.36,.34],[.6,.12],[1,0]]) g.addColorStop(a,'rgba(255,255,255,'+b+')');
      ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
    });
    const mat=new T.SpriteMaterial({map:haze,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const sprite=place(p,new T.Sprite(mat),x,y,z); sprite.scale.set(d,d,1); return sprite;
  }
  function circle(count,fn) { for(let i=0;i<count;i++){const a=i*TAU/count;fn(i,cos(a),sin(a),a)} }
  function base(r){
    cyl(root,brass,.068,r,.135,r*.96,24);
    horizontal(root,gold,.125,r*.955,.041);
    cyl(root,ink,.204,r*.94,.17,r*.88,24);
    horizontal(root,light,.27,r*.88,.019);
    cyl(root,blue,.305,r*.878,.068,r*.84,48);
    horizontal(root,gold,.343,r*.796,.018);
    circle(24,(_,x,z)=>gem(root,gold,r*.925*x,.201,r*.925*z,.054));
  }
  function medallion(p,r){
    loop(p,brass,r*.9,r*.13,0,metal,24);
    loop(p,light,r*.86,r*.065,r*.108,metal,24);
    ball(p,teal,0,0,0,r*.82).scale.z=.4;
    gem(p,jade,0,0,r*.32,r*.52,luminous).scale.z=.22;
  }

  function armillary(){
    base(1.32);
    cyl(root,brass,.435,.99,.175,.68);
    horizontal(root,light,.52,.68,.04);
    cyl(root,teal,.67,.64,.3,.47);
    horizontal(root,gold,.805,.54,.065);
    cyl(root,brass,.875,.49,.14,.39);
    circle(20,(_,x,z)=>bar(root,gold,[.645*x,.5,.645*z],[.47*x,.8,.47*z],.032,.019,6));
    const center=group(root,0,3.055,0);
    const bezel=group(center);
    // The broad rim is a graduated meridian. Its enamel channel carries bright brass ticks.
    for(const [r,w,c] of [[2.132,.089,brass],[2.06,.047,light],[2.213,.047,gold]]) loop(bezel,c,r,w);
    for(const side of [-1,1]){
      mesh(bezel,new T.RingGeometry(2.055,2.22,96),blue,0,0,.085*side).rotation.y=side>0?0:PI;
      for(const edge of [2.055,2.22]) loop(bezel,light,edge,.018,.086*side);
    }
    circle(144,(i,x,y,a)=>{
      const h=i%6===0?.145:i%3===0?.092:.047;
      box(bezel,i%6===0?light:gold,x*(2.069+h/2),y*(2.069+h/2),0,i%6===0?.041:.016,h,.185).rotation.z=a-PI/2;
      if(i%12===0) for(const side of [-1,1]) gem(bezel,jade,x*2.174,y*2.174,.111*side,.059,luminous).rotation.z=a;
    });
    for(const s of [-1,1]) {
      const boss=group(bezel,s*2.124,0,.084);
      medallion(boss,.208);
      bar(center,brass,[1.966*s,0,0],[2.333*s,0,0],.117,.06);
      ball(center,light,2.331*s,0,0,.06);
      const arm=group(root);
      wire(arm,brass,[[.38*s,.49,0],[1.1*s,.6,0],[1.77*s,1.25,0],[2.138*s,2.134,0],[2.125*s,3.055,0]],.08);
      wire(arm,gold,[[.38*s,.49,.073],[1.1*s,.6,.073],[1.77*s,1.25,.073],[2.138*s,2.134,.073],[2.125*s,3.055,.073]],.021);
      wire(arm,gold,[[.57*s,.42,0],[1.11*s,.42,0],[1.37*s,.66,0],[1.27*s,.79,0],[1.17*s,.71,0]],.037);
    }
    // Sculpted pole star and axis.
    const pole=group(bezel,0,2.16,0);
    for(let i=0;i<4;i++) {
      const ray=gem(pole,i%2?gold:light,0,0,0,.095);
      ray.scale.set(1,i%2?1.66:2.8,.76);ray.rotation.z=i*PI/4;
    }
    ball(pole,ivory,0,0,.104,.065,luminous); glow(pole,0xffac46,0,0,.134,.68);
    const axis=group(center);axis.rotation.z=.408;
    cyl(axis,gold,0,.038,4.236);
    for(const s of [-1,1]){
      cyl(axis,brass,s*1.33,.167,.12);
      horizontal(axis,light,s*1.39,.16,.023);
      gem(axis,light,0,s*1.56,0,.123).scale.y=1.64;
    }
    const earth=mapSurface(axis,new T.SphereGeometry(1.31,52,30),atlas(),0,0,0);
    animate(earth,t=>earth.rotation.y=-1.86-.53*sin(t*.101));
    // Two orbital paths leave a broad unbroken view of the globe between them.
    const ecliptic=group(center); ecliptic.rotation.order='ZXY';
    ecliptic.rotation.z=.445; ecliptic.rotation.x=-1.16;
    loop(ecliptic,gold,1.912,.049);
    for(const s of [-1,1])loop(ecliptic,light,1.914,.014,.06*s);
    circle(36,(i,x,y,a)=>{
      box(ecliptic,i%3?brass:light,1.914*x,1.914*y,0,.068,i%3?.034:.084,.129).rotation.z=a;
    });
    const lunar=group(center);lunar.rotation.order='ZXY';lunar.rotation.x=1.025;
    loop(lunar,light,1.73,.024);
    animate(lunar,t=>lunar.rotation.z=-.7+.32*sin(t*.28));
    const moon=group(lunar);
    ball(moon,0xeee5ce,1.73,0,0,.166,enamel,20);
    animate(moon,t=>moon.rotation.z=PI+.265*t);
    const sun=group(ecliptic);
    const rays=group(sun,1.915,0,0);
    rays.rotation.x=1.16;
    ball(rays,0xfff6a0,0,0,0,.292,luminous,24);
    loop(rays,light,.343,.012);
    circle(16,(i,x,y,a)=>{
      const ray=gem(rays,0xffcf4d,.383*x,.383*y,0,.045,luminous);
      ray.scale.set(i%2?1.45:2.58,.66,.8);ray.rotation.z=a;
    });
    const corona=glow(rays,0xff982c,0,0,.338,2.18);
    animate(sun,t=>{sun.rotation.z=.137+.303*sin(t*.29);corona.material.opacity=.84+.14*sin(t*2.4)});
  }

  function camera(){
    base(1.64);
    // A cutaway pavilion, opened on the long sides so both bundles of rays are visible.
    const pavilion=group(root,.71,.39,0);
    const lattice=(p,x,y,z,r)=>{
      const g=group(p,x,y,z);
      for(let i=0;i<2;i++)box(g,i?teal:gold,0,0,i*.006,r,r,.07).rotation.z=i*PI/4;
      gem(g,light,0,0,.04,r*.44).scale.z=.25;
    };
    for(const side of [-1,1]) {
      for(const z of [-.84,.84]){
        const pillar=group(pavilion,.939*side,0,z);
        cyl(pillar,gold,1.638,.059,3.29,.071,8);
        cyl(pillar,brass,.144,.197,.289,.118,8);
        cyl(pillar,blue,1.647,.087,2.75,.087,8);
        for(const y of [.331,.413,2.94,3.046,3.182]) cyl(pillar,gold,y,.123,.058,.123,8);
      }
      for(const y of [.122,3.358]) {
        box(pavilion,ink,0,y,side*.88,2.11,.266,.097);
        for(const d of [-1,1])box(pavilion,light,0,y+d*.126,side*.88,2.21,.035,.142);
        for(let i=-6;i<=6;i++) lattice(pavilion,i*.16,y,side*.944,.123);
      }
    }
    box(pavilion,teal,0,.031,0,2.24,.166,2.07);
    box(pavilion,brass,0,3.342,0,2.27,.223,1.91);
    box(pavilion,gold,0,3.516,0,2.41,.11,2.16);
    box(pavilion,blue,0,3.611,0,2.29,.08,2.04);
    const roof=group(pavilion,0,3.655,0);
    mesh(roof,new T.SphereGeometry(.966,36,12,0,TAU,0,PI/2),teal,0,0,0).scale.y=.795;
    horizontal(roof,light,.048,.954,.044);
    circle(16,(_,x,z)=>{
      const coords=[];
      for(let i=0;i<=8;i++){const a=PI*i/16;coords.push([.967*x*cos(a),.77*sin(a),.967*z*cos(a)])}
      wire(roof,gold,coords,.023,metal,11);
    });
    cyl(roof,gold,.92,.13,.39,.009,10);
    ball(roof,light,0,.831,0,.093);
    gem(roof,jade,0,1.113,0,.081,luminous);
    glow(roof,jade,0,1.14,0,.65);

    const pinhole=group(root,-.17,2.145,0);
    for(const z of [-1,1]) {
      box(pinhole,blue,0,0,z*.516,.105,3.1,.858);
      box(pinhole,teal,0,z*.819,0,.105,1.484,.174);
    }
    for(const s of [-1,1]){
      const port=group(pinhole,.066*s,0,0);port.rotation.y=s*PI/2;
      for(const [r,w] of [[.09,.021],[.24,.027],[.55,.044]])loop(port,gold,r,w);
      circle(16,(_,x,y,a)=>gem(port,light,x*.393,y*.393,0,.066).rotation.z=a);
    }
    box(root,brass,-1.412,.126,0,.93,.145,.459);
    const post=group(root,-1.84,0,0);
    cyl(post,brass,.168,.28,.325,.213,12);
    cyl(post,blue,.676,.113,.718,.071,12);
    cyl(post,gold,1.195,.096,.535,.185,10);
    for(const y of [.33,.871,1.11]) horizontal(post,light,y,.123,.038);
    // A slender flame with a turquoise cup, projected upside down on the far wall.
    function lamp(p,projected){
      const finish=projected?luminous:metal;
      cyl(p,projected?jade:teal,-.488,.212,.29,.433,14,projected?luminous:enamel);
      cyl(p,gold,-.622,.288,.08,.217,16,finish);
      horizontal(p,light,-.327,.43,.043,finish);
      cyl(p,0xff913b,.175,.274,.958,.013,12,luminous).rotation.z=-.15;
      ball(p,0xffaf3f,0,-.12,0,.261,luminous).scale.y=1.18;
      cyl(p,0xfff09b,-.01,.206,.713,.012,10,luminous).position.z=.083;
      const aureole=glow(p,0xff9428,0,.002,.121,1.7);
      ticks.push(t=>aureole.material.opacity=.8+.14*sin(t*8)+.05*sin(t*14));
    }
    lamp(group(post,0,2.145,0),false);
    const screen=group(root,1.446,2.145,0);screen.rotation.y=-PI*.283;
    box(screen,ink,0,0,0,1.39,2.85,.073);
    for(const s of [-1,1]){
      box(screen,gold,.669*s,0,.044,.04,2.78,.03);
      box(screen,gold,0,1.36*s,.044,1.338,.04,.03);
    }
    const image=group(screen,0,0,.052);
    image.scale.z=.075;image.rotation.z=PI;
    lamp(image,true);
    for(const h of [-.59,-.288,.032,.601]){
      const start=[-1.84,2.145+h,0], end=[1.42,2.145-.964*h,0];
      bar(root,h<-.35?jade:light,start,end,.013,.013,5,luminous);
    }
    for(const s of [-1,1]) {
      const cone=bar(root,0xffcf72,[-.17,2.145,0],[-.17+1.64*s,2.145,0],.015,.621,12,glass);
      cone.scale.z=.468;
    }
    glow(pinhole,light,0,0,.12,.72);
  }

  function telescope(){
    base(1.56);
    const tripod=group(root,-.115,.34,0);
    circle(3,(_,x,z)=>{
      const a=[1.25*x,0,1.25*z], b=[.213*x,1.862,.213*z];
      const point=f=>a.map((v,i)=>v*(1-f)+b[i]*f);
      bar(tripod,wood,a,b,.087,.161,8);
      for(const f of [.03,.15,.67,.93])bar(tripod,gold,point(f-.025),point(f+.025),.122+f*.055,.125+f*.055,8);
      bar(tripod,brass,point(.34),[0,.49,0],.044);
    });
    cyl(tripod,blue,1.864,.47,.203,.4);
    cyl(tripod,brass,2.069,.264,.208,.233);
    for(const y of [1.78,1.857,1.962])horizontal(tripod,light,y,.458-(y-1.78)*.32,.027);
    cyl(tripod,light,1.084,.044,1.275);
    gem(tripod,jade,0,.42,0,.12,luminous);
    const mount=group(tripod,0,2.167,0);
    mount.rotation.y=-.282;
    const tube=group(mount);tube.rotation.z=-.521;
    cyl(tube,wood,.141,.217,3.361,.323);
    cyl(tube,red,.644,.271,1.597,.324);
    cyl(tube,blue,-1.691,.113,.348,.203);
    cyl(tube,brass,1.87,.396,.51,.435);
    cyl(tube,ink,1.87,.411,.336,.435);
    cyl(tube,teal,2.126,.394,.064);
    ball(tube,jade,0,2.163,0,.375).scale.y=.164;
    glow(tube,jade,0,2.204,0,.84);
    for(const [y,r,h] of [[-1.91,.195,.101],[-1.775,.153,.056],[-1.52,.288,.124],[-1.32,.254,.044],[-.768,.266,.091],[-.274,.305,.1],[.203,.324,.112],[.762,.334,.043],[1.278,.361,.051],[1.562,.451,.14],[1.727,.448,.076],[2.018,.471,.054],[2.128,.478,.109]]){
      cyl(tube,gold,y,r,h);
      horizontal(tube,light,y+.5*h,r,.012);
    }
    circle(14,(_,x,z)=>{
      for(const y of [-1,.49,1.49,1.888]) {
        const r=y===1.888?.422:.258+.03*y;
        gem(tube,light,r*x,y,r*z,.041).scale.y=1.884;
      }
      bar(tube,brass,[x*.269,.275,z*.269],[x*.321,1.385,z*.321],.008,.008,5);
    });
    for(const s of [-1,1]){
      const boss=group(mount,0,0,.309*s);boss.rotation.y=s<0?PI:0; medallion(boss,.264);
    }
    animate(tube,t=>tube.rotation.z=-.552+.061*sin(t*.34));
    const system=group(root,-.57,4.507,-.488);
    const clouds=picture(768,384,(ctx,w,h)=>{
      const bands=['#d69766','#eec389','#ffe9c1','#ffe9bc','#deaa80','#b26453','#f2be8c','#ffdea5','#ffeec4','#f3ca8b','#c57452','#c47850','#ffe3ab','#e1a075','#f5d5ac','#af6651','#edba8b','#ffe9bc'];
      ctx.fillStyle=bands[0];ctx.fillRect(0,0,w,h);
      for(let i=1;i<47;i++){
        ctx.fillStyle=bands[Math.floor(i/47*bands.length)];
        ctx.beginPath();ctx.moveTo(0,h);
        for(let x=0;x<=w;x+=2) ctx.lineTo(x,h*i/47+4*sin(x*TAU/w*5+i*.12)+2*cos(x*TAU/w*17-i*.26));
        ctx.lineTo(w,h);ctx.fill();
      }
      ctx.fillStyle='#ffe2b2';ctx.beginPath();ctx.ellipse(w*.496,h*.639,47,22,.07,0,TAU);ctx.fill();
      ctx.fillStyle='#c05437';ctx.beginPath();ctx.ellipse(w*.496,h*.639,36,14,.07,0,TAU);ctx.fill();
    });
    const giant=mapSurface(system,new T.SphereGeometry(.73,36,20),clouds,0,0,0);
    animate(giant,t=>giant.rotation.y=-1.67+.156*t);
    const moons=group(system);
    moons.rotation.order='ZXY';moons.rotation.x=1.28;moons.rotation.z=.242;
    // Indicative periods, deliberately compressed distances and sizes.
    for(const [i,c,r,phase,period] of [[0,gold,.966,-.43,1.77],[1,ivory,1.178,2.844,3.55],[2,0xc49a77,1.436,.23,7.15],[3,0xa2b6c9,1.667,3.57,16.69]]){
      loop(moons,light,r,.007,0,luminous,60);
      const orbit=group(moons);
      ball(orbit,c,r,0,0,[.098,.085,.142,.13][i]);
      animate(orbit,t=>orbit.rotation.z=phase-t*.62/period);
    }
    glow(system,0xefa573,0,0,-.5,3.08);
  }

  function microscope(){
    base(1.924);
    const stand=group(root,-.93,.34,-.19);
    cyl(stand,brass,.531,.316,1.062,.104);
    cyl(stand,blue,1.831,.105,2.671,.105,16);
    for(const [y,r] of [[.16,.313],[.655,.251],[.915,.214],[1.473,.156],[2.241,.155],[3.185,.148]]) horizontal(stand,light,y,r,.04);
    ball(stand,gold,0,3.29,0,.168);
    const stage=group(root,-.14,.436,0);
    cyl(stage,brass,.33,.273,.66,.165);
    cyl(stage,gold,.704,.561,.101);
    cyl(stage,ink,.766,.499,.034);
    box(stage,0xd69152,0,.834,0,.421,.1,.272).rotation.y=.34;
    for(const x of [-.844,.329]){
      const knob=group(root,x,2.933,.265); medallion(knob,.166);
    }
    bar(root,gold,[-.947,2.963,0],[.36,2.963,0],.1);
    const focus=group(root,-.12,1.539,0);
    focus.rotation.z=-.318;
    for(const [y,r,h,top,c] of [
      [.074,.139,.148,.139,ink],[.234,.136,.172,.206,gold],[.592,.21,.565,.434,brass],
      [1.518,.449,1.309,.449,wood],[2.322,.374,.414,.374,brass],[2.695,.317,.453,.317,blue],
      [3.058,.266,.382,.264,brass],[3.321,.399,.168,.439,ink],[3.422,.314,.064,.314,teal]
    ])cyl(focus,c,y,r,h,top);
    for(const [y,r] of [[.12,.14],[.308,.204],[.615,.352],[.879,.452],[1.004,.452],[1.609,.465],[2.025,.451],[2.163,.449],[2.517,.376],[2.899,.348],[3.205,.297],[3.411,.436]]) horizontal(focus,light,y,r,.038);
    circle(12,(_,x,z)=>{
      for(const y of [1.316,1.821]) gem(focus,gold,x*.441,y,z*.441,.084).scale.y=1.583;
    });
    ball(focus,jade,0,.021,0,.108).scale.y=.6;
    glow(focus,jade,0,-.021,0,.662);
    animate(focus,t=>focus.position.y=1.531+.08*sin(t*1.562));

    // A backlit enlargement of Hooke's cork, with uneven chambers and raised rims.
    const field=group(root,-1.076,4.128,.102);
    field.rotation.y=.259;
    loop(field,gold,1.018,.072);
    loop(field,light,.973,.022,.079);
    mesh(field,new T.CircleGeometry(1,48),wood,0,0,-.085);
    mesh(field,new T.CircleGeometry(1,48),brass,0,0,-.09).rotation.y=PI;
    for(let j=-4;j<=4;j++) for(let i=-3;i<=3;i++){
      const x=(i+(j%2)*.5)*.32+.023*sin(i*3+j*5), y=j*.199+.013*cos(i+j*8);
      if(x*x+y*y>.8) continue;
      const cell=group(field,x,y,.01*sin(i-j*6));
      const side=.125+.011*cos(i*4+j);
      const outside=mesh(cell,new T.RingGeometry(side*.744,side,6,1,PI/6),gold,0,0,0);
      outside.scale.x=1.419;
      const wall=cyl(cell,copper,0,side*.96,.143,side*.92,6);
      wall.rotation.x=PI/2;wall.scale.x=1.403;wall.position.z=-.075;
      const inside=mesh(cell,new T.CircleGeometry(side*.75,6,PI/6),i%2?0x782818:0x9f4623,0,0,-.002);
      inside.scale.x=1.419;
    }
    // Water lens, flame and oil reservoir.
    const lamp=group(root,1.56,.339,.024);
    cyl(lamp,brass,.379,.236,.758,.121);
    ball(lamp,gold,0,.79,0,.362).scale.y=.531;
    cyl(lamp,blue,1.028,.133,.252,.075);
    const flame=group(lamp,0,1.402,0);
    gem(flame,light,0,0,0,.187,luminous);
    flame.scale.y=1.833;
    glow(lamp,0xffaa35,0,1.404,0,1.29);
    animate(flame,t=>flame.scale.y=1.799+.141*sin(t*8.3)+.09*cos(t*13.4));
    const lens=group(root,.908,1.563,.125);
    ball(lens,jade,0,0,0,.357,glass,28);
    ball(lens,ivory,-.069,.163,.272,.049,luminous);
    horizontal(lens,gold,-.213,.311,.035);
    bar(lens,brass,[0,-.213,0],[0,-1.244,0],.049);
    bar(root,light,[1.531,1.744,.01],[-.081,1.303,.021],.064,.019,10,glass);
  }

  function induction(){
    base(1.85);
    const frame=group(root,0,2.822,-.274);
    loop(frame,0x363844,1.579,.219,0,enamel,84);
    for(const side of [-1,1]){
      const leg=group(root,1.057*side,.31,-.272);
      cyl(leg,brass,.603,.17,1.188,.092,12);
      cyl(leg,light,.072,.211,.132,.235,12);
      ball(leg,gold,0,1.19,0,.155);
      for(let i=-19;i<=19;i++){
        const a=(side<0?PI:0)+i*.056;
        const turn=group(frame,1.579*cos(a),1.579*sin(a),0);
        turn.rotation.z=a;
        const edge=i===-19||i===19;
        loop(turn,edge?gold:side<0?copper:teal,edge?.39:.337,edge?.068:.05,0,undefined,14).rotation.x=PI/2;
      }
    }
    const meter=group(root,.13,2.872,.205);
    loop(meter,brass,.956,.088);
    loop(meter,light,.886,.037,.066);
    bar(meter,ink,[0,0,-.331],[0,0,.028],.943,.943,44);
    mesh(meter,new T.CircleGeometry(.879,48),ivory,0,0,.06);
    for(let i=-15;i<=15;i++){
      const a=i*.079;
      box(meter,i<0?red:blue,.695*sin(a),.695*cos(a),.077,.025,i%5?.087:.199,.02).rotation.z=-a;
    }
    for(const x of [-1,1])box(meter,blue,.61*x,-.079,.08,.178,.042,.022);
    box(meter,blue,.61,-.079,.08,.042,.178,.022);
    const needle=group(meter,0,-.207,.122);
    bar(needle,red,[0,-.22,0],[0,1,0],.069,.008,8);
    medallion(group(meter,0,-.207,.193),.123);
    bar(root,brass,[.13,.33,.098],[.13,2.243,.098],.139);
    const battery=group(root,-.874,.36,.618);
    for(let i=0;i<13;i++)cyl(battery,[ink,copper,ivory][i%3],.047+i*.067,.352,.065,.352,24);
    for(const y of [.038,.912])horizontal(battery,gold,y,.363,.043);
    for(const s of [-1,1]){
      const y=s<0?1.529:4.184;
      wire(root,copper,[[-.779,y,-.149],[-1.415,y+.457*s,.012],[-2.03-.14*s,2.444+.212*s,.171],[-1.785-.16*s,1.067+.288*s,.59],s<0?[-.874,.365,.618]:[-1.541,1.306,.657]],.038);
      wire(root,teal,[[.771,y,-.22],[1.209,y+.583*s,.428],[1.44,2.871+.514*s,.735],[1.04,2.883+.395*s,.179],[.748,2.886+.36*s,.096]],.044);
    }
    const lever=group(root,-.904,1.306,.657);
    bar(lever,gold,[0,0,0],[-.637,0,0],.035);
    ball(lever,red,-.642,0,0,.098);
    moving.add(lever);
    bar(root,brass,[-1.541,.31,.657],[-1.541,1.306,.657],.057);
    ball(root,light,-1.541,1.306,.657,.098);
    const spark=glow(root,light,-1.531,1.303,.658,.831);
    const pulse=glow(meter,0x44edfb,.666,.044,.149,1.242);
    animate(needle,t=>{
      const phase=t%5, sign=phase<2.5?1:-1, elapsed=phase%2.5;
      const impulse=Math.exp(-elapsed*3.01)*sin(elapsed*6);
      needle.rotation.z=-sign*impulse*2.096;
      lever.rotation.z=sign===1?0:-.709;
      spark.material.opacity=Math.exp(-elapsed*7);
      pulse.material.opacity=Math.abs(impulse);
    });
    const crown=group(frame,0,1.804,.184);
    medallion(crown,.217);
    gem(crown,light,0,.249,0,.114,luminous).scale.y=1.6;
  }

  function molecule(){
    base(1.462);
    cyl(root,brass,.443,1.207,.237,.982);
    cyl(root,ink,.569,.955,.061);
    horizontal(root,jade,.606,.843,.019,luminous);
    horizontal(root,gold,.595,.971,.036);
    const dna=group(root,0,.693,0);
    // Right-handed helix. An angular offset distinguishes the major and minor grooves.
    const bp='ATGCCGATGACTACGG';
    const pairs={A:[gold,teal],T:[teal,gold],G:[red,jade],C:[jade,red]};
    function point(i,j) {
      const a=.844-i*TAU/10.5+j*2.54;
      return [.877*cos(a),i*.295,.877*sin(a)];
    }
    for(const j of [0,1]){
      const path=Array.from({length:bp.length},(_,i)=>point(i,j));
      wire(dna,j?teal:gold,path,.095,enamel,116);
      for(const pos of path)ball(dna,j?jade:light,...pos,.148,undefined,10);
    }
    for(let i=0;i<bp.length;i++){
      const a=point(i,0), b=point(i,1), middle=a.map((v,k)=>(v+b[k])*.5);
      bar(dna,pairs[bp[i]][0],a,middle,.096,.096,8);
      bar(dna,pairs[bp[i]][1],middle,b,.096,.096,8);
      ball(dna,ivory,...middle,.112,luminous,8);
    }
    animate(dna,t=>dna.rotation.y=t*.366);
    const scan=group(root);
    horizontal(scan,ivory,0,1.224,.015,luminous);
    for(const x of [-1,1]){
      gem(scan,jade,x*1.225,0,0,.093,luminous);
      glow(scan,jade,x*1.225,0,0,.749);
    }
    animate(scan,t=>scan.position.y=2.907+2.205*sin(t*.532));
    // Echo the diffraction cross with suspended points of light.
    for(const side of [-1,1]){
      const frame=group(root,1.538*side,2.975,-.218);
      cyl(frame,brass,0,.038,3.243,.038,8);
      for(const y of [-1.607,1.607]){
        gem(frame,gold,0,y,0,.177).scale.y=2.006;
        ball(frame,jade,0,y,0,.119,luminous);
      }
      for(let i=-4;i<=4;i++){
        if(!i) continue;
        for(const k of [-1,1]) {
          const x=.145*i*k;
          const dot=ball(frame,light,x,i*.242,.002,.079,luminous,8);
          dot.scale.set(i%3?1.078:1.804,.611,.799);
          if(i%3===0)glow(frame,light,x,i*.242,.007,.608);
        }
      }
    }
  }

  [armillary,camera,telescope,microscope,induction,molecule][index]();
  const ribbon=group(root,0,.243,0);
  horizontal(ribbon,jade,0,[1.29,1.624,1.538,1.897,1.816,1.432][index],.031,luminous);
  animate(ribbon,(_,solved)=>ribbon.visible=!!solved);
  root.updateMatrixWorld(true);
  bake(root,moving);
  return {root, update(t,solved){ for(const fn of ticks) fn(t,solved) }};
}
