import * as T from './three.module.min.js';
import {makeCar,paints} from './models.js';
import {sky,place,landscape,zone,bend} from './course.js';
import {newRace,step,ease,clamp,length} from './physics.js';

const $=id=>document.getElementById(id);
const canvas=$('track'), renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.12,620);
scene.background=sky();scene.fog=new T.FogExp2(0xf9a282,.0044);
scene.add(new T.HemisphereLight(0xfff8ff,0xffb29f,1.85));
const sun=new T.DirectionalLight(0xffdbab,2.45);sun.position.set(5,8,-6);scene.add(sun);
const updateCourse=landscape(scene);
let race=newRace(),phase='grid',countdown=0,view=0,paint=0,best=0,muted=true;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem(k,String(v))}catch{}};
best=Number(get('belmontBest'))||0;
paint=clamp(Number(get('belmontPaint'))|0,0,paints.length-1);
const player=makeCar(paints[paint],7,true);scene.add(player);
const opponents=race.rivals.map((a,i)=>{
 const model=makeCar(['#ffbc15','#09c0b9','#8357dc','#fdfbf2','#f35522','#0095f6','#f15296','#bfd942','#191833'][i],i+11);
 scene.add(model);return model;
});
const keys=new Set(),touches=new Map();
const stamp=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let res=1,elapsed=0,frames=0,dirty=true;
function resize(){
 const w=innerWidth||1,h=innerHeight||1;
 camera.aspect=w/h;
 scene.background.repeat.x=Math.min(1,camera.aspect/2);
 scene.background.offset.x=.68*(1-scene.background.repeat.x);camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.max(.5,Math.min(devicePixelRatio,1.6,Math.sqrt(1850000/(w*h)))*res));
 renderer.setSize(w,h,false);dirty=true;
}
resize();addEventListener('resize',resize);
function selectPaint(n){
 paint=n;save('belmontPaint',n);player.shell.material.color.set(paints[n]);
 for(const [i,b] of Array.from($('paint').children).entries())b.setAttribute('aria-pressed',String(i===n));
 dirty=true;
}
['Torch red','Sunburst','Glacier','Iris','Ivory'].forEach((name,i)=>{
 const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.style.setProperty('--paint',paints[i]);
 b.onclick=()=>selectPaint(i);$('paint').append(b);
});
selectPaint(paint);
let audio,engine,gain;
function sound(){
 if(muted||!window.AudioContext)return;
 if(!audio){
  audio=new AudioContext();engine=audio.createOscillator();gain=audio.createGain();
  const filter=audio.createBiquadFilter();filter.frequency.value=290;
  engine.type='sawtooth';engine.connect(filter).connect(gain).connect(audio.destination);
  gain.gain.value=0;engine.start();
 }
 audio.resume();
}
function beep(hz){
 if(!audio||muted)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=hz;
 g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.0001,t+.24);
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.25);
}
$('audio').onclick=()=>{
 muted=!muted;$('audio').setAttribute('aria-pressed',String(!muted));sound();beep(770);
 if(muted&&gain){gain.gain.cancelScheduledValues(audio.currentTime);gain.gain.value=0;}
};
function clearKeys(){
 keys.clear();touches.clear();document.querySelectorAll('nav button').forEach(b=>b.classList.remove('active'));
}
function setPhase(next){
 phase=next;document.body.dataset.phase=next;dirty=true;
 clearKeys();
 const playing=next==='running'||next==='countdown';
 $('hud').hidden=!playing;$('intro').hidden=next!=='grid';$('result').hidden=next==='grid';
 $('restart').hidden=next!=='paused';$('garage').hidden=next==='grid';
 $('go').textContent=next==='paused'?'Resume':next==='done'?'Race again':'Start race';
 $('best').textContent=best?'PERSONAL BEST   '+stamp(best):'Follow a car to charge boost. Pull out to pass.';
 if(!playing&&gain){gain.gain.cancelScheduledValues(audio.currentTime);gain.gain.value=0;}
 if(next==='paused'||next==='done'){
  $('flag').textContent=next==='done'?'CHECKERED FLAG':'PIT STOP';
  $('headline').textContent=next==='done'?'FINISH  •  P'+race.place:'PAUSED';
  $('summary').textContent=stamp(race.time)+'   /   '+(race.d/1000).toFixed(2)+' km   /   '+race.passes+' passes';
 }
}
function start(){
 sound();race=newRace();countdown=3;setPhase('countdown');beep(410);cameraX=0;last=performance.now();
}
function pause(){
 if(phase==='running'||phase==='countdown')setPhase('paused');
 else if(phase==='paused'){setPhase(countdown>0?'countdown':'running');last=performance.now();sound()}
}
$('go').onclick=()=>phase==='paused'?pause():start();
$('garage').onclick=()=>{race=newRace();setPhase('grid')};
$('restart').onclick=start;
$('pause').onclick=pause;
$('camera').onclick=()=>{view=(view+1)%3;dirty=true};
const map={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'brake',' ':'boost',Shift:'boost'};
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(!e.repeat){
  if(e.key==='Enter'&&['grid','done','paused'].includes(phase)){e.preventDefault();$('go').click();return}
  if(e.code==='KeyP')pause();
  if(e.code==='KeyC'&&phase==='running')$('camera').click();
  if(e.code==='KeyM')$('audio').click();
 }
 if(map[e.key]&&(phase==='running'||phase==='countdown')){
  e.preventDefault();keys.add(map[e.key]);
 }
});
addEventListener('keyup',e=>keys.delete(map[e.key]));
for(const b of document.querySelectorAll('nav button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touches.set(e.pointerId,b.dataset.key);keys.add(b.dataset.key);b.classList.add('active')};
 b.onlostpointercapture=e=>{touches.delete(e.pointerId);if(![...touches.values()].includes(b.dataset.key)){keys.delete(b.dataset.key);b.classList.remove('active')}};
}
function suspend(){if(phase==='running'||phase==='countdown')pause();clearKeys()}
addEventListener('blur',suspend);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else dirty=true});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();suspend()});
canvas.addEventListener('webglcontextrestored',()=>{dirty=true});

// Reuse one instanced mesh for all drafting guides. Sample the road so the
// wake follows each bend and stays just above the pavement.
const arrowShape=new T.Shape();
arrowShape.moveTo(0,.7);
for(const [x,y] of [[1.26,-.18],[1.26,-.53],[0,.24],[-1.26,-.53],[-1.26,-.18],[0,.7]])arrowShape.lineTo(x,y);
const wake=new T.InstancedMesh(new T.ShapeGeometry(arrowShape).rotateX(-Math.PI/2),
 new T.MeshBasicMaterial({color:0x43edff,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide}),63);
wake.frustumCulled=false;scene.add(wake);
const anchor=new T.Object3D(),target=new T.Vector3();
function updateWake(){
 let count=0;
 if(race.speed>8){
  for(const a of race.rivals){
   if(a.d<race.d+6||a.d>race.d+69)continue;
   for(let z=5;z<48;z+=6.5){
    const d=a.d-z+(reduced?0:(race.time*9)%6.5-3);
    if(d<race.d+2.5)continue;
    place(anchor,d,a.x);anchor.position.y+=.075;anchor.updateMatrix();
    wake.setMatrixAt(count++,anchor.matrix);
   }
  }
 }
 wake.count=count;wake.instanceMatrix.needsUpdate=true;
 wake.material.opacity=race.draft?.63:.31;
}

let cameraX=0;
function draw(dt,now){
 const {d,x,speed,boost,steer}=race;
 updateCourse(d,dt);updateWake();
 place(player,d,x);player.rotateY(-steer*.145);player.rotateZ(-steer*.035);
 player.jets.visible=boost;player.jets.scale.z=.96+.21*Math.sin(now*.062);
 race.rivals.forEach((a,i)=>{
  const m=opponents[i];m.visible=phase!=='grid'&&a.d-d>-11&&a.d-d<470;
  if(m.visible){place(m,a.d,a.x);m.rotateY((a.x-a.lane)*.024)}
 });
 const narrow=camera.aspect<.8;
 if(phase==='grid'){
  const t=reduced?0:Math.sin(now*.00032);
  camera.fov=narrow?52:36;
  const dist=narrow?Math.max(7,5/camera.aspect):Math.max(7.9,13.4/camera.aspect);
  place(anchor,0,0);
  camera.position.set(.62*dist+t*.28,1.57+.08*t,.79*dist).applyQuaternion(anchor.quaternion).add(anchor.position);
  target.set(narrow?0:-1.95,narrow?1.78:.81,narrow?0:1.06).applyQuaternion(anchor.quaternion).add(anchor.position);
 }else{
  cameraX=ease(cameraX,x,9,dt);
  const back=[7.6,11,1.15][view],height=[3.25,5.45,1.6][view];
  camera.fov=ease(camera.fov,(narrow?75:55)+(reduced?0:speed*.045+(boost?5:0)),12,dt);
  place(anchor,d-back,cameraX);camera.position.copy(anchor.position);camera.position.y+=height;
  place(anchor,d+(view===2?22:13),cameraX*.68);
  target.copy(anchor.position);target.y+=view===2?1.15:-.42;
  if(race.hit&&!reduced)camera.position.x+=Math.sin(now*.09)*race.hit*.22;
 }
 player.visible=phase==='grid'||view!==2;
 camera.lookAt(target);camera.updateProjectionMatrix();
 renderer.render(scene,camera);
}
function text(id,value){const el=$(id);if(el.textContent!==String(value))el.textContent=value}
function hud(){
 const r=race;
 text('count',countdown>0?Math.ceil(countdown):r.time<.72?'GO!':'');
 text('pos',r.place);text('time',stamp(r.time));text('zone',zone(r.d));
 text('left',Math.max(0,(length-r.d)/1000).toFixed(2)+' KM');
 text('mph',Math.round(r.speed*2.23694));text('percent',Math.floor(r.charge)+'%');
 $('tach').style.background='linear-gradient(90deg,#ffcb43 '+r.speed*1.3+'%,#15142588 0)';
 $('progress').style.width=r.d/length*100+'%';$('fill').style.width=r.charge+'%';
 text('message',r.hit?'CONTACT':r.edge?'ON THE SHOULDER':r.boost?'⚡ BOOST':r.draft?'SLIPSTREAM +':r.charge>=99?'BOOST READY':'');
}
let last=0,uiTime=0;
function frame(now){
 requestAnimationFrame(frame);
 const delta=(now-last)/1000;
 if(document.hidden||(!dirty&&(phase==='paused'||phase==='done'||(phase==='grid'&&(reduced||delta<.04)))))return;
 last=now;
 const dt=Math.min(.15,delta);
 if(phase==='countdown'){
  const prev=Math.ceil(countdown);countdown=Math.max(0,countdown-dt);
  if(countdown===0){phase='running';document.body.dataset.phase=phase;beep(895)}
  else if(prev!==Math.ceil(countdown))beep(410);
 }else if(phase==='running'){
  for(let remaining=dt;remaining>0;remaining-=1/90){
   step(race,keys,bend(race.d),Math.min(remaining,1/90));
   if(race.d>=length){
    if(!best||best>race.time){best=race.time;save('belmontBest',best)}
    setPhase('done');beep(1020);break;
   }
  }
  if(gain&&!muted&&phase==="running"){
   engine.frequency.setTargetAtTime(47+race.speed*.78+(race.speed%14)*2.2,audio.currentTime,.07);
   gain.gain.setTargetAtTime(race.boost?.06:.036,audio.currentTime,.06);
  }
  frames++;elapsed+=delta;
  if(elapsed>2){
   const old=res;
   if(frames/elapsed<38)res=Math.max(.55,res-.15);
   else if(frames/elapsed>56)res=Math.min(1,res+.05);
   if(res!==old)resize();
   elapsed=frames=0;
  }
 }
 if(now-uiTime>40||dirty){hud();uiTime=now}
 draw(dt,now);dirty=false;
}
setPhase('grid');requestAnimationFrame(frame);
