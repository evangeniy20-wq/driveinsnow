'use strict';
// Static colour atlas. Upper half: paired night/day materials, lower half:
// cut-out foliage, roofing, shop lettering and vehicle trim.
const shops8=['БУЛОЧНАЯ','ЦВЕТЫ','АТЕЛЬЕ','МАРКЕТ','КИНО','КАКАО','КНИГИ','КОФЕ','АЗС','ОЗЁРЫ','ВЫЛЕТ','СЕВЕР'];
function atlas8(){
 return surface(2048,2048,c=>{
  for(let i=0;i<16;i++){
   const k=i%8,o={design:k,sill:[12,13,9.6,18.3,15.3,12.4,9.8,21.3][k],variant:floor(i/8)};
   for(let j=0;j<2;j++)c.drawImage(facade(o,0,j),i%4*256+j*1024,floor(i/4)*256,256,256)
  }
  for(let i=0;i<6;i++)c.drawImage(art['fir'+i],i*320,1024,320,480);
  c.drawImage(number82(),1920,1024);
  c.drawImage(art.snowpack,0,1510,512,512);
  for(let i=0;i<shops8.length;i++){
   const x=520+i%3*510,y=1510+floor(i/3)*130;
   c.fillStyle=['#331e29','#153748','#1e282f','#372928'][i%4];c.fillRect(x,y,500,118);
   c.font='bold 67px Arial';c.textAlign='center';c.shadowColor=i%3?'#ffc376':'#84efff';c.shadowBlur=15;
   c.fillStyle=i%3?'#ffebc4':'#c3f6ff';c.fillText(shops8[i],x+250,y+82,460);c.shadowBlur=0;
   c.fillStyle='#849ab0';c.fillRect(x,y,500,6)
  }
 })
}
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
function roof8(x,y,w,d,h){
 face8([x-w,y-d,h],[x+w,y-d,h],[x+w,y+d,h],[x-w,y+d,h],gray8,6,.002,1514/2048,500/2048,504/2048)
}
function house8(o){
 const {x,y,kind}=o,w=o.w*.5,d=o.d*.5,h=homeHeight(o);
 if(!screen8(x,y,max(w,d)+h*.93+3))return;
 if(kind==='play'||kind==='fuel')return;
 // Clip a foreground block to its foundation if the line to the player crosses it.
 const dx=view.x+ss*eye8.d*eye8.l-pos.x,dy=view.y+cs*eye8.d*eye8.l-pos.y;
 const tx=(x-pos.x)/(dx||.00001),ty=(y-pos.y)/(dy||.00001);
 const rx=(w+1.35)/abs(dx||.00001),ry=(d+1.35)/abs(dy||.00001);
 if(max(0,tx-rx,ty-ry)<min(tx+rx,ty+ry,(h+1)/(eye8.d*eye8.p))){
  box8(x,y,0,w*2,d*2,.43,'#273445',0,xyz8,'#697c93');return
 }
 if(o.retail){if(kind==="mall")mall83(o);else cabin83(o);return}
 const id=o.design??({tower:3,hut:6,mill:0,control:7,terminal:3,depot:4,cafe:2}[kind]??1);
 const shop=shops8.indexOf(o.store??({hut:'ОЗЁРЫ',cafe:'КОФЕ',terminal:'ВЫЛЕТ'}[kind]||'СЕВЕР'));
 for(let j=0;j<4;j++){
  const a=j*PI*.5,u=cos(a),v=sin(a),side=j%2?w:d,len=j%2?d:w;
  const point=(k,z,off=0)=>[x+u*k-v*(side+off),y+v*k+u*(side+off),z];
  if((view.y+cs*eye8.d*eye8.l-y)*u-(view.x+ss*eye8.d*eye8.l-x)*v<side-.1)continue;
  const k=id+8*((j+(o.variant||0))%2),lum=.84+.12*abs(u);
  const rows=max(1,round(h/17)),cols=max(1,round(len/11));
  for(let i=0;i<rows;i++)for(let q=0;q<cols;q++){
   const l=-len+q*2*len/cols,r=l+2*len/cols,b=i*h/rows,t=b+h/rows;
   face8(point(l,t),point(r,t),point(r,b),point(l,b),[lum,lum,lum],5,(k%4*256+2)/2048,(floor(k/4)*256+2)/2048,252/2048,252/2048)
  }
  const beam=(k,z,width,height,depth,col,m=0)=>{
   const p=point(k,z,depth*.5);
   box8(...p,j%2?depth:width,j%2?width:depth,height,col,m)
  };
  beam(0,h-.23,len*2+.24,.29,.26,'#78879a');
  beam(0,.01,len*2,.36,.15,'#354050');
  if(h>7){
   const front=o.shops83?.find(t=>t.j===j);
   const storeHeight=front?3.96:clamp(h/rows*.218,2.4,3.8);
   beam(0,storeHeight-.15,2*len,.18,.39,'#526278');
   if(front)facade83(front);
   else if(shop>=0&&kind!=='mill'&&kind!=='depot'){
    const z=storeHeight+.94;
    face8(point(-3.1,z,.16),point(3.1,z,.16),point(3.1,z-1.11,.16),point(-3.1,z-1.11,.16),gray8,7,(522+shop%3*510)/2048,(1512+floor(shop/3)*130)/2048,496/2048,114/2048)
   }
   for(const s of [-1,1]){
    if(!front)beam(s*len*.7,0,.26,storeHeight,.28,'#58616c');
    if([1,4,5].includes(id)){
     const step=(h-3)/max(2,round(h/3.15)-1);
     for(let z=front?4.06:3.22;z<h-1.8;z+=step){
      beam(s*len*.57,z,2.95,.19,1,'#768491');
      beam(s*len*.57,z+.2,2.96,.69,1.04,'#314055');
      beam(s*len*.57,z+.89,3.05,.11,1.08,'#dfeafa')
     }
    }
   }
   if(!front)for(let n=0;n<3;n++){
    const f=sin(seconds*.21+n*7+x+y),p=point((n-1)*len*.47+f*1.35,.1,.036);
    box8(...p,.27,.25,1.16,'#202334');box8(p[0],p[1],1.26,.19,.19,.24,'#37323b')
   }
  }
 }
 if(kind==='hut'){
  for(const s of [-1,1])face8([x,y-d,h+2.7],[x+w*s,y-d,h],[x+w*s,y+d,h],[x,y+d,h+2.7],gray8,6,.002,.74,.24,.24);
  box8(x+2,y,h,1,1,3.41,'#803e2c');return
 }
 roof8(x,y,w+.1,d+.1,h+.06);
 box8(x-w*.4,y-d*.28,h,4.1,3.4,1.86,'#4e5864',0,xyz8,'#d4e4f1');
 for(let i=-1;i<2;i++)box8(x+w*.5,y+d*.46+i*1.35,h,1,.85,.67,'#67737e',0,xyz8,'#d4e0ea');
 if(kind==='mill')for(let i=-1;i<2;i++){
  const u=x+i*5;
  for(let j=0;j<5;j++)box8(u,y,h+j*2,1.45,1.45,2,j%2?'#e1e4e6':'#ac432f')
 }
}
function tree8(o){
 const {x,y,size:s,kind:k}=o;
 if(!screen8(x,y,s*11))return;
 const f=ss*(x-pos.x)+cs*(y-pos.y),side=abs(cs*(x-pos.x)-ss*(y-pos.y));
 const cut=f>0&&f<s*(horizon81()?27:15)&&side<s*2.9;
 const dist=hypot(x-view.x,y-view.y),festive=k===3&&(x===42||x===197||x===-126||x===294);
 if(cut){box8(x,y,0,.32*s,.32*s,1.19*s,'#443933');return}
 if(festive||dist<(!quality?15:quality===2?47:cpu8?20:35)){
  pine90(x,y,s,k,festive||quality&&dist<(cpu8?10:quality===2?24:17),festive);return
 }
 const h=s*(cut?1.6:10.58),w=s*(cut?1.1:3.58);
 const pair=(a,z,move)=>[x+cs*a+move,y-ss*a,z];
 const sway=air8.wind*.41*sin(seconds*2+x)+.055*cos(seconds*1.7+y);
 face8(pair(-w,h,sway),pair(w,h,sway),pair(w,-.34,0),pair(-w,-.34,0),gray8,4,(k*320+2)/2048,1026/2048,316/2048,476/2048)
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
function pedestrian8(o){
 const {x,y,h,kind,j,f}=o;
 const u=cos(j*PI/2),v=sin(j*PI/2),coat=['#ec942e','#bd3644','#2580a3','#96a1b0','#546795'][kind%5];
 const point=(a,b,z)=>[x+(u*a-v*b)*h,y+(v*a+u*b)*h,z*h];
 const stride=sin(f*PI/6)*.198,bob=abs(stride)*.3;
 const part=(x,y,z,w,d,h,c)=>box8(x,y,z,w,d,h,c,0,point);
 if(!quality||scale8(x,y)<10){
  for(const s of [-1,1])part(s*.1,s*stride,0,.15,.18,.77,'#263143');
  part(0,0,.62,.48,.35,.82,coat);part(0,0,1.44,.32,.32,.32,'#c59e87');return
 }
 const segment=(x,y,z,u,v,t,r,depth,end,col)=>{
  const ring=(i,a,b,h,size)=>point(a+size*cos(i*PI/3),b+size*depth*sin(i*PI/3),h);
  let lower=ring(0,x,y,z,r),upper=ring(0,u,v,t,end);
  for(let i=1;i<=6;i++){
   const l=ring(i,x,y,z,r),k=ring(i,u,v,t,end);
   face8(lower,l,k,upper,col);
   if(i>1&&i<6)face8(ring(0,u,v,t,end),upper,k,k,col);
   lower=l;upper=k
  }
 };
 for(let s of [-1,1]){
  const foot=s*stride;
  segment(.106*s,foot,.085,.097*s,0,.79,.078,1.04,.106,'#29394c');
  part(.106*s,foot-.045,.01,.149,.245,.114,'#1b2029');
  if(o.gesture90&&(s>0||o.gesture90.dance)){
   const a=o.gesture90,z=.857+a.arm*.813,r=-.47+.217*a.arm;
   segment(.292*s,r,z,.218*s,0,1.347+bob,.068,1,.109,coat);
   part(.29*s,r,z-.044,.127,.133,.122,'#d3a981');
   if(a.sip){part(.29,r,z,.138,.14,.196,'#c34438');part(.29,r,z+.188,.147,.147,.025,'#ede6d7')}
   continue
  }
  if(o.throw83&&s>0){
   const {lift,reach}=o.throw83;
   const z=.88+lift*.88+bob;
   segment(.31,reach,z,.21,0,1.347+bob,.085,1,.115,coat);
   part(.31,reach,z-.072,.17,.17,.16,'#282e37');
   if(lift>.06&&reach>-.37)part(.31,reach,z+.07,.159,.159,.14,'#eff7ff');
   continue
  }
  segment(.285*s,-foot,.83+bob,.21*s,0,1.347+bob,.074,1,.115,coat);
  segment(.285*s,-foot,.732+bob,.285*s,-foot,.85+bob,.049,1,.082,'#282e37')
 }
 segment(0,0,.576+bob,0,0,1.27+bob,.253,.82,.288,coat);
 segment(0,0,1.27+bob,0,0,1.423+bob,.29,.85,.155,coat);
 segment(0,0,1.372+bob,0,0,1.488+bob,.203,.98,.195,'#414858');
 segment(0,-.033,1.457+bob,0,-.035,1.681+bob,.138,1.12,.168,'#f4af8c');
 segment(0,0,1.62+bob,0,0,1.741+bob,.185,1.13,.164,kind%2?coat:'#e6dfcc');
 segment(0,0,1.741+bob,0,0,1.82+bob,.164,1.1,.087,kind%2?coat:'#e6dfcc');
 if(o.bag90){
  const tint=o.bag90===1?'#e4b761':'#e18462';
  if(o.bag90===1){
   part(0,.299,.766,.502,.396,.683,tint);
   part(0,.502,1.21,.48,.022,.053,'#fbebbc');
   part(0,.5,.882,.468,.025,.13,'#414858')
  }else{
   const hand=-stride;
   part(.319,hand,.32,.21,.38,.273,tint);
   for(const s of [-1,1])part(.322,hand+s*.081,.582,.033,.031,.174,'#e5d0ba')
  }
 }
 if(quality&&scale8(x,y)>15){
  const color=['#f0dfc0','#f19d74','#284d6b','#c83d54','#e7ba6e'][kind%5];
  segment(0,0,1.35+bob,0,0,1.437+bob,.218,1,.207,color);
  part(.136,-.225,1.068+bob,.093,.037,.339,color);
  part(0,-.189,1.493+bob,.08,.058,.063,'#ca977b');
  for(const s of [-1,1])part(.065*s,-.179,1.568+bob,.031,.031,.026,'#432f2d');
  if(kind%2)part(0,0,1.795+bob,.105,.102,.111,color)
 }
 if(air8.rain>.46&&kind%2){
  for(let n=0;n<10;n++){
   const a=n*TAU/10,b=a+TAU/10;
   face8(point(.63*cos(a),.63*sin(a),1.85),point(.63*cos(b),.63*sin(b),1.85),point(0,0,2.1),point(0,0,2.1),n%2?coat:'#27334c')
  }
 }
}
function pole8(b,signalPole){
 if(b.fall)return;
 const {x,y}=b,h=signalPole?3.5:b.size;
 box8(x,y,0,.13,.13,h,'#293348');box8(x,y,0,.24,.24,.71,'#293349');
 if(signalPole){
  const state=signal(b.i,b.j,b.axis),col=['#54f8bc','#ffcd46','#ff4534'][state];
  box8(x,y,h-.75,.56,.56,1.5,'#182130',0,xyz8,'#94a9be');
  for(let n=0;n<3;n++)box8(x,y,h+(n-1)*.434,.59,.59,.256,n===state?col:'#243140',n===state?3:0);
  halo8.push([x,y,h+(state-1)*.434,[art.green,art.yellow,art.red][state],2.65,.63])
 }else{
  const w=abs(b.ox-x),d=abs(b.oy-y);
  box8((x+b.ox)/2,(y+b.oy)/2,h-.1,.102+w,.102+d,.099,'#59647b');
  box8(b.ox,b.oy,h-.16,.44+w*.33,.45+d*.33,.19,'#394457',0,xyz8,'#bacbd6');
  if(sky.night>.04)halo8.push([b.ox,b.oy,h-.2,art['aura'+Number(b.warm)],3.5,.9,true])
 }
}
function geometry8(active,width,height,mid){
 cursor8=0;halo8.length=0;
 const corner=(s,t)=>[view.x+cs*s*width*.5+ss*(mid+height*t*.5),view.y-ss*s*width*.5+cs*(mid+height*t*.5),0];
 face8(corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1),gray8,-1,0,0,1,1);
 landscape83();scenes90();outside90();
 for(const cell of localProps(R+40))for(const o of cell){
  if(o.t===2)house8(o);
  else if(o.t===0)tree8(o);
  else if(o.t===1&&screen8(o.x,o.y,10))pole8(o,false)
 }
 localTrees(view.x,view.y,R+20,tree8);
 for(const b of outposts)house8(b);
 for(const s of signals)if(screen8(s.x,s.y,6))pole8(s,true);
 for(const b of stops)if(screen8(b.x,b.y,8)){
  const {x,y}=b;
  for(let i of [-1,1])for(let j of [-1,1])box8(x+i*.91,y+j*2.35,0,.09,.09,2.65,'#536675');
  box8(x-.9,y,.43,.09,4.7,1.94,'#475570');
  box8(x-.55,y,.47,.54,3.8,.12,'#a58169');
  box8(x,y,2.6,2.44,5.25,.25,'#53677a',0,xyz8,'#cfdeeb');
  box8(x+.98,y,2.53,.145,4.53,.087,'#ffecbd',3);
  box8(x+.06,y+2.35,.17,1.68,.083,2.23,'#26384d');
  box8(x+.06,y+2.35,.25,1.51,.091,2.05,'#c99258',3);
  for(let i=0;i<5;i++)box8(x-.14,y+2.35,1.21+i*.168,1.03-i*.094,.099,.063,'#f3d9aa',3);
  box8(x+.06,y+2.35,.38,1.37,.101,.63,'#753f3d',3);
  box8(x+.64,y+2.51,.04,.088,.088,3.54,'#425771');
  box8(x+.64,y+2.51,2.87,.77,.127,.66,'#255dc3',3);
  box8(x+.64,y+2.51,2.98,.61,.138,.42,'#e8ebee',3);
  box8(x+.64,y+2.51,3.09,.48,.151,.22,'#1f3458',3)
 }
 for(const b of decks)if(near(b.x,b.y,43))for(const s of [-1,1]){
  const y=b.y+7.82*s;
  for(let j=-27;j<=27;j+=3){
   box8(b.x+j,y,0,.14,.14,1.25,'#5b657a');
   box8(b.x+j,y,1.24,.15,.15,.12,'#ffe7c2',3)
  }
  for(const z of [.6,1.1])box8(b.x,y,z,54,.164,.1,'#59677c',0,xyz8,'#d7e5f0')
 }
 for(const o of crowd8)if(screen8(o.x,o.y,3))pedestrian8(o);
 for(const c of parked)if(screen8(c.x,c.y,6))car8(c);
 for(const c of active)if(screen8(c.x,c.y,8))car8(c);
 car8(pos);return buffer8.subarray(0,cursor8)
}
function atmosphere3D8(active){
 // Project small animated effects and legacy landmarks into the same camera.
 for(const b of outposts)if((b.kind==='play'||b.kind==='fuel')&&visible(b.x,b.y,17))drawBlock(b,1);
 for(const b of [...signals,...lamps])if(b.fall&&visible(b.x,b.y,9))fallenPole(b);
 for(const b of vents)if(visible(b.x,b.y,7))ventSteam(b);
 for(const part of parts6)if(visible(part.x,part.y,7))drawPart6(part);
 for(const c of active){custom7(c,false);livery6(c)}
 custom7(pos,true);
 const q=[];props7(q);queueLake(q);q.sort((a,b)=>a.depth-b.depth);
 for(const item of q)item.show();
 if(near(-231,545,86))for(const [x,y,i] of drums6){
  if(!visible(x,y,2))continue;
  for(let n=0;n<3;n++){local(x,y,0,.2+n*.23);disc(0,0,.41,n===1?'#bd6743':'#d4dfe8')}
 }
 if(near(-540,511,60))for(let s of [-1,1])for(let i=0;i<18;i++)pedestrian(-540+s*(29.28+sin(i*4)),475+i*3.58+sin(i+seconds*.6),1,i%5,s<0?1:3,0);
 barriers();chimney83();exhaust(active);wheelDust(active);extra7();sparks5();air6();airport();
 for(const b of billboards)board(...b);
 g.globalCompositeOperation='lighter';
 for(const [x,y,z,img,w,a,pole] of halo8){
  if(!visible(x,y,11))continue;
  flat(x,y,z);
  if(pole){
   const h=py8(x,y)-py8(x,y,z);
   sprite(img===art.aura1?art.cone1:art.cone0,0,h*.5/scale8(x,y,z),z*1.04,h/scale8(x,y,z),.32+air8.fog*.52);
   sprite(img,0,0,w*1.78,.24,.47)
  }
  sprite(img,0,0,w,w,a);if(pole)sprite(img,0,0,1.23,.67,1.6)
 }
 g.globalCompositeOperation='source-over';
 for(const p of spray){
  const t=seconds-p.t;if(t<0||t>1.3)continue;
  const s=(t*2.7+.37)*p.s;
  local(p.x+p.vx*t,p.y+p.vy*t,0,.18*t);sprite(art.puff,0,0,s,s,(1-t/1.3)*min(p.s,.4))
 }
}
