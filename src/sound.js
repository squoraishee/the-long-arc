// One streaming score for the walk, with a separate bus for generated effects.
export function ambience(settings, warn){
 let ctx,noise,wind,score,bus,track,room,hide=false,reading=false,lastStep=0
 function gain(node,value,seconds){
  node.gain.setTargetAtTime(value,ctx.currentTime,seconds)
 }
 function mix(){
  if(!ctx)return
  gain(bus,settings.muted||hide?0:1,.028)
  gain(room,reading?.025:.061,.14)
  gain(score,settings.musicVolume/100*(reading?.44:1),.24)
 }
 function init(){
  ctx=new AudioContext()
  bus=ctx.createGain()
  bus.gain.value=0
  bus.connect(ctx.destination)
  score=ctx.createGain();score.gain.value=0;score.connect(bus)
  track=new Audio()
  track.loop=true
  track.preload='none'
  track.src='__ARC_SCORE__'
  ctx.createMediaElementSource(track).connect(score)
  noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
  const a=noise.getChannelData(0)
  for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
  wind=ctx.createBiquadFilter();wind.type='lowpass';wind.frequency.value=370
  room=ctx.createGain();room.gain.value=0
  const src=ctx.createBufferSource();src.buffer=noise;src.loop=true
  src.connect(wind).connect(room).connect(bus);src.start()
 }
 let pending=false,failed=false,stop
 function start(){
  if(settings.muted||hide)return
  clearTimeout(stop)
  if(!ctx)init()
  if(ctx.state!=='running')ctx.resume()
  mix()
  if(!settings.musicVolume||failed||pending||!track.paused)return
  pending=true
  track.play().catch(e=>{
   if(e.name==='NotAllowedError'||e.name==='AbortError')return
   failed=true;warn('Music unavailable. Sound effects are still active.')
  }).finally(()=>pending=false)
 }
 function pause(hidden){
  hide=hidden
  if(!ctx)return
  clearTimeout(stop);mix()
  if(!hide&&!settings.muted){start();return}
  function sleep(){track.pause();ctx.suspend()}
  if(hide)sleep()
  else stop=setTimeout(sleep,155)
 }
 function tap(){
  const source=ctx.createBufferSource();source.buffer=noise
  const t=ctx.currentTime,filter=ctx.createBiquadFilter(),g=ctx.createGain()
  filter.frequency.value=440+Math.random()*110
  g.gain.setValueAtTime(.28,t);g.gain.exponentialRampToValueAtTime(.002,t+.16)
  source.connect(filter).connect(g).connect(bus);source.start(t,Math.random());source.stop(t+.17)
 }
 function ping(){
  if(!ctx||settings.muted)return
  const t=ctx.currentTime
  for(const h of [740,1497,2412]){
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.frequency.value=h;g.gain.setValueAtTime(.023,t);g.gain.exponentialRampToValueAtTime(.0001,t+900/h)
   o.connect(g).connect(bus);o.start();o.stop(t+1.3)
  }
 }
 return {start,ping,pause,
  mute(){settings.muted=!settings.muted;if(ctx)pause(hide);else start()},
  reading(value){reading=value;mix()},
  volume(v){settings.musicVolume=v;mix();if(v)start()},
  update(t,speed){
   if(!ctx||settings.muted||hide)return
   wind.frequency.value=375+124*Math.sin(t*.7)+74*Math.sin(.4*t)
   if(speed>.1&&t-lastStep>(speed>5?.229:.302)){lastStep=t;tap()}
  }}
}
