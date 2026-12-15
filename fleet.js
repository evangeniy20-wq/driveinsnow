'use strict';
// Stable colours and silhouettes. They survive traffic updates and accidents.
const enamel90=['#30659d','#5f282f','#c6d1de','#aaa69a','#557176','#e58b39','#364255','#9b4143','#dad7cb','#344f44','#6e6f8e','#2b3240','#6997b5','#ae963f','#928592','#c44728'];
let previewing90=false;
for(const pool of [cars,parked,service]){
 pool.forEach((c,k)=>{
  if(c.bus||c.special&&!['road','meet','racer'].includes(c.special))return;
  const h=(k*367+(c.id??41)*31+floor(abs(c.x*2+c.y*13)))%997;
  c.type90=(c.special==='racer'?[1,5,6,7,9,11]:[0,2,6,8,7,3,10,0,4,6,1,7,11,2,9,10,3])[h%(c.special==='racer'?6:17)];
  c.hue90=enamel90[(h*19+k*7)%enamel90.length];
  c.half=profiles82[c.type90][0]
 })
}
let cover90=.17;
function parkSnow90(c){return clamp(cover90*(.91+.22*cos(c.x))+.53*air8.depth,0,1)}
function frost90(p,i,k){
 if(k<.032)return;
 const [L,B,T,H,nose,a,b]=profiles82[i],w=B-.28,y=(a+b)*.5;
 const depth=(b-a)*.49;
 box8(0,y,H+.022,2*w*(.59+.4*k),depth*1.95,.016+.092*k,'#afc4db',0,p,'#e1ebf3');
 if(k>.39)box8(0,(nose-L)/2,T+.054,B*1.48,(nose+L)*.78,.057*k,'#bdcfdf',0,p,'#d9e4ed')
}
function accent90(p,i,B,paint,lod=false){
 const [L,,T,H,nose,a,b]=profiles82[i],black='#17212b',steel='#aebdcc';
 const box=(x,y,z,w,d,h,c,m=0)=>box8(x,y,z,w,d,h,c,m,p);
 if(i===6){
  box(0,(a+b)*.5,H+.029,1.34,b-a-.06,.029,black,1);
  box(0,b+.1,H,.0+1.62,.31,.078,black);
  for(const s of [-1,1])box(s*.783,L,.59,.131,.086,.36,'#ff5537',3)
 }else if(i===7){
  box(0,.27,H+.022,1.126,.95,.031,black,2);
  box(0,L+.047,T-.177,1.74,.06,.062,'#ff3e34',3);
  box(0,-L-.03,.337,.83,.082,.401,black);
  if(!lod)for(let k=-4;k<=4;k++)box(.083*k,-L-.078,.35,.024,.021,.371,steel,1)
 }else if(i===8){
  box(0,.59,H+.094,1.71,2.4,.103,black);
  for(const s of [-1,1]){
   box(.71*s,.59,H+.179,.11,2.4,.11,steel);
   box(s*(B+.034),.0,.243,.16,2.04,.113,black);
   box(s*.81,L+.03,.52,.139,.04,.47,'#ee3631',3)
  }
  box(0,-.619,H+.131,1.29,.135,.133,'#ffefcc',3);
  box(0,.381,H+.192,1.12,1.27,.271,'#574d40');
  for(const x of [-.339,.339])box(x,.381,H+.457,.073,1.29,.023,black);
  if(!lod){
   const q=(t,r,d)=>p(r*cos(t),L+d,1.11+r*sin(t));
   for(let j=0;j<16;j++){
    const u=j*PI/8,v=u+PI/8;
    face8(q(u,.432,.021),q(v,.432,.021),q(v,.432,.277),q(u,.432,.277),black);
    face8(q(u,.432,.277),q(v,.432,.277),q(v,0,.277),q(u,0,.277),black);
    face8(q(u,.283,.28),q(v,.283,.28),q(v,0,.28),q(u,0,.28),paint,1)
   }
  }
 }else if(i===9){
  box(0,.0,H+.019,1.43,.731,.031,black,2);
  for(const s of [-1,1]){
   box(s*B,.673,.428,.035,.48,.252,black);
   box(s*.72,L-.21,T+.036,.055,.15,.23,black)
  }
  box(0,L-.187,T+.247,2.05,.252,.04,black,1);
  for(let n=0;n<6;n++)box(0,1.282+n*.113,T+.056,1.17,.071,.033,black)
 }else if(i===10){
  for(const s of [-1,1]){
   box(s*(B-.166),1.25,T+.029,.059,.093,H-T-.039,black);
   box(s*B,1.02,T-.122,.026,1.52,.05,steel);
   box(s*.84,L+.068,.64,.105,.044,.74,'#e43b22',3)
  }
  box(0,1.16,H+.077,.96,1.42,.235,'#374653',1)
 }else if(i===11){
  for(const s of [-1,1]){
   box(.244*s,(a+b)*.5,H+.028,.263,b-a,.014,'#dfd2b2');
   box(.244*s,-1.59,T+.042,.263,1.366,.017,'#dfd2b2');
   box(.244*s,1.94,T+.06,.263,.93,.018,'#dfd2b2');
   for(let j=0;j<3;j++)box(s*(.446+j*.149),L+.083,.639,.081,.05,.203,'#ee392a',3)
  }
  box(0,-1.49,T+.066,.696,.584,.108,black,1);
  for(const s of [-1,1])box(0,s*L,.302,1.87,.184,.131,steel,1)
 }
}
function trim90(p,i,B,c,paint,f,hero){
 accent90(p,i,B,paint);
 if(!hero)return;
 const [L,,T,H,nose,a,b]=profiles82[i];
 const box=(x,y,z,w,d,h,c,m=0)=>box8(x,y,z,w,d,h,c,m,p);
 // Cabin inside the open driver window. The wheel follows actual steering.
 if(!f.glass){
  const u=-.394,v=nose+.691,r=T+(H-T)*.496;
  for(let s of [-1,1]){
   box(.42*s,v+.24,T-.03,.49,.156,(H-T)*.612,'#202334');
   box(.42*s,v+.231,r+.021,.25,.13,.115,'#151826')
  }
  box(u,v,T-.074,.428,.295,r-T+.06,'#484757');
  const ball=(x,y,z,w,h,col)=>{
   for(let k=0;k<8;k++){
    const ring=(j,d,t)=>p(x+w*d*cos(j*PI/4),y+w*d*sin(j*PI/4),z+h*t);
    face8(ring(k,.84,0),ring(k+1,.84,0),ring(k+1,1,.69),ring(k,1,.69),col);
    face8(ring(k,1,.69),ring(k+1,1,.69),ring(k+1,.094,1),ring(k,.094,1),'#2d2731')
   }
  };
  ball(u,v,r-.024,.129,min(.278,(H-T)*.446),'#d59975');
  const w=(t,k)=>p(u+k*cos(t),v-.35-.053*sin(t),T+.07+k*sin(t));
  for(let n=0;n<16;n++){
   const l=PI*n/8,t=l+PI/8;
   face8(w(l,.176),w(t,.176),w(t,.148),w(l,.148),'#141927')
  }
  for(const s of [-1,1]){
   const t=(s===1?.37:PI-.37)+pos.steer*1.37;
   const [x,y,z]=w(t,.166);
   box8(x,y,z,.082,.09,.069,'#e3ac85');
   const j=pos.steer*1.37;
   face8(w(j,.015*s),w(j,.158*s),w(j+.28,.166*s),w(j+.28,.022*s),'#a6b0bd')
  }
 }
 if(!previewing90&&dirt7>.04){
  for(const s of [-1,1])for(let n=0;n<16;n++){
   const y=.876*sin(n*15.25),h=dirt7*(.064+.23*(.48+.52*cos(19*n)));
   box(s*(B+.012),y,.223,.026,.057+.138*dirt7,h,n%2?'#584c42':'#72665c')
  }
 }
}
// A less expensive shell for traffic beyond the detailed wheel and trim range.
function commuter90(c,i,p,paint,lit,brake,flash){
 const [L,B,T,H,nose,a,b,back,r]=profiles82[i],trim='#172434';
 const simple=!previewing90&&(scale8(c.x,c.y)<9||!quality);
 const box=(x,y,z,w,d,h,v,m=0)=>box8(x,y,z,w,d,h,v,m,p);
 const ring=(y,w,z)=>[p(-w,y,z),p(w,y,z)];
 const bridge=(u,v,col,m=1)=>face8(u[0],u[1],v[1],v[0],col,m);
 const top=[[-L,B-.12,T-.16],[nose,B-.077,T],[a,B-.198,H],[b,B-.193,H],[back,B-.072,T],[L,B-.11,T-.046]];
 let previous;
 for(let j=0;j<6;j++){
  const [y,w,z]=top[j],v=ring(y,w,z);
  if(previous)bridge(previous,v,j===2||j===4?'#213650':paint,j===2||j===4?2:1);
  previous=v
 }
 for(const s of [-1,1]){
  const end=s<0?T-.16:T-.046;
  face8(p(-B+.11,s*L,.218),p(B-.11,s*L,.218),p(B-.11,s*L,end),p(-B+.11,s*L,end),paint,1);
  const x=s*B;
  const panel=(a,b,c,d,col,mode=1)=>face8(a,b,c,d,col,mode);
  const shoulder=(y,z,k)=>p(s*(B-k),y,z);
  const left=shoulder(nose,T,.077),right=shoulder(back,T,.072);
  panel(left,shoulder(a,H,.198),shoulder(b,H,.193),right,'#263348',2);
  const A=p(x,-L+.259,T-.13),D=p(x,L-.238,T-.07);
  panel(A,left,right,D,paint);
  panel(A,D,p(x,L-.238,.223),p(x,-L+.259,.223),paint);
  for(const e of [-1,1]){
   const l=shoulder(e*L,e<0?T-.16:T-.046,.11);
   const v=e<0?A:D;
   panel(l,v,[v[0],v[1],.223],[l[0],l[1],.218],paint);
   if(e<0)panel(l,A,left,left,paint);else panel(l,D,right,right,paint);
   const y=e*L*.61;
   if(simple)box(x*.923,y,0,.22,.71,r*1.72,trim);
   else{
    const w=(n,r0,d)=>p(x+s*d,y+cos(n*PI/5)*r0,r+sin(n*PI/5)*r0);
    for(let n=0;n<10;n++){
     face8(w(n,r,.024),w(n+1,r,.024),w(n+1,0,.024),w(n,0,.024),'#101824');
     face8(w(n,r*.68,.03),w(n+1,r*.68,.03),w(n+1,0,.03),w(n,0,.03),n%2?'#616b77':'#a2acb7',1)
    }
   }
  }
  if(!simple){
   box(x*.996,nose+.22,T+.036,.212,.151,.093,paint);
   panel(p(x*.927,-.07,T),p(x*.927,.053,T),p(x*.823,.053,H),p(x*.823,-.07,H),trim)
  }
  const blink=flash&&(c.blink===s||c.blink===2);
  const head=blink?'#ffaa23':lit?'#fff5cd':'#8c9fa7',rear=blink?'#ffac1c':lit?brake?'#ff6548':'#f52b28':'#852634';
  box(.61*s,-L,T-.34,.428,.062,.133,head,lit?3:1);
  box(.61*s,L,T-.253,.422,.06,.143,rear,lit?3:1);
  if(lit&&!simple){
   const front=cos(c.a+yaw)<0;
   halo8.push([...p(s*.61,front?-L:L,T-.237),front?art.light:art.red,1.58,brake?.74:.53])
  }
 }
 if(!simple)accent90(p,i,B,paint,true);
 if(c.park)frost90(p,i,parkSnow90(c))
}
// Orthographic garage turntable. Draw the same tuning, rims and silhouette
// as on the road, without requiring a second GPU context.
const trafficTiles90=new Map(),templates90=new Map();
function trafficTile90(c,idx){
 if(c.type90==null)return paintCar(idx,(c.color||0)%5);
 const key=[idx,c.type90,c.hue90].join('/');
 if(!trafficTiles90.has(key)){
  if(trafficTiles90.size>=96)trafficTiles90.delete(trafficTiles90.keys().next().value);
  trafficTiles90.set(key,preview90(c.type90,idx*TAU/100,false,c.hue90))
 }
 return trafficTiles90.get(key)
}
function preview90(i,angle,large,tint){
 const width=large?756:tint?128:192,height=large?322:width;
 const frame=document.createElement('canvas');frame.width=width;frame.height=height;
 const ctx=frame.getContext('2d'),im=ctx.createImageData(width,height),pixels=im.data;
 const ca=cos(angle),sa=sin(angle),s=large?126:width/6.4,pp=large?.302:.60,ll=Math.sqrt(1-pp*pp);
 const zbuf=new Float32Array(width*height).fill(-100);
 const f=fleet[i],paint=i===5&&!f.paint?'#cbd7e9':palette[f.paint][1];
 const checkpoint=cursor8,lights=halo8.length,oldModel=model;
 const coord=(x,y,z)=>[x,y,z+(tint?0:f.clearance-1)*.059];
 if(large){
  const bg=ctx.createLinearGradient(0,0,0,height);bg.addColorStop(0,'#1a2e47');bg.addColorStop(.52,'#304967');bg.addColorStop(1,'#0c182b');
  ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
  ctx.strokeStyle='#b8d7f51c';ctx.lineWidth=1;
  for(let k=0;k<6;k++){
   ctx.beginPath();ctx.ellipse(378,234,330+k*13,68+7*k,0,0,TAU);ctx.stroke()
  }
  ctx.drawImage(art.shade,24,129,700,199);
  if(f.neon)ctx.drawImage(neon7(f),62,126,644,192)
 }
 try{
  previewing90=true;model=i;
  const key=tint?i+'/'+tint:i+'/'+JSON.stringify(f);
  let a=!large&&templates90.get(key);
  if(!a){
   if(tint)commuter90({},i,coord,tint,true,false,false);
   else coach82(coord,i,paint,f,true,false,false,pos);
   a=buffer8.slice(checkpoint,cursor8);
   if(!large){
    if(templates90.size>=32)templates90.delete(templates90.keys().next().value);
    templates90.set(key,a)
   }
  }
  const project=k=>{
   const x=a[k],y=a[k+1],z=a[k+2],d=x*sa+y*ca;
   return [width*.5+s*(ca*x-sa*y),(large?243:height*.594)+s*(pp*d-ll*z),ll*d+pp*z]
  };
  for(let k=0;k<a.length;k+=36){
   const [x,y,z]=project(k),[u,v,w]=project(k+12),[m,n,o]=project(k+24);
   const area=(u-x)*(n-y)-(v-y)*(m-x);if(abs(area)<.001)continue;
   const lx=max(0,Math.ceil(min(x,u,m))),rx=min(width-1,floor(max(x,u,m)));
   const ly=max(0,Math.ceil(min(y,v,n))),ry=min(height-1,floor(max(y,v,n)));
   const mode=a[k+11],normal=a[k+3]*.26-a[k+4]*.42+a[k+5]*.86;
   const glint=mode===1?.14*abs(normal)**5:mode===2?.087:0,light=mode===3?1:mode===2?.76:.59+.65*abs(normal);
   const r=(a[k+6]*light+glint)*255,b=(a[k+8]*light+glint*1.52)*255,green=(a[k+7]*light+glint*1.22)*255;
   for(let j=ly;j<=ry;j++)for(let q=lx;q<=rx;q++){
    const t=((q-x)*(n-y)-(j-y)*(m-x))/area,h=((u-x)*(j-y)-(v-y)*(q-x))/area;
    if(t<-.00001||h<-.00001||t+h>1.00001)continue;
    const d=z+(w-z)*t+(o-z)*h,idx=j*width+q;
    if(d<zbuf[idx])continue;
    zbuf[idx]=d;pixels[idx*4]=r;pixels[idx*4+1]=green;pixels[idx*4+2]=b;pixels[idx*4+3]=255
   }
  }
  const layer=document.createElement('canvas');layer.width=width;layer.height=height;
  layer.getContext('2d').putImageData(im,0,0);ctx.drawImage(layer,0,0);
  return frame
 }finally{model=oldModel;cursor8=checkpoint;halo8.length=lights;previewing90=false}
}
