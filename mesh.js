'use strict';
// Local models for the garage and classic car sprites.
const shops8=['БУЛОЧНАЯ','ЦВЕТЫ','АТЕЛЬЕ','МАРКЕТ','КИНО','КАКАО','КНИГИ','КОФЕ','АЗС','ОЗЁРЫ','ВЫЛЕТ','СЕВЕР'];
const gray8=[.96,.98,1],colors8=new Map(),halo8=[];
let buffer8=new Float32Array(12*49152),cursor8=0;
function rgb8(col){
 if(typeof col!=='string')return col;
 if(!colors8.has(col))colors8.set(col,[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255));
 return colors8.get(col)
}
function vertexAt8(p,x,y,z,t,m,u,v){
 const b=buffer8;let i=cursor8;
 b[i++]=p[0];b[i++]=p[1];b[i++]=p[2];b[i++]=x;b[i++]=y;b[i++]=z;
 b[i++]=t[0];b[i++]=t[1];b[i++]=t[2];b[i++]=u;b[i++]=v;b[i++]=m;cursor8=i
}
function face8(a,b,c,d,col,mode=0,u=0,v=0,w=0,h=0){
 if(cursor8+72>buffer8.length){const bigger=new Float32Array(buffer8.length*2);bigger.set(buffer8);buffer8=bigger}
 const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
 let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
 const length=Math.sqrt(x*x+y*y+z*z)||1;
 x/=length;y/=length;z/=length;const t=rgb8(col);
 vertexAt8(a,x,y,z,t,mode,u,v);vertexAt8(b,x,y,z,t,mode,u+w,v);vertexAt8(c,x,y,z,t,mode,u+w,v+h);
 vertexAt8(a,x,y,z,t,mode,u,v);vertexAt8(c,x,y,z,t,mode,u+w,v+h);vertexAt8(d,x,y,z,t,mode,u,v+h)
}
const xyz8=(x,y,z)=>[x,y,z];
function box8(x,y,z,w,d,h,col,m=0,pt=xyz8,top=col){
 const a=pt(x-w/2,y-d/2,z),b=pt(x+w/2,y-d/2,z),c=pt(x+w/2,y+d/2,z),e=pt(x-w/2,y+d/2,z);
 const A=pt(x-w/2,y-d/2,z+h),B=pt(x+w/2,y-d/2,z+h),C=pt(x+w/2,y+d/2,z+h),E=pt(x-w/2,y+d/2,z+h);
 face8(A,B,C,E,top,m);
 face8(a,b,B,A,col,m);face8(b,c,C,B,col,m);face8(c,e,E,C,col,m);face8(e,a,A,E,col,m)
}
function wheel8(point,x,y,z,r,turn,tint,detail,spin){
 const side=Math.sign(x),a=sin(turn),b=cos(turn),n=detail?16:9;
 const p=(u,v,t)=>point(x+side*t*b-u*a,y+u*b+side*t*a,z+v);
 const ring=(i,size,t)=>p(r*size*cos(i*TAU/n),r*size*sin(i*TAU/n),t);
 const hub=p(0,0,.112);
 for(let i=0;i<n;i++){
  const q=ring(i,1,.11),s=ring(i+1,1,.11);
  face8(q,s,ring(i+1,1,-.15),ring(i,1,-.15),'#141821');
  face8(q,s,ring(i+1,.75,.112),ring(i,.75,.112),'#10151d');
  face8(ring(i,.75,.112),ring(i+1,.75,.112),hub,hub,'#262f3f');
  face8(ring(i,.76,.116),ring(i+1,.76,.116),ring(i+1,.67,.116),ring(i,.67,.116),tint);
  if(i%2===0||detail){
   const j=i+spin;
   face8(ring(j,.69,.118),ring(j+.32,.69,.118),ring(j+.6,.08,.118),hub,tint)
  }
 }
}
function car8(c){
 const hero=c===pos,i=hero?model:c.type90??0,f=hero?fleet[i]:null,angle=c.a;
 const ca=cos(angle),sa=sin(angle),damage=c.damage||0,van=c.bus||c.freight;
 const height=hero?(f.clearance-1)*.063+susp6.z:0;
 const point=(x,y,z)=>{
  if(damage){
   const hit=sin(c.dent||0)*x-cos(c.dent||0)*y*.47;
   const d=max(0,hit-.52)*damage;
   x-=sin(c.dent||0)*d*.55;y+=cos(c.dent||0)*d*.78;z+=d*.18*sin(x*11+y*6)
  }
  if(hero)z+=height+x*.054*rollMotion+y*.026*pitchMotion;
  return [c.x+x*ca-y*sa,c.y+x*sa+y*ca,z]
 };
 const cub=(x,y,z,w,l,h,col,m=0)=>box8(x,y,z,w,l,h,col,m,point);
 const panel=(a,b,d,e,col,m=1)=>face8(point(...a),point(...b),point(...d),point(...e),col,m);
 const special=c.special,police=special==='patrol',taxi=special==='taxi',rescue=special==='medic';
 const silver='#cbd7e9',black='#141b29',gtr=i===5;
 const paint=hero?(gtr&&!f.paint?silver:palette[f.paint][1]):police||rescue?'#dadfe2':taxi?'#faa821':c.hue90||['#38568b','#d5dce2','#c6a066','#992f2f','#596174'][c.color%5]||silver;
 const lights=hero||!c.park,blinkOn=sin(seconds*8.6)>.02,brake=hero?braking:c.braking;
 const civilian=!van&&(!special||['racer','meet','road'].includes(special));
 if(hero||quality&&civilian&&hypot(c.x-pos.x,c.y-pos.y)<(quality===2?15:cpu8?6:9)){
  coach82(point,i,paint,f||trafficTrim82,lights,brake,blinkOn,c);return
 }
 if(civilian){commuter90(c,i,point,paint,lights,brake,blinkOn);return}
 let L=van?4.37:i===4?2.54:i===1?2.12:2.33;
 const H=van?3.04:i===3?1.92:i===4?1.75:i===1?1.28:1.47;
 if(!van&&(scale8(c.x,c.y)<(horizon81()?13:8)||!quality&&hypot(c.x-pos.x,c.y-pos.y)>19)){
  cub(0,0,.12,1.92,L*2,.78,paint,1);cub(0,.29,.88,1.64,2.4,H-.88,black,2);
  cub(0,.29,H,1.58,1.83,.08,paint,1);
  for(const s of [-1,1]){cub(s*.68,L,.62,.4,.06,.15,'#ed3e2d',3);cub(s*.68,-L,.62,.4,.06,.15,'#fff5cf',3)}
  return
 }
 if(van){
  cub(0,0,.42,2.48,L*2,H-.53,c.bus?'#45607b':'#999c9e');
  cub(0,0,H-.12,2.53,L*2,.14,'#c8d4e2');
  cub(0,-L,1.16,2.3,.04,1.5,black,2);
  if(c.bus&&!c.freight)transit90(c,point);
  for(let s of [-1,1])for(let n=0;n<9;n++){
   if(c.bus)cub(1.249*s,-3.78+n*.94,1.19,.027,.88,1.36,n%3?'#ac9b74':'#5d6e72',n%3?3:2);
   else cub(1.245*s,-2+n*.76,.6,.03,.046,2.2,'#53627a')
  }
 }else{
  const top=i===3||i===4?1.12:.9,back=i===2||i===3?2.09:i===4?.09:1.48;
  const roofFront=i===1?-.61:-.45,roofEnd=back-(i===2||i===3?.22:i===4?.08:.58);
  const nose=i===1?-1.21:-1.04,B=.96;
  // Three horizontal rings form the sill, shoulder and hood bevels.
  const ring=(z,w,l,e)=>[[-w+e,-l,z],[w-e,-l,z],[w,-l+e,z],[w,l-e,z],[w-e,l,z],[-w+e,l,z],[-w,l-e,z],[-w,-l+e,z]];
  const rings=[ring(.14,B-.05,L-.04,.19),ring(.38,B,L,.18),ring(top-.12,B,L-.045,.2),ring(top,B-.1,L-.18,.16)];
  for(let k=0;k<3;k++)for(let j=0;j<8;j++){
   const n=(j+1)%8;
   panel(rings[k][j],rings[k][n],rings[k+1][n],rings[k+1][j],paint,1)
  }
  cub(0,0,top-.08,(B-.1)*2,2*L-.4,.08,paint,1);
  panel([-.865,nose,top],[.865,nose,top],[.73,roofFront,H],[-.73,roofFront,H],black,2);
  panel([.865,back,top],[-.865,back,top],[-.73,roofEnd,H],[.73,roofEnd,H],black,2);
  cub(0,(roofEnd+roofFront)/2,H-.05,1.49,roofEnd-roofFront,.083,paint,1);
  if(i===2||i===3)for(const d of [-1,1])cub(d*.61,(roofEnd+roofFront)/2,H+.033,.055,roofEnd-roofFront-.21,.086,silver,1);
  if(i===0)cub(0,-.019,H+.036,1.03,.62,.014,black,2);
  if(air8.rain>.46&&lights){
   const t=.5+.46*sin(seconds*6);
   for(const s of [-1,1]){
    const x=s*.375-.24+.36*t,y=nose+(roofFront-nose)*t,z=top+(H-top)*t+.025;
    panel([x-.236,y,z],[x+.204,y,z],[x+.204,y+.027,z+.026],[x-.236,y+.027,z+.026],black,0)
   }
  }
  for(let s of [-1,1]){
   const side=(u,y,z)=>[s*u,y,z];
   panel(side(.878,nose,top),side(.878,back,top),side(.741,roofEnd,H),side(.741,roofFront,H),black,2);
   for(const [a,b] of [[nose,roofFront],[.01,.01],[back,roofEnd]]){
    const t=a===back?.16:.052;
    panel(side(.89,a-t,top),side(.89,a+t,top),side(.753,b+t,H+.018),side(.753,b-t,H+.018),a===.01?black:paint)
   }
   cub(s*1.012,nose+.26,top+.035,.214,.161,.127,paint,1);
   if(i!==1)cub(s*B,-.29,top-.19,.05,.22,.043,silver);
   cub(s*B,.41,top-.19,.05,.22,.043,silver);
   cub(s*(B-.015),0,.161,.124,2.58,.15,paint,1);
   if(police||rescue)cub(s*B,0,.58,.04,3.89,.2,police?'#2660c9':'#cf2d23',1);
   if(special==='racer'){
    cub(s*.68,L-.33,top,.061,.16,.41,black);
    if(s>0)cub(0,L-.29,top+.41,2.09,.29,.072,black,1)
   }
   cub(s*.18,-L+.013,.53,.318,.074,.193,black);
   cub(s*.6,L,.19,.13,.14,.12,'#424857',1)
  }
  cub(0,-L,.27,1.13,.052,.15,black);
  cub(0,-L-.012,.15,1.82,.095,.049,black);
  for(const s of [-1,1]){
   cub(s*.658,L+.001,.59,.489,.048,.221,black);
   cub(s*.69,L+.004,.198,.22,.082,.137,'#080d17');
   cub(s*.64,L+.059,.245,.117,.041,.045,'#f84428',3);
   cub(s*.625,-L+.036,.616,.529,.069,.235,black);
  }
  cub(0,L,.48,.56,.035,.16,'#bdcad5');
  if(i===4)cub(0,1.18,top+.01,1.48,1.87,.045,black);
  if(taxi)cub(0,.37,H+.04,.7,.27,.19,'#ffb74c',3);
  if(police||rescue||special==='plow'){
   for(let s of [-1,1]){
    const lit=sin(seconds*12)*s>0;
    cub(s*.32,.23,H+.05,.62,.22,.14,lit?(special==='plow'?'#ffac29':s>0?'#ff3725':'#3585ff'):black,3);
    if(lit)halo8.push([...point(s*.32,.22,H+.08),special==='plow'?art.yellow:s>0?art.red:art.blue,3.2,.88])
   }
  }
  if(special==='plow')cub(0,-2.61,.12,2.9,.26,.61,'#ef8a25');
  if(c.park){
   const depth=.84;
   cub(0,(roofEnd+roofFront)/2,H+.044,1.47*depth,roofEnd-roofFront,.035,'#c7d4da')
  }
 }
 for(const s of [-1,1]){
  const turn=c.blink,orange=blinkOn&&(turn===s||turn===2);
  const x=s*(van?.9:.647);
  cub(x,-L+.008,.607,.45,.083,.15,orange?'#ffb323':lights?'#fff5cf':'#64778d',lights?3:1);
  cub(x,L+.018,.609,.425,.076,.133,orange?'#ffb335':lights?brake?'#ff563e':'#f4281e':'#67172a',lights?3:1);
  if(lights){
   const front=cos(angle+yaw)<0;
   halo8.push([...point(x,front?-L:L,.69),front?art.light:art.red,front?1.66:brake?2.49:1.79,front?.81:brake?.91:.52])
  }
  for(const k of [-1,1])wheel8(point,s*(van?1.17:.901),k*L*.645,van?.51:.393,van?.51:.391,0,'#b0b8c2',false,seconds*(c.v||0))
 }
}
function roof8(x,y,w,d,h){box8(x,y,h,w,d,.08,'#dde6f8')}
