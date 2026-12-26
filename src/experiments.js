import {notes} from './notes.js'
export const titles=['The measure of Earth','Light in a dark room','Jupiter’s companions','A world in cork','A current from change','The shape of DNA']
export const objects=['celestial sphere','pinhole chamber','telescope','microscope','induction ring','double helix']
const gold='#ffda88',aqua='#79dfd2',vellum='#ffedc4'
const text=(x,y,t,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${t}</text>`
const line=(x,y,a,b,c=gold,w=1.5)=>`<path d="M${x} ${y} L${a} ${b}" stroke="${c}" stroke-width="${w}"/>`
const dot=(x,y,r,c=gold)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
function repeat(n,f){return Array.from({length:n},(_,j)=>f(j)).join('')}
const ring=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}"/>`
const prompts=[
 'At noon in Syene the Sun was nearly overhead. In Alexandria a shadow gave an angle of <em>7.2°</em>. Fit copies of that angle around the whole Earth to reach 360°.',
 'Three lamps shine through one tiny opening. Which lamp must you cover to make the <em>top spot</em> on the opposite wall go dark?',
 'Galileo mistook the little lights near Jupiter for stars. Step through these illustrative views and count the most points you can see at once, excluding Jupiter.',
 'Hooke cut a sliver of cork so thin that light could pass through it. Turn the focus dial until the <em>walls of the tiny chambers</em> come into view.',
 'Two separate coils share an iron ring. Connect the battery, watch the needle settle, then disconnect it. Can you send a pulse <em>both ways</em>?',
 'An X-ray diffraction pattern records where scattered waves reinforce each other. Trace the diagonal spots in this sketch inspired by Photograph 51. Which shape does the X suggest?'
]
export function experiment(i,container,onSolved){
 const n=notes[i]
 container.innerHTML=`<div class="kicker">${n.place} &nbsp;·&nbsp; ${n.date}</div><h1>${titles[i]}</h1>
 <p>${prompts[i]}</p><svg viewBox="0 0 440 194" class="diagram" role="img" aria-label="${titles[i]} interactive diagram"></svg>
 <div class="options"></div><p id="result" role="status"></p>`
 const svg=container.querySelector('svg'),options=container.querySelector('.options'),res=container.querySelector('#result')
 let done=false
 const message=t=>res.textContent=t
 function btn(name,fn,cls='choice'){
  const el=document.createElement('button');el.className=cls;el.innerText=name;el.onclick=fn;options.appendChild(el);return el
 }
 function solve(msg){
  if(done)return
  done=true;onSolved();message(msg)
  options.querySelectorAll('input,button').forEach(b=>b.disabled=true)
  const next=document.createElement('button')
  next.className='action';next.textContent='Record discovery  →';next.onclick=()=>onSolved(true)
  container.appendChild(next);next.scrollIntoView({block:'nearest'})
 }
 function slider(max,v,fn,name){
  const el=document.createElement('input');el.type='range';el.min=1;el.max=max;el.value=v;el.setAttribute('aria-label',name)
  el.oninput=()=>fn(+el.value);options.appendChild(el);fn(v)
 }
 switch(i){
 case 0:{
  slider(65,12,count=>{
   const a=count*Math.PI/25,deg=+(count*7.2).toFixed(1)
   svg.innerHTML=dot(118,97,70,'#164759')+ring(118,97,70,aqua)+
    repeat(50,j=>{const x=Math.sin(j*Math.PI/25),y=-Math.cos(j*Math.PI/25);return line(118+x*57,97+y*57,118+x*69,97+y*69,'#5a9192',.85)})+
    `<circle cx="118" cy="97" r="64" fill="none" stroke="${gold}" stroke-width="10" stroke-dasharray="${Math.min(count,50)*Math.PI*128/50} 500" transform="rotate(-90 118 97)"/>`+
    line(118,97,118+Math.sin(a)*82,97-Math.cos(a)*82)+dot(118,97,4)+
    text(309,65,count+' × 7.2°')+text(309,112,deg+'°','style="font:38px Georgia;fill:#ffdb8f"')+text(309,144,'Goal 360°')
   message(count<50?'Keep adding arcs.':count>50?'Past a full turn. Try fewer arcs.':'')
   if(count===50)solve('50 spans × 5,000 stadia ≈ 250,000 stadia around Earth.')
  },'Number of arcs')
  break}
 case 1:{
  const draw=hidden=>{
   svg.innerHTML=line(220,0,220,92,vellum,5)+line(220,102,220,194,vellum,5)+line(380,12,380,182,vellum,3)+repeat(3,j=>{
    const y=39+58*j,c=[gold,aqua,'#ff8a6f'][j]
    return line(36,y+14,76,y+14,vellum,3)+dot(60,y,9,hidden===j?'#555':c)+(hidden===j?'':line(60,y,380,194-y,c)+dot(380,194-y,9,c))
   })
  }
  draw(-1)
  ;['Upper','Middle','Lower'].forEach((label,k)=>btn(label,()=>{
   draw(k);if(k===2)solve('The rays cross at the hole. The lower lamp made the upper spot.')
   else message('Look at which spot went dark. Follow the ray through the opening.')
  }));break}
 case 2:{
  let night=0
  const draw=()=>{
   const x=[[-117,86,159],[-146,-82,117],[-185,-131,61,155],[-146,-80,-47,166]][night]
   svg.innerHTML=dot(220,96,33,'#e4ae76')+repeat(4,j=>{const y=j*11-16.5,w=Math.sqrt(33**2-y*y);return line(220-w,96+y,220+w,96+y,j%2?'#b67253':vellum,6)})+
    x.map(dx=>dot(220+dx,96,4.1,'white')).join('')+text(220,30,'View '+(night+1)+' of 4')+text(220,166,'Jupiter')
  }
  draw();btn('Next view',()=>{night++;draw();if(night===3){
   options.replaceChildren()
   for(let n=2;n<=5;n++)btn(n+' moons',()=>n===4?solve('Four. The changing positions showed these lights travel with Jupiter.'):message('Count the small points on both sides in view 4.'))
   message('How many companions did you see?')
  }})
  break}
 case 3:{
  let cells=''
  for(let a=-1;a<12;a++)for(let k=-1;k<11;k++){
   const x=55+a*34,y=k*38+19*(a&1)
   cells+=`<polygon fill="hsl(28 48% ${25+10*Math.sin(32*a+k)}%)" stroke="#efbd7a" stroke-width="3" points="${repeat(6,j=>{const t=Math.PI*j/3;return [x+Math.cos(t)*22+Math.sin(x+j)*2,y+Math.sin(t)*22+Math.cos(y+j)*2].join(',')+' '})}"/>`
  }
  slider(100,15,v=>{
   const d=Math.max(0,Math.abs(v-72)-3)
   svg.innerHTML=`<defs><clipPath id="mask"><circle cx="220" cy="96" r="83"/></clipPath><filter id="blur"><feGaussianBlur stdDeviation="${Math.min(d*.18,8)}"/></filter></defs><g clip-path="url(#mask)"><g filter="url(#blur)">${cells}</g></g>`+ring(220,96,84,gold)+text(60,102,'Focus')+text(375,102,v+' / 100')
   if(d===0)solve('There they are. Hooke saw the walls of dead cork cells.')
   else message(v<72?'Turn the dial higher.':'Ease it back a little.')
  },'Focus dial');break}
 case 4:{
  let closed=false
  const draw=dir=>{
   svg.innerHTML=
    `<path d="M172 97H45V45H86M132 45H172V97M270 91H365" fill="none" stroke="${aqua}" stroke-width="3"/>`+
    line(45,79,45,105,'#0c1b27',6)+line(29,86,61,86)+line(36,96,54,96)+
    line(84,45,132,closed?45:19,gold,4)+dot(84,45,4)+dot(132,45,4)+
    dot(220,96,59,'#738993')+dot(220,96,40,'#0c1b27')+
    repeat(13,j=>{const a=(j-6)*.11;return [-1,1].map(k=>line(220+34*k*Math.cos(a),96+34*Math.sin(a),220+k*64*Math.cos(a),96+64*Math.sin(a),k<0?'#fb8e4f':aqua,3)).join('')})+
    dot(363,96,43,'#213341')+ring(363,96,43,vellum)+
    text(335,99,'−')+text(391,99,'+')+text(363,74,'0')+
    `<g id="needle" style="transform-origin:363px 117px;transform:rotate(${dir*48}deg);transition:transform 650ms cubic-bezier(.2,.9,.2,1.25)">${line(363,117,363,80,gold,3)+dot(363,117,4)}</g>`+
    text(83,169,'Battery')+text(220,169,'Iron ring')+text(362,169,'Meter')
   const needle=svg.querySelector('#needle')
   setTimeout(()=>{needle.style.transform='rotate(0deg)'},340)
  }
  draw(0)
  const sw=btn('Connect battery',()=>{
   closed=!closed;draw(closed?1:-1)
   if(closed){sw.disabled=true;sw.textContent='Disconnect battery';message('One pulse. With a steady current the needle returns to zero.');setTimeout(()=>sw.disabled=false,950)}
   else solve('The needle kicked the other way as the magnetic field collapsed.')
  });break}
 case 5:{
  svg.innerHTML=dot(220,97,88,'#203541')+
   repeat(9,k=>{let d=k-4;return repeat(2,j=>dot(220+13*d,97+(j?1:-1)*d*15,7-Math.abs(d)*.7,'#fff0ce9c'))})+
   repeat(15,j=>dot(220+8*(j-7),97,2,'#fff0ce77'))+dot(220,97,10,'#0c1b27')+dot(220,18,4)+dot(220,176,4)
  btn('Trace the spots',()=>{
   svg.innerHTML+=line(162,30,278,164)+line(278,30,162,164);options.replaceChildren()
   ;['Sheet','Helix','Sphere'].forEach((c,j)=>btn(c,()=>j===1?solve('A helix. The pattern alone could not establish the number of strands.'):message('Look for a shape with a repeating twist.')))
  });break}
 }
}
