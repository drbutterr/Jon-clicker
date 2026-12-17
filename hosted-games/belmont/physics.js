export const length=5000;
export const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
export const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));

export function newRace(){
 return {d:0,x:0,speed:0,steer:0,time:0,charge:35,draft:false,boost:false,hit:0,place:10,passes:0,
  rivals:Array.from({length:9},(_,i)=>({
   d:24+23*i,x:[0,-4.7,4.7][i%3],lane:[0,-4.7,4.7][i%3],
   top:44.5+i*.88,speed:0,next:8+i*1.27,seed:i+1
  }))};
}
// Road distance is in metres. Lateral control is independent of the auto throttle.
export function step(r,keys,curve,dt){
 r.time+=dt;r.hit=Math.max(0,r.hit-dt);
 const brake=keys.has('brake');
 const turn=Number(keys.has('right'))-Number(keys.has('left'));
 r.steer=ease(r.steer,turn,turn?8:12,dt);
 const drift=clamp(curve*r.speed*r.speed*.058,-2.45,2.45);
 r.x+=(r.steer*Math.min(10,r.speed*.55)+drift)*dt;
 const edge=Math.abs(r.x)>6.45;
 r.x=clamp(r.x,-6.48,6.48);
 r.draft=r.rivals.some(a=>a.d-r.d>5&&a.d-r.d<48&&Math.abs(a.x-r.x)<1.72);
 r.boost=keys.has('boost')&&r.charge>0&&!brake&&!edge;
 r.charge=clamp(r.charge+dt*(r.boost?-27:r.draft?21:keys.has('boost')?0:.85),0,100);
 const target=brake?12:edge?30:r.boost?76:r.draft?59:52;
 r.speed+=clamp((target-r.speed)*1.65,-(brake?32:18),r.boost?19:12)*dt;
 const previousDistance=r.d;
 r.d+=r.speed*dt;
 for(const a of r.rivals){
  if(r.time>=a.next){
   a.next+=10+a.seed%4;
   const lane=a.lane===0?(Math.sin(a.next)>0?4.7:-4.7):0;
   if(Math.abs(a.d-r.d)>20&&!r.rivals.some(b=>b!==a&&Math.abs(b.d-a.d)<18&&Math.abs(b.lane-lane)<2))a.lane=lane;
  }
  a.x=ease(a.x,a.lane,1.22,dt);
  a.speed=Math.min(a.top+Math.sin(r.time*.54+a.seed)*1.9,a.speed+dt*11.5);
  const wasAhead=a.d>previousDistance;
  a.d+=a.speed*dt;
  const gap=a.d-r.d,side=a.x-r.x;
  if(Math.abs(gap)<4.55&&Math.abs(side)<2.06){
   if(gap>3.25){
    r.d=a.d-4.55;
    r.speed=Math.max(0,Math.min(r.speed,a.speed-3));
   }else if(gap< -3.25){
    a.d=r.d-4.55;a.speed=Math.max(0,r.speed-2);
   }else{
    r.x=clamp(a.x-(side>=0?2.08:-2.08),-6.48,6.48);
    if(!r.hit)r.speed*=.9;
   }
   r.hit=.44;
  }
  if(wasAhead&&a.d<=r.d)r.passes++;
 }
 r.place=1+r.rivals.filter(a=>a.d>r.d).length;
 r.edge=edge;
}
