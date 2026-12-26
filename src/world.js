import {east} from './east.js'
import {london} from './london.js'
import * as T from 'three'
import {atmosphere} from './atmosphere.js'
import {builders,V} from './builders.js'
import {garden} from './garden.js'
import {terrace} from './terrace.js'
import {panorama} from './horizon.js'
import {instrument} from './instruments.js'
import {traveler} from './traveler.js'

export function world(index,solved){
 const scene=new T.Scene(),anim=[],blocks=[]
 let seed=10497+index
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const light=atmosphere(scene,index,rnd,anim)
 const b=builders(scene,index,rnd,anim,blocks)
 panorama(b);terrace(b,solved);garden(b);east(b);london(b);b.finish()
 const exhibit=instrument(index)
 scene.add(exhibit.root);exhibit.root.position.set(0,.86,0)
 const hero=traveler(),actor=hero.root
 scene.add(actor)
 actor.position.z=13.6
 const footprint=new T.Mesh(new T.PlaneGeometry(1.72,1.32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:b.halo,transparent:true,opacity:.87,depthWrite:false,color:0x221126}))
 scene.add(footprint)
 function update(t,dt,speed){
  hero.update(t,speed,dt);exhibit.update(t,solved())
  for(const fn of anim)fn(t,dt)
  footprint.position.copy(actor.position);footprint.position.y+=.035
 }
 function dispose(){
  const done=new Set()
  function free(x){if(x&&x.dispose&&!done.has(x)){x.dispose();done.add(x)}}
  scene.traverse(o=>{
   if(o.isInstancedMesh||o.isLight)free(o)
   free(o.skeleton);free(o.geometry)
   for(const m of [o.material].flat())if(m){
    for(const tex of Object.values(m))if(tex?.isTexture)free(tex)
    if(m.uniforms)for(const u of Object.values(m.uniforms))if(u.value?.isTexture)free(u.value)
    free(m)
   }
  })
  scene.clear()
 }
 return {scene,actor,light,blocks,update,dispose}
}
