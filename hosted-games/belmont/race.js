const $=id=>document.getElementById(id), c=$('track'),g=c.getContext('2d'),keys=new Set();
let state='ready',distance,speed,x,charge,time,cars,draft,boost,hit,last=0,best=0;
try{best=Number(localStorage.belmontBest)||0}catch{}
function reset(){
 distance=speed=x=time=hit=0;charge=35;draft=boost=false;
 cars=Array.from({length:9},(_,i)=>({d:25+38*i,x:[0,-.65,.65][i%3],v:41+i*1.08,color:['#ffc338','#55ddde','#c488ff','#f0eee6'][i%4],n:i+1}));
}
reset();
function play(){if(state==='done')reset();state='running';$('panel').hidden=true;last=performance.now()}
function stop(done=false){
 if(state!=='running')return;
 keys.clear();state=done?'done':'paused';$('panel').hidden=false;
 if(done&&(!best||time<best)){best=time;try{localStorage.belmontBest=best}catch{}}
 $('title').textContent=done?'FINISH • P'+rank():'PAUSED';
 $('hint').textContent=done?time.toFixed(2)+' s  /  Personal best '+best.toFixed(2)+' s':'Catch the draft, then boost past on the outside.';
 $('go').textContent=done?'Race again':'Resume';
}
$('go').onclick=play;$('pause').onclick=()=>stop();
onblur=()=>stop();document.onvisibilitychange=()=>{if(document.hidden)stop()};
const controls={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'brake',a:'left',d:'right',s:'brake',' ':'boost'};
onkeydown=e=>{if(e.key==='Enter'&&state!=='running'){e.preventDefault();play();return}if(e.key==='p'&&!e.repeat){state==='running'?stop():play();return}const k=controls[e.key];if(k&&state==='running'){e.preventDefault();keys.add(k)}};
onkeyup=e=>keys.delete(controls[e.key]);
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.key);
}
function rank(){return 1+cars.filter(a=>a.d>distance).length}
function tick(dt){
 time+=dt;hit=Math.max(0,hit-dt);
 x=Math.max(-.92,Math.min(.92,x+dt*1.52*(keys.has('right')-keys.has('left'))));
 draft=cars.some(a=>a.d>distance+6&&a.d<distance+65&&Math.abs(a.x-x)<.24);
 boost=keys.has('boost')&&charge>0&&!keys.has('brake');
 charge=Math.max(0,Math.min(100,charge+dt*(boost?-34:draft?26:1.1)));
 const target=keys.has('brake')?18:boost?76:draft?59:53;
 speed+=Math.min(1,dt*(keys.has('brake')?3:1.3))*(target-speed);
 distance+=speed*dt;
 for(const a of cars){
  a.d+=dt*Math.min(a.v,time*15);
  if(Math.abs(a.x-x)<.255&&Math.abs(a.d-distance)<6&&hit===0){speed*=.62;hit=1.2;distance=Math.max(0,distance-1)}
 }
 if(distance>=5000)stop(true);
}
function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function poly(color,...p){g.fillStyle=color;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function label(t,x,y,n,color='#fff'){g.fillStyle=color;g.font='italic 900 '+n+'px system-ui';g.fillText(t,x,y)}
function car(cx,y,s,color,n){
 g.save();g.translate(cx,y);g.scale(s,s);
 rect(-79,-10,158,17,'#15142688');
 for(const i of [-65,43])rect(i,-34,22,36,'#141221');
 poly(color,-72,-15,-72,-51,-54,-60,-39,-87,39,-87,54,-60,72,-51,72,-15);
 poly('#202039',-46,-59,-34,-81,34,-81,46,-59);
 poly('#60496c',-39,-62,-32,-78,24,-78);
 rect(-73,-56,146,6,'#171627');rect(-70,-29,140,10,'#262338');
 for(const i of [-62,31]){rect(i,-45,31,12,'#8b1832');rect(i+3,-43,25,5,'#ffb592')}
 label(n,-14,-31,20);g.restore();
}
const sky=g.createLinearGradient(0,0,0,245);sky.addColorStop(0,'#303475');sky.addColorStop(.65,'#ec6475');sky.addColorStop(1,'#ffbc6e');
function draw(){
 rect(0,0,1200,255,sky);g.fillStyle='#ffdf91';g.beginPath();g.arc(840,166,68,0,7);g.fill();
 for(let j=0;j<3;j++)for(let i=-1;i<17;i++){
 const l=i*85-distance*(j+1)*.025%85;
 poly(['#975076','#633960','#382944'][j],l-130,255,l,154+j*32+32*Math.sin(i*12.7+j*9),l+140,255)}
 rect(0,250,1200,470,'#3d3046');
 const center=t=>600+Math.sin(distance/310)*170*(1-t)**2;
 for(let i=0;i<235;i++){
 const t=i/174,w=36+540*t,h=250+i*2,m=center(t),z=distance+45/(t+.1)-41;
 rect(0,h,1200,2.5,Math.floor(z/9)%2?'#443249':'#50354b');
 rect(m-w-22*t,h,w*2+44*t,2.5,Math.floor(z/6)%2?'#ff6154':'#fff3cf');
 rect(m-w,h,w*2,2.5,'#252638');
 if(Math.floor(z/7)%2)for(const k of [-1,1])rect(m+k*w/3,h,2+t*6,2.5,'#e1dce1');
 if(z>=5000&&z<5005)for(let k=0;k<24;k++)rect(m-w+k*w/12,h,w/12+1,2.5,(k+Math.floor(z))%2?'white':'black');
 }
 for(let i=35;i>=0;i--){const z=i*13+13-distance%13,t=45/(41+z)-.1;if(t<0)continue;
 for(const sign of [-1,1]){const a=center(t)+sign*(55+585*t),y=250+t*348;rect(a,y-70*t,8*t,70*t,'#211e35');rect(a,y-70*t,8*t,19*t,'#ffe090')}}
 for(const a of [...cars].reverse()){const z=a.d-distance;if(z< -6||z>400)continue;const t=45/(41+z)-.1;car(center(t)+a.x*(36+540*t),250+t*348,.08+t*.92,a.color,a.n)}
 if(boost)for(let i=0;i<2;i++)poly('#66ffff',555+x*576+i*80,593,565+x*576+i*80,667,575+x*576+i*80,593);
 car(600+x*576,598,1,hit?'#ffb495':'#ff453f','07');
 if(state!=="running")return;
 rect(0,0,1200,85,'#101229bb');label('P'+rank()+' / 10',26,53,35);label(Math.round(speed*2.237)+' MPH',240,53,32);label(Math.max(0,5-distance/1000).toFixed(2)+' KM LEFT',510,53,30);label(time.toFixed(1)+' s',885,53,30);
 rect(0,81,1200*distance/5000,4,'#ffbd4c');rect(430,104,340,13,'#241932');rect(430,104,3.4*charge,13,'#58f4eb');
 label(hit?'CONTACT':boost?'BOOST':draft?'DRAFTING':'BOOST  '+Math.round(charge)+'%',530,147,21);
}
function frame(now){if(state==='running')tick(Math.min(.05,(now-last)/1000));last=now;draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
