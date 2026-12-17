import * as T from './three.module.min.js';

// All parts sharing a material are packed into a single geometry per car or road sector.
const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const bodyMat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,shininess:36,specular:0x44404e});
const color=new T.Color();
export class Batch {
  vertices=[]; colors=[];
  tri(a,b,c,tint,shade=1){
    color.set(tint).multiplyScalar(shade);
    const {r,g,b:blue}=color;
    this.vertices.push(...a,...b,...c);
    for(let j=0;j<3;j++)this.colors.push(r,g,blue);
  }
  quad(a,b,c,d,tint,shade=1){
    this.tri(a,b,c,tint,shade);this.tri(a,c,d,tint,shade);
  }
  box(x,y,z,w,h,l,tint){
    const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2,e=z-l/2,f=z+l/2;
    this.quad([a,d,e],[a,d,f],[b,d,f],[b,d,e],tint,1.24);
    this.quad([a,c,f],[b,c,f],[b,d,f],[a,d,f],tint,.8);
    this.quad([b,c,e],[a,c,e],[a,d,e],[b,d,e],tint,.75);
    this.quad([a,c,e],[a,c,f],[a,d,f],[a,d,e],tint,.68);
    this.quad([b,c,f],[b,c,e],[b,d,e],[b,d,f],tint,.94);
    this.quad([a,c,e],[b,c,e],[b,c,f],[a,c,f],tint,.5);
  }
  mesh(mat=unlit){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    if(mat!==unlit)geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return new T.Mesh(geo,mat);
  }
}
export function surface(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t;
}
const shadowMap=surface(128,128,g=>{
 const grad=g.createRadialGradient(64,64,20,64,64,64);
 grad.addColorStop(0,'#08061cff');grad.addColorStop(.7,'#08061ca0');grad.addColorStop(1,'#08061c00');
 g.fillStyle=grad;g.fillRect(0,0,128,128);
});
const shadowMat=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false});
export const paints=['#f33020','#ffc32c','#00c9df','#795bfa','#f8efdb'];
export function makeCar(paint,num,player=false){
 const root=new T.Group(),body=new Batch(),trim=new Batch(),lit=new Batch(),dark=0x111323,glass=0x26334b;
 const quad=(...p)=>body.quad(...p,0xffffff);
 // Chamfered muscle-car body sections. Local positive Z faces the chase camera.
 const rings=[[-2.28,.89,.21,.58],[-1.85,1.025,.17,.79],[-.85,1.02,.16,.84],[.48,1,.16,.865],[1.36,1.065,.16,.94],[2.13,1,.24,.87]];
 const section=([z,w,l,h])=>[[-w+.09,l,z],[-w,l+.14,z],[-w,h-.1,z],[.1-w,h,z],[w-.1,h,z],[w,h-.1,z],[w,l+.14,z],[w-.09,l,z]];
 const sections=rings.map(section);
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i];
  for(let j=0;j<7;j++)quad(a[j],b[j],b[j+1],a[j+1]);
 }
 for(const end of [sections[0],sections.at(-1)])for(let i=1;i<7;i++)body.tri(end[0],end[i],end[i+1],0xffffff);
 // Windshield, roof and rear glass.
 const roof=[[-1.08,.88,.835],[-.33,.72,1.32],[.48,.735,1.32],[1.43,.91,.93]];
 for(let i=1;i<roof.length;i++){
  const [z,w,y]=roof[i-1],[Z,W,Y]=roof[i];
  const a=[-w,y,z],b=[-W,Y,Z],c=[W,Y,Z],d=[w,y,z];
  if(i===2)quad(a,b,c,d);else trim.quad(a,b,c,d,glass);
  for(const k of [-1,1]){
    trim.quad([k*w,y,z],[k*W,Y,Z],[k*.93,.82,Z],[k*.93,.82,z],0x162037);
    quad([k*w,y+.006,z],[k*W,Y+.006,Z],[k*(W-.052),Y+.006,Z],[k*(w-.052),y+.006,z]);
  }
 }
 const stripe=0xfff4dd;
 for(const k of [-1,1]){
  const x=k*.205;
  for(const [z,y,Z,Y] of [[-2.27,.59,-1.85,.805],[-1.85,.805,-.85,.855],[-.33,1.33,.48,1.33],[1.43,.948,2.14,.88]]){
   trim.quad([x-.146,y,z],[x-.146,Y,Z],[x+.146,Y,Z],[x+.146,y,z],stripe);
  }
  trim.box(k*.92,.98,-.62,.29,.11,.18,dark);
  trim.box(k*1.01,.2,0,.08,.12,3.9,dark);
  trim.box(k*.69,.99,1.85,.065,.32,.105,dark);
  trim.box(k*1.02,1.14,1.85,.04,.18,.35,dark);
  for(const z of [-1.44,1.4]){
   // Deep black rubber, brushed rims and five spokes.
   for(let i=0;i<16;i++){
    const p=(idx,r,off)=>[k*off,.364+r*Math.sin(idx*Math.PI/8),z+r*Math.cos(idx*Math.PI/8)];
    trim.quad(p(i,.36,.81),p(i,.36,1.083),p(i+1,.36,1.083),p(i+1,.36,.81),0x10121b);
    for(const [r,R,col] of [[.36,.259,0x11121a],[.259,.23,0xa79d98],[.23,0,0x20202a]]){
      trim.quad(p(i,r,1.084),p(i+1,r,1.084),p(i+1,R,1.084),p(i,R,1.084),col);
    }
    if(i%2===0)trim.tri(p(i,.23,1.09),p(i+.54,.23,1.09),p(i,0,1.09),0x96959d);
   }
  }
  trim.box(k*.72,.32,2.17,.34,.14,.115,0x74727a);
  trim.box(k*.72,.32,2.235,.28,.1,.015,dark);
  for(let j=0;j<3;j++){
   const u=k*(.435+j*.177);
   lit.box(u,.674,2.177,.119,.157,.024,0xff1744);
   lit.box(u,.68,2.191,.064,.125,.008,0xffae93);
  }
  for(let j=0;j<3;j++)trim.box(k*(.12+.15*j),.218,2.144,.035,.135,.21,dark);
  lit.box(k*.64,.51,-2.29,.43,.085,.025,0xffecac);
 }
 trim.box(0,.66,2.14,1.9,.255,.054,dark);
 trim.box(0,.32,2.105,1.98,.2,.13,dark);
 trim.box(0,1.15,1.85,2.06,.065,.28,dark);
 trim.box(0,.96,1.35,1.6,.03,.06,0x141629);
 for(let i=0;i<5;i++)trim.box(0,1.29-i*.064,.59+i*.16,1.44+i*.049,.025,.052,0x131b2b);
 const shell=body.mesh(bodyMat.clone());shell.material.color.set(paint);
 root.add(shell,trim.mesh(),lit.mesh());
 const plate=new T.Mesh(new T.PlaneGeometry(.48,.16),new T.MeshBasicMaterial({map:surface(192,64,g=>{
  g.fillStyle='#080c19';g.fillRect(0,0,192,64);g.fillStyle='#fff4cc';g.font='italic 900 48px Arial';g.textAlign='center';g.fillText('OH • '+String(num).padStart(2,'0'),96,50);
 })}));
 plate.position.set(0,.649,2.18);root.add(plate);
 const shadow=new T.Mesh(new T.PlaneGeometry(3.75,7.1),shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.set(-.24,.043,.17);root.add(shadow);
 if(player){
  const jets=new T.Group();
  for(const side of [-1,1]){
   const flame=new T.Mesh(new T.ConeGeometry(.14,1.4,8),new T.MeshBasicMaterial({color:0x55faff}));
   flame.rotation.x=Math.PI/2;flame.position.set(side*.72,.32,.69);jets.add(flame);
  }
  jets.position.z=2.23;jets.visible=false;root.add(jets);root.jets=jets;
 }
 if(player){
  const decal=new T.MeshBasicMaterial({map:surface(256,96,g=>{
   g.fillStyle='#141625';g.fillRect(0,0,256,96);
   g.fillStyle='#ffcd42';g.fillRect(0,0,13,96);
   g.fillStyle='white';g.font='italic 900 82px Arial';g.textAlign='center';g.fillText('07',130,78);
  })});
  for(const k of [-1,1]){
   const badge=new T.Mesh(new T.PlaneGeometry(.91,.34),decal);
   badge.position.set(k*1.022,.521,-.12);badge.rotation.y=k*Math.PI/2;root.add(badge);
  }
 }
 root.shell=shell;return root;
}
