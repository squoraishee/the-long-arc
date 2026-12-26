import * as T from 'three'
import {world} from './world.js'
import {experiment,objects,titles} from './experiments.js'
import {navigation,clamp,angle,turn,dist,locations} from './navigation.js'
import {notes} from './notes.js'
import {ambience} from './sound.js'

const $=id=>document.getElementById(id),view=$('view'),sheet=$('sheet'),inner=$('inner'),fade=$('fade')
const {sin,cos,PI,hypot,min,max}=Math
const roman=['I','II','III','IV','V','VI']
const key='long-arc-1'
const state={area:0,done:[],found:[],quality:'Auto',finished:false,musicVolume:72,muted:false}
try{const save=JSON.parse(localStorage.getItem(key));if(save&&notes[save.area])Object.assign(state,save)}catch{}
const audio=ambience(state,message)
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
let area=state.area,level,nav,player,transition=false,time=0,last=0,heading=0,pitch=.242,zoom=7.02,drag=null,path=[],arrival=-1,proximity=-1,toastTimer,stuck=0
const solved=()=>!!state.done[area],goal=()=>solved()?2:0
const keys=new Set(),stick={x:0,y:0},camera=new T.PerspectiveCamera(52,1,.075,235)
let gl
try{
 gl=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'})
}catch(error){
 fade.innerHTML='<span>3D graphics are unavailable</span><small>Enable WebGL 2 and hardware acceleration in your browser.</small>';throw error
}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false
const low=()=>state.quality==='Eco'
let autoScale=1,frame=0,elapsed=0,frames=0
function resize(){
 const w=innerWidth,h=innerHeight,pixels=low()?950000:state.quality==='Auto'?2100000:3600000
 const ratio=min(devicePixelRatio,Math.sqrt(pixels/w/h))*(state.quality==='Auto'?autoScale:1)
 gl.setPixelRatio(ratio);gl.setSize(w,h,false)
 camera.aspect=w/h;camera.fov=clamp(52+(1.06-w/h)*30,52,73);camera.updateProjectionMatrix()
}
window.addEventListener('resize',resize);resize()
function message(t){
 $('toast').textContent=t;$('toast').style.opacity=1;clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('toast').style.opacity=0,2800)
}
function cancelWalk(){path=[];arrival=-1;stuck=0}
function clearInput(){keys.clear();drag=null;stick.x=stick.y=0;$('joystick').firstElementChild.style.transform='';cancelWalk()}
function home(){
 clearInput();player.position.set(0,0,13.6);player.rotation.y=0
 heading=0;pitch=.242;zoom=7.02;nav=navigation(level)
}
function build(i){
 level?.dispose();area=state.area=i;save()
 level=world(i,solved);player=level.actor
 if(low())level.light.shadow.mapSize.set(1024,1024)
 home()
 $('place').textContent=notes[area].place
 $('date').textContent='Era '+roman[area]+'   ·   '+notes[area].date
 $('title').textContent=titles[area]
 $('mark').setAttribute('aria-label',solved()?'Walk to portal':'Walk to '+objects[i])
 frame=elapsed=frames=0;gl.shadowMap.needsUpdate=true;resize()
 draw(.016);last=performance.now()
}
function visit(i){
 if(transition)return
 transition=true;closeSheet();clearInput();fade.classList.remove('off')
 setTimeout(()=>{
  build(i);transition=false
  requestAnimationFrame(()=>fade.classList.add('off'))
 },430)
}
function closeSheet(){sheet.close();last=performance.now()}
function panel(label,title,content){
 clearInput()
 inner.innerHTML='<div class="kicker">'+label+'</div><h1>'+title+'</h1>'+content
 audio.reading(true)
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
function button(label,fn,cls='action'){
 const b=document.createElement('button');b.className=cls;b.innerHTML=label;b.onclick=fn;inner.append(b);return b
}
function source(n,aside=false){
 return '<a href="'+(aside&&n.asideUrl||n.url)+'" target="_blank" rel="noopener noreferrer">'+(aside&&n.asideSource||n.source)+' ↗</a>'
}
function record(i,fromJournal=false){
 const n=notes[i]
 panel('Era '+roman[i]+'  ·  '+n.place+'  ·  '+n.date,titles[i],
  '<em>'+n.person+'</em><p>'+n.observation+'</p>'+source(n)+(state.found[i]?'<h2>Field note</h2><p>'+n.aside+'</p>'+source(n,true):''))
 if(fromJournal){
  button('Visit '+n.place+' · '+n.date,()=>visit(i))
  button('← Journal',journal,'choice')
 }else{
  button('Walk to the portal  →',()=>{closeSheet();walkTo(2)})
  if(!state.found[i])button('Find field note',()=>{closeSheet();walkTo(1)},'choice')
  button('Keep exploring',closeSheet,'choice')
 }
 button('Try experiment again',startExperiment,'choice').hidden=fromJournal
}
function startExperiment(){
 panel('','','')
 experiment(area,inner,show=>{
  if(show)return record(area)
  state.done[area]=true;save();audio.ping()
  $('mark').setAttribute('aria-label','Walk to portal')
 })
}
function note(){
 const n=notes[area]
 state.found[area]=true;save();audio.ping()
 panel('Field note  ·  '+n.date,n.person,'<p>'+n.aside+'</p>'+source(n,true))
 button('Return to the terrace',closeSheet)
}
function journal(){
 panel('The Long Arc','Field journal','<p class="subtle">'+state.done.filter(Boolean).length+' of 6 discoveries &nbsp; · &nbsp; '+state.found.filter(Boolean).length+' of 6 field notes</p>')
 notes.forEach((n,i)=>{
  const done=state.done[i],available=!i||state.done[i-1]
  button('<i>'+roman[i]+'</i><span><b>'+titles[i]+'</b>'+n.place+' · '+n.date+(state.found[i]?' &nbsp;✧':'')+'</span><small>'+(done?'Read ›':area===i?'Here':available?'Visit':'Locked')+'</small>',()=>{
   if(done)record(i,true);else if(area===i)closeSheet();else visit(i)
  },'row').disabled=!available
 })
 button('Resume walk',closeSheet)
}
function finish(){
 state.finished=true;save();audio.ping()
 panel('Six discoveries  ·  Journey complete','The Long Arc','<p>From the shadow of a post to the pattern left by X-rays, you used visible clues to work out what lay beyond your reach.</p><p>Your journal holds all six discoveries and '+state.found.filter(Boolean).length+' of six optional field notes. Revisit any era to explore its terrace.</p>')
 button('Open field journal',journal)
 button('Back to Alexandria',()=>visit(0),'choice')
}
function menu(){
 panel('A walk through the history of science','The Long Arc',`
 <p>Follow the gold diamond to an experiment. Each discovery opens a portal to the next era. Look for a book on the west terrace for an extra field note.</p>
 <div class="row"><span>Walk or run</span>WASD · Shift</div>
 <div class="row"><span>Look around</span>Drag · Arrow keys</div>
 <div class="row"><span>Zoom</span>Scroll · + / −</div>
 <div class="row"><span>Interact · Journal</span>E · J</div>
 <p class="subtle">Click the ground to walk. Select the objective to follow the whole route automatically. On touchscreens, use the left stick and drag anywhere else to look.</p>
 <label class="row mix" for="musicVolume"><span>Music</span><input type="range" min="0" max="100" id="musicVolume" value="${state.musicVolume}"><output id="musicLabel">${state.musicVolume}%</output></label>
 <div class="row"><span>Graphics</span><button class="choice" id="quality">${state.quality} ⟳</button></div>`)
 $('musicVolume').oninput=e=>{
  const v=e.target.valueAsNumber
  if(state.muted&&v){audio.mute();speaker()}
  audio.volume(v);$('musicLabel').textContent=v+'%';save()
 }
 $('quality').onclick=()=>{
  const modes=['Auto','Eco','High'];state.quality=modes[(modes.indexOf(state.quality)+1)%3]
  $('quality').textContent=state.quality+' ⟳';save();autoScale=1;resize()
  const sh=level.light.shadow
  sh.mapSize.setScalar(low()?1024:2048);sh.map?.dispose();sh.map=null;gl.shadowMap.needsUpdate=true
 }
 button('Return to entrance',()=>{home();closeSheet()},'choice')
 button(document.fullscreenElement?'Exit fullscreen':'Fullscreen',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();closeSheet()}catch{closeSheet();message('Fullscreen unavailable in this browser.')}
 },'choice')
 const games=document.createElement('a')
 games.href=location.pathname==='/games/the-long-arc/'?'../':'https://www.shafikquoraishee.com/games/'
 games.textContent='Games by Shafik Quoraishee'
 games.style.cssText='display:block;margin-top:18px'
 button('About',()=>{
  panel('The museum','About this walk','<p>The Long Arc is an imagined museum. Its terraces, enlarged instruments and diagrams are artistic interpretations. The dates locate the discoveries in time. The sculptures, diagrams and distances are illustrative.</p><p>Each journal entry links to a historical source. Your progress stays in this browser when local storage is available.</p><p class="subtle">Built with Three.js. The original score, The Cartographer’s Light, was generated with Sound. Scenery, characters and ambient effects are generated on your device.</p>')
  button('Back to menu',menu)
  button('Reset journal',()=>{
   panel('Reset progress','Begin again?','<p>This will clear all discoveries and field notes for this browser.</p>')
   button('Keep my progress',menu);button('Clear and restart',()=>{state.done=[];state.found=[];state.finished=false;visit(0)},'choice')
  },'choice')
 },'choice')
 button('Resume walk',closeSheet)
 inner.append(games)
}
$('journal').onclick=journal;$('menuBtn').onclick=menu;$('dismiss').onclick=closeSheet
function speaker(){
 const btn=$('sound')
 btn.querySelector('use').setAttribute('href',state.muted?'#mute':'#audio')
 btn.title=state.muted?'Enable sound':'Mute sound';btn.setAttribute('aria-label',btn.title)
}
speaker()
$('sound').onclick=()=>{audio.mute();speaker();save()}
function unlock(e){
 if(!e.target.closest?.('#sound')&&!e.metaKey&&!e.ctrlKey&&!e.altKey)audio.start()
}
document.addEventListener('pointerdown',unlock,true)
document.addEventListener('pointerup',unlock,true)
document.addEventListener('keydown',e=>{if(!e.repeat)unlock(e)},true)
sheet.addEventListener('close',()=>audio.reading(sheet.open))
sheet.addEventListener('click',e=>{if(e.target===sheet){
 const r=sheet.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()
}})
function use(k){
 if(transition||sheet.open)return
 clearInput()
 if(k===0){if(solved())record(area);else startExperiment()}
 else if(k===1)note()
 else if(k===2){
  if(!solved())message('Complete the experiment to open the portal.')
  else if(area===5)finish()
  else visit(area+1)
 }
}
function walkTo(k){
 if(sheet.open||transition)return
 const target=locations[k]
 if(dist(player.position,target)<target.r)return use(k)
 path=nav.plan(target);arrival=k;stuck=0
}
$('quest').onclick=$('mark').onclick=()=>walkTo(goal())
$('extra').onclick=()=>walkTo(1)
$('use').onclick=()=>use(proximity)
window.addEventListener('keydown',e=>{
 if(sheet.open||transition||e.altKey||e.metaKey||e.ctrlKey)return
 const k=e.code
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(k==='KeyJ')journal()
 else if(k==='Escape'){e.preventDefault();menu()}
 else if(k==='KeyR')home()
 else if(k==='KeyE'||k==='Space')proximity>=0?use(proximity):walkTo(goal())
 else{
  keys.add(k)
  if(/^Key[WASD]/.test(k))cancelWalk()
 }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',clearInput)
document.addEventListener('visibilitychange',()=>{audio.pause(document.hidden);last=performance.now()})
view.onpointerdown=e=>{
 if(drag||transition||sheet.open)return
 view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:heading,startPitch:pitch,moved:false}
}
view.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const x=e.clientX-drag.x,y=e.clientY-drag.y
 if(hypot(x,y)>4)drag.moved=true
 if(drag.moved){
  heading=drag.start-x*.005
  pitch=clamp(drag.startPitch-y*.0045,-.14,1.12)
 }
}
view.onpointercancel=()=>{drag=null}
view.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 const moved=drag.moved;drag=null;if(moved)return
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
 const aim=new T.Vector3()
 let nearest=Infinity,hit=-1
 locations.forEach((q,k)=>{
  const d=ray.ray.intersectBox(new T.Box3(new T.Vector3(q.x-[2.52,1.3,2][k],0,q.z-1),new T.Vector3(q.x+[2.52,1.3,2][k],q.y,q.z+1)),aim)
  if(d&&d.distanceTo(camera.position)<nearest){nearest=d.distanceTo(camera.position);hit=k}
 })
 if(hit!==-1)return walkTo(hit)
 if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0)),aim)){
  cancelWalk();path=nav.plan(aim)
 }
}
view.onwheel=e=>{e.preventDefault();zoom=clamp(zoom+e.deltaY*.007,2.25,9.4) }
const joystick=$('joystick')
function stickMove(e){
 if(!joystick.hasPointerCapture(e.pointerId))return
 const b=joystick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=max(b.width*.32,hypot(x,y))
 stick.x=x/d;stick.y=-y/d
 joystick.firstElementChild.style.transform='translate('+x/d*29+'px,'+y/d*29+'px)'
}
joystick.onpointerdown=e=>{joystick.setPointerCapture(e.pointerId);cancelWalk();stickMove(e)}
joystick.onpointermove=stickMove
joystick.onlostpointercapture=()=>{stick.x=stick.y=0;joystick.firstElementChild.style.transform=''}
const compass=$('ticks')
for(let j=-54;j<=54;j++){
 const t=document.createElement('span')
 t.style.left=(54+j)*16+'px';t.style.height=j%3?'4px':'8px'
 if(!(j%9))t.innerHTML='<b>'+['N','NE','E','SE','S','SW','W','NW'][(j/9+8)%8]+'</b>'
 compass.append(t)
}
compass.style.width=108*16+'px'
const markerPoint=new T.Vector3()
function marker(el,target,show){
 const {x,y,z}=target
 markerPoint.set(x,y,z).project(camera)
 const u=(markerPoint.x+1)*.5,v=(1-markerPoint.y)*.5
 el.hidden=!show||markerPoint.z>1||u<.04||u>.96||v<.115||v>.8
 if(!el.hidden){el.style.left=u*100+'%';el.style.top=v*100+'%'}
}
function hud(){
 const p=player.position,dest=locations[goal()]
 compass.style.transform='translateX('+(-54*16-angle(heading)*576/PI)+'px)'
 proximity=locations.findIndex(q=>dist(q,p)<q.r)
 if(dist(p,locations[1])<locations[1].r)proximity=1
 marker($('mark'),dest,proximity!==goal())
 marker($('extra'),p.x>-6?{x:-7,y:2.36,z:-.82}:locations[1],proximity!==1&&(p.x<-5||dist(p,locations[0])<8)&&!state.found[area])
 $('use').hidden=proximity<0
 const label=[solved()?'Review discovery':'Begin experiment','Read field note',solved()?area===5?'Finish journey':'Enter portal':'Inspect gate'][proximity]
 if(proximity>=0&&$('use').lastElementChild.textContent!==label)$('use').lastElementChild.textContent=label
 const task=proximity===goal()?label:(solved()?'Walk to the portal':'Approach the '+objects[area])+'  ·  '+Math.ceil(dist(dest,p))+' m'
 if($('task').textContent!==task)$('task').textContent=task
}
function draw(dt){
 time+=dt
 const p=player.position,pressed=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 heading+=pressed('ArrowRight','ArrowLeft')*dt*1.97
 pitch=clamp(pitch+pressed('ArrowDown','ArrowUp')*dt*.9,-.14,1.12)
 zoom=clamp(zoom+pressed('Minus','Equal')*dt*5,2.25,9.4)
 const x=pressed('KeyD','KeyA')+stick.x,f=pressed('KeyW','KeyS')+stick.y
 let speed=min(1,hypot(f,x))*(keys.has('ShiftLeft')||keys.has('ShiftRight')?6.4:3.8)
 let dir=heading+Math.atan2(x,f)
 if(path.length){
  dir=turn(p,path[0]);speed=min(4.35,dist(p,path[0])/dt)
  const look=arrival>=0?turn(p,locations[arrival]):dir
  if(!drag)heading+=angle(look-heading)*(1-Math.exp(-4*dt))
 }
 if(speed>.01){
  const px=p.x,pz=p.z
  player.rotation.y+=angle(-dir-player.rotation.y)*(1-Math.exp(-14*dt))
  const n=Math.ceil(speed*dt/.1)
  for(let k=0;k<n;k++)nav.move(sin(dir)*speed*dt/n,-cos(dir)*speed*dt/n)
  speed=hypot(p.x-px,p.z-pz)/dt
  if(path.length){
   stuck=speed<.1?stuck+dt:0
   if(stuck>.65)cancelWalk()
   while(path.length&&dist(p,path[0])<.11)path.shift()
  }
 }
 nav.follow(camera,heading,pitch,zoom,dt)
 level.update(time,dt,speed);hud();audio.update(time,speed)
 if(frame++%(low()?8:speed>.25?2:5)===0)gl.shadowMap.needsUpdate=true
 gl.render(level.scene,camera)
 if(arrival>=0&&(!path.length||dist(p,locations[arrival])<locations[arrival].r-.22)){
  const k=arrival;cancelWalk()
  if(dist(p,locations[k])<=locations[k].r)use(k)
 }
}
function loop(t){
 requestAnimationFrame(loop)
 if(transition||sheet.open||document.hidden)return
 const interval=(t-last)/1000
 if(interval<=.001||low()&&interval<.031)return
 last=t;draw(min(interval,.09))
 if(state.quality==='Auto'){
  elapsed+=interval;frames++
  if(elapsed>2){
   const fps=frames/elapsed,before=autoScale
   if(fps<33)autoScale=max(.66,autoScale-.12)
   if(fps>56)autoScale=min(1,autoScale+.08)
   if(autoScale!==before)resize()
   frames=elapsed=0
  }
 }
}
build(area)
requestAnimationFrame(()=>{fade.classList.add('off');requestAnimationFrame(loop)})
