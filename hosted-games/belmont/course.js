import * as T from './three.module.min.js';
import {Batch,surface} from './models.js';

const {sin,cos,PI}=Math;
export const X=d=>52*sin(d/138)+27*sin(d/74)+12*sin(d/51);
export const Y=d=>5*sin(d/133)+2.3*sin(d/62);
export const yaw=d=>Math.atan((X(d-1)-X(d+1))/2);
export const pitch=d=>Math.atan((Y(d+1)-Y(d-1))/2)*cos(yaw(d));
export const bend=d=>(yaw(d+21)-yaw(d-4))/25;
const at=(d,s,h=0)=>[X(d)+s*cos(yaw(d)),Y(d)+h,-d-s*sin(yaw(d))];
export function place(obj,d,x){
 obj.position.set(...at(d,x));obj.rotation.set(pitch(d),yaw(d),0,'YXZ');
}
export const bridge=d=>(d>=1350&&d<1800)||(d>=3750&&d<4050);
export const zone=d=>bridge(d)?'OHIO RIVER':d<1350?'BELMONT RIDGE':d<2600?'MILL CREEK':d<3750?'WIND FARM':d<4600?'WESTERN HILLS':'FINAL STRAIGHT';
function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
export function sky(){
 return surface(2048,1024,(g,w,h)=>{
  const rand=random(135),grad=g.createLinearGradient(0,0,0,580);
  for(const [p,col] of [[0,'#414682'],[.26,'#a56db0'],[.53,'#ff8b84'],[.75,'#ffc17c'],[1,'#ffdca7']])grad.addColorStop(p,col);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  const halo=g.createRadialGradient(1390,238,52,1390,238,495);
  halo.addColorStop(0,'#fff7ae');halo.addColorStop(.44,'#ffbb5677');halo.addColorStop(1,'#ff924400');g.fillStyle=halo;g.fillRect(0,0,w,h);
  g.fillStyle='#fffad4';g.beginPath();g.arc(1390,238,80,0,2*PI);g.fill();
  for(let i=0;i<45;i++){
    const x=rand()*w,y=rand()*350,L=rand()*270+25;
    g.fillStyle=i%2?'#ffd7a72b':'#782b7030';g.beginPath();g.moveTo(x-L,y);g.lineTo(x,y-rand()*19);g.lineTo(x+L*.55,y-5);g.lineTo(x+L,y);g.fill();
  }
  for(let layer=0;layer<4;layer++){
   g.fillStyle=['#ef9787','#c17b89','#925e80','#624b73'][layer];g.beginPath();g.moveTo(0,h);
   for(let x=0;x<w+35;x+=32)g.lineTo(x,371+layer*43+40*sin(x/140+layer*8)+24*sin(x/57+layer*9)+rand()*20);
   g.lineTo(w,h);g.fill();
  }
 });
}
function labelMap(name,finish){
 return surface(1024,112,(g,w,h)=>{
  g.fillStyle='#191c32';g.fillRect(0,0,w,h);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   g.fillStyle=(i+j)%2?'#15192e':finish?'white':'#ffbf42';
   g.fillRect(i*28,j*28,28,28);g.fillRect(w-28-i*28,j*28,28,28);
  }
  g.font='italic 1000 64px Arial';g.fillStyle='white';g.textAlign='center';g.fillText(name,w/2,79,545);
 });
}

function gate(group,b,d,name){
 for(const k of [-1,1])b.box(...at(d,k*8.3,3.5),.43,7,.43,0x272238);
 const mesh=new T.Mesh(new T.PlaneGeometry(17.6,2),new T.MeshBasicMaterial({map:labelMap(name,d===5000),side:T.DoubleSide}));
 place(mesh,d,0);mesh.position.y+=6.6;group.add(mesh);
}
function tree(b,x,y,z,h,tint){
 b.box(x,y+h*.23-5,z,h*.049,h*.48+10,h*.065,0x4d3146);
 for(let j=0;j<3;j++){
  const r=h*(.27-j*.048),base=y+h*(.18+j*.215);
  for(let i=0;i<5;i++){
   const p=n=>[x+r*cos(n*PI*.4),base,z+r*sin(n*PI*.4)];
   b.tri(p(i),p(i+1),[x,base+h*.48,z],tint,.56+.21*j+.17*cos(i));
  }
 }
}
function girder(b,p,q,w,color){
 const [x,y,z]=p,[X,Y,Z]=q;
 const len=Math.hypot(Y-y,Z-z)||1,a=w*(Z-z)/len,c=w*(y-Y)/len;
 b.quad([x,y+a,z+c],[X,Y+a,Z+c],[X,Y-a,Z-c],[x,y-a,z-c],color);
 b.quad([x,y+a,z+c],[X,Y+a,Z+c],[X+w,Y+a,Z+c],[x+w,y+a,z+c],color,.68);
}
function segment(start){
 const group=new T.Group(),b=new Batch(),rng=random(start+507),water=bridge(start);
 const strip=(d,l,r,h,col,step=3)=>b.quad(at(d,l,h),at(d,r,h),at(d+step,r,h),at(d+step,l,h),col);
 for(let d=start;d<start+150;d+=3){
  const n=d/3;
  strip(d,-7.6,7.6,0,n%2?0x424257:0x414156);
  for(const k of [-1,1]){
   strip(d,k*6.98,k*7.08,.016,0xffedbd);
   strip(d,k*7.1,k*7.64,.014,n%2?0xff5b3f:0xfff4d1);
   if(n%4===0)strip(d,k*2.36,k*2.48,.018,0xf7ecd7);
   for(const center of [0,4.78]){
    strip(d,k*(center+.8),k*(center+1.16),.009,0x3c3d50);
   }
   for(const h of [.39,.68]){
    b.quad(at(d,k*7.9,h),at(d,k*7.9,h+.19),at(d+3,k*7.9,h+.19),at(d+3,k*7.9,h),water?0xa34938:0x9b8991);
    strip(d,k*7.86,k*8.02,h+.19,0xffc794);
   }
   if(n%2===0)b.box(...at(d,k*7.99,.44),.18,.98,.19,0x45374a);
   if(!water){
    const hill=t=>[X(t)+k*45,Y(t)+(1+4*sin(t/43+k*5))*Math.min(1,Math.abs(t)/75)-4*Math.max(0,1-Math.abs(t)/75),-t];
    b.quad(at(d,k*7.6,-.025),at(d+3,k*7.6,-.025),hill(d+3),hill(d),k===1?0xba6745:0x935045,n%3===0?.96:1);
    b.quad(hill(d),hill(d+3),[k*330,-15,-d-3],[k*330,-15,-d],0x794660);
   }
   if(!water&&n%3===0){
    const turn=bend(d);
    if(Math.abs(turn)>.005&&Math.sign(turn)===k){
     const p=(x,y)=>at(d,k*(8.2+x),y);
     b.quad(p(-.82,1.05),p(.82,1.05),p(.82,2.55),p(-.82,2.55),0x211d32);
     for(const j of [-1,1]){
       const q=(x,h)=>at(d-.04,k*(8.2+x),1.8+j*h);
       b.quad(q(-.65,0),q(-.06,0),q(.56,.65),q(-.03,.65),0xffcb3e);
     }
    }
    for(let j=0;j<(d>=2600&&d<3750?1:2)&&Math.abs(d)>32;j++){
      const side=14+rng()*23;
      tree(b,X(d)+k*side,Y(d)+.4,-d+rng()*6,5+rng()*13,[0x243049,0x51334b,0x353049,0xa23d37,0xcf5636][Math.floor(rng()*5)]);
    }
   }
  }
  if(water&&d%15===0){
   for(const k of [-1,1]){
    const a=at(d,k*8.5,10),c=at(d+15,k*8.5,10);
    b.box(...at(d,k*8.5,5),.45,10,.5,0xbd472d);
    girder(b,a,c,.32,0xd85432);
    girder(b,a,at(d+15,k*8.5,.4),.22,0xa83227);
    girder(b,at(d,k*8.5,.4),c,.21,0xe8683f);
   }
   girder(b,at(d,-8.6,10),at(d,8.6,10),.34,0xe9633d);
  }
  if(d%60===0&&!water){
   const k=n%40===0?1:-1;
   b.box(...at(d,k*8.65,3.6),.14,7.2,.14,0x413550);
   b.box(...at(d,k*7.45,7.18),2.7,.12,.19,0x413550);
   b.box(...at(d,k*6.5,7.05),1.2,.12,.24,0xffeba4);
  }
 }
 for(const d of [0,1000,2000,3000,4000,5000]){
  if(d<start||d>=start+150)continue;
  if(d>0)gate(group,b,d,d===5000?'FINISH':(5-d/1000)+' KM TO GO');
  if(d===0||d===5000)for(let j=0;j<4;j++)for(let i=0;i<28;i++)strip(d+j*.5,i*.5-7,i*.5-6.5,.03,(i+j)%2?0xfaf2de:0x1e2032,.5);
 }
 group.add(b.mesh());group.visible=false;return group;
}
export function landscape(scene){
 const chunks=new Map(),rotors=[];
 const river=new T.Mesh(new T.PlaneGeometry(1100,6800),new T.MeshBasicMaterial({color:0x61709a}));
 river.position.set(0,-16,-2500);river.rotation.x=-PI/2;scene.add(river);
 for(let d=2620;d<3750;d+=112){
  const k=d%224===156?1:-1;
  const tower=new Batch(),arms=new Batch();
  tower.box(0,13,0,1.05,38,1.05,0xffdcc5);
  for(let j=0;j<3;j++){
   const a=j*PI*2/3,p=(r,w)=>[r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),0];
   arms.quad(p(0,-.35),p(4,-1.05),p(16,.4),p(3,.56),0xffdfc7);
  }
  const base=tower.mesh(),blade=arms.mesh();
  base.position.set(X(d)+k*50,Y(d),-d);blade.position.copy(base.position);blade.position.y+=32;blade.position.z+=1;
  blade.rotation.z=d;scene.add(base,blade);rotors.push(blade);
 }
 let previous=-999;
 return (d,dt)=>{
   const sector=Math.floor(d/150)*150;
   if(sector!==previous){
    for(let s=sector-150;s<=sector+600;s+=150){
     if(!chunks.has(s)){const chunk=segment(s);scene.add(chunk);chunks.set(s,chunk)}
    }
    for(const [s,chunk] of chunks)chunk.visible=s>=sector-150&&s<=sector+450;
    previous=sector;
   }
   for(const blade of rotors)blade.rotation.z+=dt*.55;
 };
}
