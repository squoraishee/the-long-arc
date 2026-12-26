import * as THREE from 'three';

const { sin, cos, PI, abs, max, min, sqrt } = Math;
const TAU = PI * 2;
const ruby = 0xb92826, flame = 0xf84529, wine = 0x7c1e2b;
const brass = 0xcf8036, gold = 0xffce6d, gilt = 0xffe9a6;
const ink = 0x192337, teal = 0x145065, turquoise = 0x30878a;
const hide = 0x5d3026, saddle = 0x9f5030, dark = 0x301f24;

// Each bone owns a set of rigid parts in local coordinates until bindRig packs them together.
function bone(parent, x = 0, y = 0, z = 0) {
  const node = new THREE.Bone();
  parent.add(node);
  node.position.set(x, y, z);
  const xyz = [], rgb = [], norms = [], indices = [];
  function add(g, tint, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index && !g.attributes.normal) g = g.toNonIndexed();
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    if (!g.attributes.normal) g.computeVertexNormals();
    const {position, normal} = g.attributes;
    const c = new THREE.Color(tint), base = xyz.length / 3;
    if (g.index) {
      for(const i of g.index.array) indices.push(base + i);
    } else {
      for(let i=0; i<position.count; i++) indices.push(base+i);
    }
    for (let i = 0; i < position.count; i++) {
      xyz.push(position.getX(i), position.getY(i), position.getZ(i));
      rgb.push(c.r, c.g, c.b);
      norms.push(normal.getX(i), normal.getY(i), normal.getZ(i));
    }
  }
  // Sections ascending from the bottom. Each section has y, radii x/z, offset z/x.
  function loft(color, rings, sides = 12, scallop = 0) {
    const p = [], idx = [];
    rings.forEach(([y, a, b = a, z = 0, x = 0], j) => {
      for (let i = 0; i < sides; i++) {
        const t = (i + .5) * TAU / sides, r = 1 + (i % 2 ? scallop : -scallop);
        p.push(x + a * sin(t) * r, y, z + b * cos(t) * r);
        const k = j * sides + i, n = j * sides + (i+1) % sides;
        if (j > 0) idx.push(k-sides, n-sides, k, k, n-sides, n);
      }
    });
    const end = (rings.length-1) * sides;
    for (let i = 1; i < sides-1; i++) idx.push(0, i+1, i, end, end+i, end+i+1);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setIndex(idx);
    add(geo, color);
  }
  function bead(color, x, y, z, a, b = a, c = a, rx = 0, ry = 0, rz = 0) {
    add(new THREE.SphereGeometry(1,10,6).scale(a,b,c),color,x,y,z,rx,ry,rz);
  }
  function band(color, y, r, height, rz = r, z = 0, x = 0) {
    loft(color, [[y-height*.5, r, rz, z, x],[y+height*.5, r,rz,z,x]]);
  }
  function hoop(color, x, y, z, r, d, rx = 0, ry = 0, rz = 0, sy = 1) {
    add(new THREE.TorusGeometry(r,d,6,32).scale(1,sy,1),color,x,y,z,rx,ry,rz);
  }
  function box(color, x, y, z, a, b, c, rx = 0, ry = 0, rz = 0) {
    add(new THREE.BoxGeometry(a,b,c),color,x,y,z,rx,ry,rz);
  }
  function gem(color,x,y,z,a,b,c=a) {
    add(new THREE.OctahedronGeometry(1).scale(a,b,c),color,x,y,z);
  }
  function finish(mat) {
    node.parts = {mat, xyz, rgb, norms, indices};
    return node;
  }
  return {node, loft, band, hoop, bead, box, gem, add, finish};
}

function bindRig(root, materials) {
  const bones = [];
  root.traverse(node => { if(node.isBone) bones.push(node); });
  // The positions already live in each joint's local frame. There is no bind pose to undo.
  const rig = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4()));
  for (const mat of materials) {
    const vertices = [], colors = [], normals = [], triangles = [], joints = [], weights = [];
    bones.forEach(({parts}, i) => {
      if(parts.mat !== mat) return;
      const start = vertices.length / 3;
      vertices.push(...parts.xyz);
      colors.push(...parts.rgb);
      normals.push(...parts.norms);
      for (const index of parts.indices) triangles.push(start + index);
      for (let v=0; v<parts.xyz.length; v+=3) {
        joints.push(i,0,0,0);
        weights.push(255,0,0,0);
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(joints,4));
    geo.setAttribute('skinWeight',new THREE.Uint8BufferAttribute(weights,4,true));
    geo.setIndex(triangles);
    const mesh = new THREE.SkinnedMesh(geo,mat);
    mesh.bind(rig, new THREE.Matrix4());
    mesh.castShadow = !mat.isMeshBasicMaterial;
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,1,0),1.85);
    root.add(mesh);
  }
  for(const joint of bones) delete joint.parts;
}

function clothTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 720; canvas.height = 900;
  const c = canvas.getContext('2d');
  const field = c.createLinearGradient(0, 0, 0, 900);
  for (const [y, color] of [[0,'#881121'],[.23,'#f73721'],[.59,'#dc221c'],[1,'#8e1129']])
    field.addColorStop(y,color);
  c.fillStyle = field;
  c.fillRect(0,0,720,900);
  const line = (color,w,x,y) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x,y); };
  for(const x of [0,720]){
    line('#980e1b',85,x,0); c.lineTo(x,890); c.stroke();
    line('#ffb448',18,x,0); c.lineTo(x,890); c.stroke();
    const a = x === 0 ? 38 : 682;
    line('#ffcc63',4,a,0); c.lineTo(a,890); c.stroke();
  }
  c.fillStyle = '#6b1725';
  c.fillRect(0,799,720,101);
  for (const [y,w] of [[797,5],[811,8],[879,5],[896,12]]) {
    c.fillStyle = '#ffbd52'; c.fillRect(0,y,720,w);
  }
  function diamond(x,y,w,h,color) {
    c.fillStyle = color;
    c.beginPath(); c.moveTo(x,y-h); c.lineTo(x+w,y);
    c.lineTo(x,y+h); c.lineTo(x-w,y); c.closePath(); c.fill();
  }
  for(let x = 0; x <= 720; x += 60) {
    diamond(x,845,30,27,'#ffb53d'); diamond(x,845,19,19,'#8f2130');
    diamond(x,845,7,9,'#ffd382');
  }
  // An orrery stitched over a wind rose.
  function circle(r, w, color='#ffda75') {
    c.strokeStyle = color; c.lineWidth = w;
    c.beginPath(); c.arc(0,0,r,0,TAU); c.stroke();
  }
  c.translate(360,395);
  c.scale(1.12,1);
  circle(126,10); circle(148,3);
  for (let i=0; i<32; i++){
    diamond(0,-137,3,6,'#ffdd83'); c.rotate(TAU/32);
  }
  c.save(); c.rotate(-.52); c.scale(1,.29); circle(198,9); c.restore();
  for(let i=0; i<8; i++){
    const h = i%2 ? 100 : (i%4 ? 183 : i===4 ? 198 : 265);
    const w = i%2 ? 16 : 32;
    c.beginPath(); c.moveTo(-w,30); c.lineTo(0,h); c.lineTo(w,30);
    c.closePath(); c.fillStyle='#ffdf82'; c.fill();
    c.beginPath(); c.moveTo(0,43); c.lineTo(0,h-13); c.lineTo(w-3,37);
    c.closePath(); c.fillStyle='#f7952d'; c.fill();
    c.rotate(PI/4);
  }
  c.fillStyle='#772132'; c.beginPath(); c.arc(0,0,49,0,TAU); c.fill();
  circle(49,6,'#ffecb3'); circle(27,5); diamond(0,0,12,21,'#fff3bd');
  diamond(0,301,10,24,'#ffd476');
  for(const s of [-1,1]) {
    diamond(s*153,128,8,17,'#fff2af');
    diamond(s*213,-28,6,11,'#fff2af');
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function cape(parent) {
  const map = clothTexture();
  const cloth = new THREE.MeshStandardMaterial({
    map, roughness:.91, emissive:0xffffff, emissiveMap:map, emissiveIntensity:.24, side:THREE.DoubleSide
  });
  const nx = 30, ny = 24;
  const sheet = new THREE.PlaneGeometry(1,1,nx,ny);
  const mantle = new THREE.Mesh(sheet,cloth);
  const tailGeo = new THREE.PlaneGeometry(1,1,2,16);
  // Cut the wind ribbon from the same embroidered cloth, across a golden selvedge.
  for(let j=0; j<=16; j++) for(let i=0; i<=2; i++) {
    tailGeo.attributes.uv.setXY(j*3+i,.012+.05*i,1-(.08+.91*j/16));
  }
  const tail = new THREE.Mesh(tailGeo, cloth);
  parent.add(mantle, tail);
  for(const m of [mantle,tail]) {
    m.castShadow = true;
    m.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
    m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,0,.4),1.75);
  }
  return (t, moving, stride) => {
    const gust = .54 + .30*sin(t*1.78) + .16*sin(t*3.9);
    const p = sheet.attributes.position;
    for (let j=0; j<=ny; j++) {
      const v = j/ny, sway = sin(t*3.1 - 4*v), lift = moving*v*v;
      for(let i = 0; i<=nx; i++) {
        const u = 2*i/nx - 1, edge = abs(u);
        const fold = sin(10.7*u + v*.56 + .46*sway*v) + .42*sin(18*u-2*v);
        const x = (.258 + .198*v + .05*lift)*u - v*v*(.047 + .23*gust) + .042*v*sway;
        const y = .517 - v*(1.056 - .19*edge) + .052*v*v*fold
           + (.175 + .19*gust)*lift + .066*v*edge*sin(4*t+u) - .087*edge*(1-v);
        const z = .191 + .17*v + (.468+.09*stride*u)*moving*v + .046*v*sway
           - (.119 + .04*v)*edge*edge + (.022+.049*v)*fold + .10*v*v*gust
           + .055*max(0,-u) + .058*moving*edge;
        p.setXYZ(j*(nx+1)+i,x,y,z);
      }
    }
    p.needsUpdate = true;
    sheet.computeVertexNormals();
    const r = tailGeo.attributes.position;
    for(let j=0; j<=16; j++) {
      const v = j/16, wave = sin(t*4-v*6);
      for(let i=0; i<=2; i++) {
        const u = i-1;
        r.setXYZ(j*3+i,
          -.128 - (.55+.226*gust)*v + .027*u*wave - .03*wave*v,
          .594 - v*(.122+.32*(1-gust)-.219*moving) + .084*wave*v + .061*u - (j===16 && i===1 ? .071 : 0),
          .135 + (.305+.398*moving)*v + .055*cos(t*4-5*v)*v - .028*u);
      }
    }
    r.needsUpdate = true;
    tailGeo.computeVertexNormals();
  };
}

// The hood is sewn in curved sections from the nape to the pointed brow.
function hood(body, mat, light) {
  const h = bone(body, 0,.556,-.019);
  function hoodSection(color, sections) {
    const p=[], idx=[], sides=24;
    sections.forEach(([z,y,w,r],j) => {
      for(let i=0; i<sides; i++) {
        const a = i*TAU/sides, dx = sin(a), dy = cos(a);
        const pleat = (1-.03*cos(6*a))*(1-.19*dy);
        p.push(dx*w*pleat,y+r*(dy+.13*max(0,dy)**16),
          z + (w ? -.029*max(0,dy)**8 + .056*max(0,-dy)**2 : 0));
        const k=j*sides+i,n=j*sides+(i+1)%sides;
        if(j) idx.push(k-sides,n-sides,k,k,n-sides,n);
      }
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p,3));
    g.setIndex(idx);
    h.add(g, color);
  }
  const mantle = [-.163,.201,.186,.205], opening = [-.187,.20,.153,.172];
  hoodSection(ruby,[[.229,.115,0,0],[.211,.147,.093,.106],[.15,.179,.159,.158],
    [.066,.193,.189,.192]]);
  hoodSection(0xe93320,[[.066,.193,.189,.192],[-.023,.204,.187,.202],
    [-.116,.211,.182,.2],mantle]);
  hoodSection(wine,[mantle,[-.18,.2,.189,.208]]);
  hoodSection(gold,[[-.18,.2,.189,.208],[-.194,.2,.179,.201]]);
  hoodSection(ruby,[[-.194,.2,.179,.201],opening]);
  hoodSection(0x41182a,[opening,[-.121,.205,.123,.148]]);
  hoodSection(0x111428,[[-.121,.205,.123,.148],[-.145,.218,0,0]]);
  const eyes = bone(h.node,0,.197,-.151);
  for (const s of [-1,1]) {
    eyes.bead(gilt,.052*s,0,0,.013,.032,.013,0,0,-s*.09);
    h.bead(brass,.186*s,.157,-.132,.022,.035,.022);
    h.gem(gold,.201*s,.086,-.133,.017,.044);
  }
  eyes.finish(light);
  h.gem(brass,0,.398,-.235,.035,.051,.017);
  h.gem(gilt,0,.399,-.248,.017,.035,.009);
  h.gem(brass,0,.135,.226,.029,.045,.009);
  h.gem(gold,0,.135,.233,.016,.032,.006);
  for(const s of [-1,1]) h.gem(gold,s*.045,.135,.22,.009,.014,.006);
  return {head:h.finish(mat),eyes:eyes.node};
}

function torso(root, mat) {
  const trunk = bone(root);
  trunk.loft(ink,[[-.214,.237,.176],[-.125,.228,.165],[-.035,.198,.121],
    [.129,.172,.109],[.317,.225,.145],[.427,.224,.126],[.514,.107,.088]],16);
  trunk.loft(teal,[[-.134,.248,.165],[-.024,.218,.145],[.141,.195,.131],
    [.362,.239,.158],[.466,.22,.125],[.515,.123,.112]],16,.043);
  trunk.band(brass,-.121,.253,.017,.174);
  trunk.band(turquoise,.134,.202,.035,.14);
  trunk.band(hide,.065,.22,.094,.153);
  trunk.band(saddle,.049,.225,.051,.16);
  trunk.box(brass,0,.063,-.16,.117,.075,.017);
  trunk.box(dark,0,.063,-.175,.086,.049,.015);
  trunk.gem(gold,0,.063,-.188,.033,.032,.008);
  // Shoulder strap and astrolabe brooch.
  trunk.box(hide,.016,.28,-.14,.073,.531,.044,0,0,-.759);
  trunk.box(saddle,.005,.281,-.157,.055,.497,.021,0,0,-.759);
  trunk.bead(brass,.083,.366,-.17,.064,.064,.021);
  trunk.hoop(gilt,.083,.366,-.189,.05,.008);
  trunk.gem(turquoise,.083,.366,-.193,.027,.04,.022);
  // Layered scarf.
  trunk.loft(wine,[[.404,.202,.183],[.459,.315,.212],[.518,.256,.184],[.584,.173,.154]],18,.06);
  trunk.loft(ruby,[[.444,.312,.206],[.484,.303,.225],[.59,.171,.179]],18,.025);
  trunk.loft(gold,[[.445,.322,.211],[.46,.325,.224]],18);
  trunk.loft(0xe33823,[[.498,.237,.232],[.543,.264,.237],[.609,.208,.208]],20,.042);
  trunk.loft(flame,[[.56,.219,.22],[.606,.258,.227],[.632,.193,.2]],16,.04);
  for (const s of [-1,1]) {
    trunk.bead(brass,s*.231,.465,-.153,.046,.046,.031);
    trunk.gem(gilt,s*.231,.465,-.184,.023,.033,.017);
  }
  return trunk.finish(mat);
}

function satchel(body, mat) {
  const bag = bone(body,-.274,-.025,-.071);
  bag.box(dark,0,0,0,.152,.219,.234);
  bag.box(saddle,0,-.004,.003,.166,.197,.248);
  bag.box(hide,-.012,.052,.016,.179,.117,.255);
  bag.box(saddle,-.018,.059,.02,.179,.09,.255);
  for(const z of [-.065,.073]) {
    bag.box(dark,-.014,-.009,z,.194,.189,.03);
    bag.box(brass,-.117,.005,z,.019,.059,.053);
  }
  bag.box(hide,0,.012,.151,.05,.195,.025);
  bag.box(gold,0,.009,.166,.062,.052,.014);
  bag.box(hide,0,.018,-.126,.047,.18,.022);
  bag.box(brass,0,.016,-.139,.058,.047,.012);
  bag.gem(gilt,0,.015,-.147,.019,.016,.009);
  // Map roll.
  bag.add(new THREE.CylinderGeometry(.038,.038,.34,10),0xffcf86,0,.144,.025,PI/2);
  for(const z of [-.082,.132]){
    bag.add(new THREE.CylinderGeometry(.045,.045,.026,10),hide,0,.144,z,PI/2);
  }
  bag.hoop(brass,0,.144,.197,.025,.005);
  bag.finish(mat);
  return bag.node;
}

function arm(body, s, mat) {
  const arm = bone(body,s*.238,.433,0);
  arm.loft(ink,[[-.324,.063],[-.259,.087],[-.221,.075],[-.107,.097],[-.017,.081],[.038,.043]]);
  arm.loft(teal,[[-.228,.086],[-.18,.104],[-.116,.101],[-.046,.09]],12,.055);
  arm.band(turquoise,-.222,.091,.025);
  arm.loft(brass,[[-.131,.101],[-.114,.12],[-.09,.118],[-.023,.107]]);
  arm.loft(0x21536a,[[-.107,.12],[-.024,.122],[.038,.096],[.077,.036]]);
  arm.band(gold,-.098,.125,.018);
  arm.gem(gilt,s*.122,-.04,0,.014,.041,.036);
  const fore = bone(arm.node,0,-.291,0);
  fore.loft(hide,[[-.262,.05],[-.198,.052],[-.107,.076],[-.018,.071],[.018,.041]]);
  fore.loft(saddle,[[-.192,.066],[-.079,.085],[-.048,.079]]);
  fore.band(brass,-.2,.073,.037);
  fore.band(gilt,-.184,.074,.009);
  fore.band(gold,-.056,.085,.023);
  fore.band(hide,-.131,.08,.03);
  fore.gem(gold,s*.081,-.127,0,.01,.045,.029);
  fore.bead(dark,.01*s,-.287,0,.062,.078,.061);
  fore.bead(hide,-.031*s,-.268,-.03,.034,.043,.036);
  return {upper: arm.finish(mat), fore: fore.finish(mat)};
}

function leg(root, s, mat) {
  const leg = bone(root,.112*s,0,0);
  leg.loft(ink,[[-.426,.056],[-.368,.086],[-.327,.103],[-.27,.095],[-.07,.119],[.041,.096]]);
  leg.band(dark,-.241,.108,.05);
  leg.band(saddle,-.247,.109,.024);
  const shin=bone(leg.node,0,-.39,0);
  shin.loft(hide,[[-.405,.074],[-.334,.079],[-.284,.074],[-.166,.097],[-.059,.09],[.002,.076]]);
  shin.loft(saddle,[[-.103,.09],[-.047,.112],[-.016,.099]]);
  shin.band(brass,-.034,.113,.022);
  shin.band(dark,-.122,.1,.031);
  shin.band(dark,-.288,.087,.053);
  shin.band(brass,-.28,.089,.013);
  shin.band(saddle,-.35,.089,.039);
  shin.gem(gold,s*.085,-.291,0,.017,.034,.029);
  shin.bead(ink,0,-.014,-.066,.062,.088,.05);
  shin.gem(brass,0,-.008,-.12,.045,.073,.017);
  const foot=bone(shin.node,0,-.4,0);
  foot.loft(dark,[[-.113,.093,.153,-.056],[-.075,.098,.16,-.062]]);
  foot.loft(hide,[[-.077,.096,.16,-.062],[-.026,.097,.156,-.062],[.026,.077,.098,-.009],[.053,.069,.077]]);
  foot.band(saddle,-.067,.098,.02,.156,-.064);
  foot.bead(0x713629,0,-.041,-.163,.073,.041,.06);
  return {thigh: leg.finish(mat), shin: shin.finish(mat), foot:foot.finish(mat)};
}

function staff(root, mat, light) {
  const stick = bone(root);
  stick.loft(hide,[[-.914,.018],[-.209,.024],[.436,.024],[.664,.029]]);
  stick.loft(brass,[[-.944,.011],[-.903,.034],[-.827,.025]]);
  stick.loft(brass,[[.411,.026],[.552,.047],[.617,.028],[.665,.078],[.695,.038]]);
  stick.band(gold,.55,.049,.016);
  stick.band(gilt,.658,.074,.014);
  stick.band(saddle,0,.033,.32);
  for(const y of [-.902,-.813,-.633,-.18,-.14,.15,.19,.351,.399,.479]) {
    stick.band(gold,y,.037,.02);
  }
  stick.hoop(brass,0,.852,0,.178,.015);
  stick.hoop(gold,0,.852,0,.157,.0075);
  for(const s of [-1,1]) {
    stick.gem(gold,.178*s,.852,0,.041,.03,.023);
    stick.bead(turquoise,.178*s,.852,.022,.016);
    stick.gem(gold,.085*s,.689,0,.017,.047,.017);
  }
  stick.gem(gold,0,1.057,0,.035,.089,.026);
  stick.gem(gilt,0,1.063,.014,.018,.057,.017);
  const orbits = bone(stick.node,0,.852,0);
  orbits.hoop(gilt,0,0,0,.191,.0065,1.24,.2);
  orbits.hoop(gold,0,0,0,.139,.006,-.47,.77);
  orbits.bead(gold,.191,0,0,.025);
  orbits.bead(brass,-.191,0,0,.021);
  const lightCore = bone(stick.node,0,.852,0);
  lightCore.gem(0xffdf77,0,0,0,.065,.127);
  lightCore.gem(gilt,0,0,0,.105,.047,.041);
  lightCore.gem(gilt,0,0,0,.041,.047,.105);
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 128;
  const c = canvas.getContext('2d'), a = c.createRadialGradient(64,64,0,64,64,64);
  a.addColorStop(0,'#fff9ca'); a.addColorStop(.22,'#ffa931ce');
  a.addColorStop(.49,'#ff790347'); a.addColorStop(1,'#ff690000');
  c.fillStyle = a;
  c.fillRect(0,0,128,128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,
    depthWrite:false,blending:THREE.AdditiveBlending}));
  stick.node.add(aura);
  aura.position.set(0,.852,.015);
  orbits.finish(mat); lightCore.finish(light);
  return {stick:stick.finish(mat), aura, orbits:orbits.node, core:lightCore.node};
}

export function traveler() {
  const root = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.76,metalness:.035});
  const light = new THREE.MeshBasicMaterial({vertexColors:true});
  const body = torso(root,mat);
  const {head,eyes} = hood(body,mat,light);
  const cloak = cape(body);
  const bag = satchel(body,mat);
  const left = arm(body,-1,mat), right = arm(body,1,mat);
  const legs = [leg(root,-1,mat),leg(root,1,mat)];
  const {stick,orbits,core,aura} = staff(root,mat,light);
  bindRig(root,[mat,light]);
  const grip = [right.fore,right.upper,body];
  let phase = 0, moving = 0, running = 0;
  function update(t, speed=0, dt=.016) {
    const ease = 1 - Math.exp(-dt*14);
    moving += (min(1, speed / 3) - moving)*ease;
    running += (min(1,max(0,(speed - 3.8) / 2.6)) - running)*ease;
    phase = (phase + dt * (10.35 + 3.4*running)*moving) % TAU;
    const breath = sin(t*2.43), stride = sin(phase), step = stride*moving;
    const hip = .883 + (.016*cos(phase*2) - .038)*moving + (.010 - .042*cos(phase*2))*running;
    body.position.set(.015*moving*cos(phase), hip + .008*breath, 0);
    body.rotation.set(-.024 - .065*moving - .15*running,
      .135*step + .038*sin(t*.94), .027*step + .011*breath);
    head.rotation.set(.063*running + .024*breath,-.125*step + .118*sin(1.31*t),.022*sin(t*1.4));
    eyes.scale.y = max(.03,min(1,abs(t%4.83-1.9)*14));
    bag.rotation.set(-.12*step,.22,-.18 + .091*moving*cos(2*phase));
    left.upper.rotation.set(-.67*step-.156-.13*running,.145,.03*step-.41);
    left.fore.rotation.x = .342 + .401*moving + .316*running - .064*step;
    right.upper.rotation.set(-.066+.245*step,0,.489 + .031*breath);
    right.fore.rotation.x = 1.275 - .164*step + .059*breath + .195*moving*cos(phase)**2 + .169*running;
    // Anchor the staff to the gloved hand, maintaining world-space balance as the elbow flexes.
    stick.position.set(.013,-.289,0);
    for (const joint of grip) {
      stick.position.applyQuaternion(joint.quaternion).add(joint.position);
    }
    stick.rotation.set(-.078 + .365*step - .04*running,-.21 + .119*breath,-.103 + .025*breath);
    stick.position.y = max(stick.position.y,.944*cos(stick.rotation.x)*cos(stick.rotation.z)+.007);
    orbits.rotation.y = t*1.46;
    core.rotation.y = -t*2;
    aura.scale.setScalar(.664+.06*sin(t*5));

    // Solve the two leg triangles to keep soles close to the floor during stance.
    legs.forEach(({thigh,shin,foot},i) => {
      const k = i ? 1 : -1;
      const s = stride*k, lift = max(0,-cos(phase)*k);
      const z = (.386 + .041*running)*step*k + (1-moving)*.034*k;
      const rise = (.178 + .22*running)*lift*lift + ((s > 0 ? .074 : .035)+.081*running)*s*s;
      const dy = hip - .113 - moving*rise;
      const len = min(.78999,sqrt(dy*dy+z*z));
      const knee = Math.acos((len*len-.39*.39-.4*.4)/(2*.39*.4));
      const thighAngle = Math.atan2(-z,dy) + Math.atan2(.4*sin(knee),.39+.4*cos(knee));
      thigh.position.y = hip;
      thigh.rotation.set(thighAngle,0,k*.026);
      shin.rotation.x = -knee;
      foot.rotation.set(knee-thighAngle-.38*s*abs(s)*moving-.36*running*lift,-k*.089,0);
    });
    cloak(t,moving,stride);
  }
  update(0,0);
  return {root,update};
}
