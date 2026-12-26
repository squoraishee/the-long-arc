import * as T from 'three'
const palettes = [
 // zenith, horizon, bottom clouds, lit clouds, water, haze, skylight, sunlight, strength, direction (sky)
 ['0b71b7','fff1bf','f2c5a1','fffce3','138a9d','ffe8c4','fff6ed','ffe1ad',2.1,[-.139,.234,-1]],
 ['323677','ffb177','b8727f','ffdaa2','388595','f8ba94','d8cbfb','ffb666',2.26,[.5,.19,-1]],
 ['08183b','767ebd','4f5495','c4c7fc','274586','7d80b8','b4ceff','b3cfff',1.32,[-.47,.29,-1]],
 ['4790b6','fff6d3','bbc4d2','fff5d9','487c8a','e0e7d7','ffefed','ffdc96',1.92,[.31,.33,-1]],
 ['4b496e','ffb575','a0696b','ffe2ad','5b6272','ffd0ad','e2dcfe','ffc58a',1.95,[-.4,.21,-1]],
 ['202667','df96b4','956dae','f9b6c9','34518c','dfb9ec','d5d7ff','ffdbaf',1.63,[.58,.3,-1]]
]
export function texture(draw,w=256,h=w){
 const c=document.createElement('canvas'); c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
export function glowMap(){
 return texture(g=>{const a=g.createRadialGradient(128,128,0,128,128,128)
 for(const [p,v] of [[0,1],[.1,.77],[.31,.36],[.6,.12],[1,0]])a.addColorStop(p,'rgba(255,255,255,'+v+')')
 g.fillStyle=a;g.fillRect(0,0,256,256)})
}
export function noiseTex(rnd){
 const buf=new Uint8Array(256**2)
 for(let i=0;i<buf.length;i++)buf[i]=rnd()*256
 const tex=new T.DataTexture(buf,256,256,T.RedFormat); tex.magFilter=tex.minFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;return tex
}
export function atmosphere(s,i,rnd,anim){
 const [a,b,c,d,w,f,h,l,p,sun]=palettes[i],dark=i===2||i===5
 const color=x=>new T.Color('#'+x)
 const rgb=x=>color(x).convertLinearToSRGB()
 s.background=color(b);s.fog=new T.FogExp2(color(f),.0145)
 const hemi=new T.HemisphereLight(color(h),dark?0xa592ca:0xb59dc0,dark?1.27:1.53)
 s.add(hemi)
 const key=new T.DirectionalLight(color(l),p)
 key.position.set(Math.sign(sun[0])*19,dark?18:25,-11)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-21,right:21,bottom:-21,top:21,near:.1,far:77})
 key.shadow.normalBias=.024;key.shadow.bias=-.00014;key.shadow.radius=2
 s.add(key)
 const fill=new T.DirectionalLight(0xb4e4ff,.37);fill.position.set(2,5,12);s.add(fill)
 const uniforms={time:{value:0},n:{value:noiseTex(rnd)},zen:{value:rgb(a)},hor:{value:rgb(b)},bot:{value:rgb(c)},topC:{value:rgb(d)},sea:{value:rgb(w)},sun:{value:new T.Vector3(...sun).normalize()},night:{value:dark?1:0}}
 anim.push(t=>uniforms.time.value=t)
 const vs=`varying vec3 pos;
 void main(){vec4 world=modelMatrix*vec4(position,1.);pos=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`
 const fs=`varying vec3 pos; uniform float time, night;uniform vec3 zen,hor,bot,topC,sun,sea; uniform sampler2D n;
 float noise(vec2 p){ return texture2D(n,p/256.).r; }
 float fb(vec2 p){return noise(p)*.52+noise(2.15*p)*.26+noise(p*4.26)*.13+noise(p*8.55)*.06+noise(p*17.)*.03;}
 void main(){
 vec3 v=normalize(pos-cameraPosition);
 float h=max(v.y,0.),dist=length(v-sun);
 `
 const sky=new T.Mesh(new T.SphereGeometry(180,36,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader:vs,fragmentShader:fs+`
 vec3 col=mix(hor,zen,pow(smoothstep(-.05,.47,h),.47));
 vec2 q=v.xz/(h+.09)*2.25+vec2(.013*time,64.);
 float cover=fb(q);float body=smoothstep(.487,.58,cover)*smoothstep(.01,.17,h);
 vec3 cloud=mix(topC,bot,smoothstep(.52,.78,cover));
 col=mix(col,cloud,body*.94);
 float star=noise(floor(v.xy*390. + v.z*72.));
 col+=night*step(.993,star)*smoothstep(.1,.35,h)*(.45+.3*sin(time*2.+star*987.));
 col+=topC*(.32*exp(-dist*3.)+.47*exp(-dist*13.)+.24*exp(-dist*38.));
 col=mix(col,vec3(1.,.996,.90),1.-smoothstep(.049,.051,dist));
 col+=.016*(noise(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.);}`}))
 s.add(sky)
 const water=new T.Mesh(new T.PlaneGeometry(260,260),new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs+`
 vec2 q=pos.xz*vec2(.48,2.0);
 float b=noise(q+time*.32)*.55+noise(q*1.6-time*.46)*.45;
 float sparkle=pow(max(dot(normalize(v.xz),normalize(sun.xz)),0.),24.);
 float refl=smoothstep(.05,.85,exp(-abs(v.y)*3.));
 vec3 col=mix(sea*.81,sea*1.3,b);
 col=mix(col,hor*.95,refl*.67);
 col+=vec3(.43,.69,.72)*smoothstep(.77,.81,b)*.46;
 col+=topC*smoothstep(.64-.22*sparkle,.78-.22*sparkle,b)*sparkle*1.2;
 gl_FragColor=vec4(col,1.);}`}))
 water.rotation.x=-Math.PI/2;water.position.y=-5.5;s.add(water)
 const shafts=texture((g,w,h)=>{
  for(let j=0;j<18;j++){
   const x=rnd()*w,d=18+rnd()*68
   const a=g.createLinearGradient(x-d,0,x+d,0)
   a.addColorStop(0,'transparent');a.addColorStop(.5,'rgba(255,255,255,.3)');a.addColorStop(1,'transparent')
   g.fillStyle=a;g.fillRect(x-d,0,2*d,h)
  }
  g.globalCompositeOperation='destination-in'
  const grad=g.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'transparent');grad.addColorStop(.27,'white');grad.addColorStop(1,'transparent')
  g.fillStyle=grad;g.fillRect(0,0,w,h)
 },512,256)
 const side=Math.sign(sun[0])
 const volume=new T.Mesh(new T.PlaneGeometry(7,19),new T.MeshBasicMaterial({map:shafts,color:dark?0xadccff:0xffdc81,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 volume.rotation.z=-side*.46;volume.position.set(4.69*side,5.63,7.47)
 s.add(volume)
 anim.push(t=>volume.material.opacity=(dark?.085:.18)*(.9+.1*Math.sin(t*.67)))
 return key
}
