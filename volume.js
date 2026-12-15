'use strict';
// World-space solids for narrow rods, tapered limbs and cables.
function rod90(a,b,w,c,mode=0,end=w){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
 const l=hypot(dx,dy),d=hypot(l,dz)||1;
 const u=l?dy/l:1,v=l?-dx/l:0;
 const ring=(p,r,s,t)=>[p[0]+r*(s*u+t*v*dz/d),p[1]+r*(s*v-t*u*dz/d),p[2]+r*t*l/d];
 let A=ring(a,w,1,1),B=ring(b,end,1,1);
 for(let k=0;k<4;k++){
  const s=k===1||k===0?-1:1,t=k===1||k===2?-1:1;
  const C=ring(a,w,s,t),D=ring(b,end,s,t);face8(A,C,D,B,c,mode);A=C;B=D
 }
}
function orb90(x,y,z,w,d,h,c,n=7,m=0){
 const pt=(i,k)=>[x+w*cos(i*TAU/n)*(k?.74:.97),y+d*sin(i*TAU/n)*(k?.74:.97),z+h*(k?.628:-.21)];
 const cap=[x,y,z+h],low=[x,y,z-h];
 let a=pt(0,0),b=pt(0,1);
 for(let i=1;i<=n;i++){
  const u=pt(i,0),v=pt(i,1);
  face8(a,u,v,b,c,m);face8(b,v,cap,cap,c,m);face8(u,a,low,low,c,m);
  a=u;b=v
 }
}
// Whorls of snow-laden boughs, fixed in the world as the camera turns.
function pine90(x,y,s,k,detail,festive=false){
 const seed=x*.523+y*1.1,t=seconds*.87+seed;
 const wind=.125*air8.wind*sin(t),layers=detail?7:5,branches=detail?10:7;
 const stem='#453e3b',deep=['#16332f','#142d32','#1c393d','#13342f','#203039'][k%5];
 box8(x,y,0,.346*s,.341*s,s*4.8,stem);
 for(let j=0;j<layers;j++){
  const f=j/(layers-1),radius=(2.72-1.91*f)*s,z=s*(1.62+6.42*f);
  const a=seed+j*2.399;
  const point=(m,r,h)=>{
   const q=a+TAU*m/branches;
   return [x+cos(q)*r*radius+wind*f,y+sin(q)*r*radius,z+s*h]
  };
  const top=point(0,0,2.14),center=point(0,0,-.04);
  const root=i=>point(i,.59+.091*cos((i%branches)*41+j),.24+.17*cos((i%branches)*9+j));
  let left=root(0);
  for(let i=0;i<branches;i++){
   const h=.143*sin(i*19.8+seed+j),color=(i+2*j)%3?'#dce6ee':'#a7c2d6';
   const right=root(i+1),tip=point(i+.47,.85+.141*cos(i*4+j),h-.15);
   const upper=point(i+.48,.87+.11*cos(i*4+j),h+.094);
   const middle=point(i+.49,.5,h+.88);
   // Upper facets catch light. The dark lower edge remains visible under snow.
   face8(left,tip,right,center,deep);
   if(detail){
    face8(left,tip,upper,upper,deep);
    face8(upper,tip,right,right,deep);
    face8(left,upper,middle,middle,color);
    face8(middle,upper,right,right,color);
    face8(left,middle,top,top,i%3?color:'#6e909f');
    face8(middle,right,top,top,i%2?color:'#66838d')
   }else face8(left,tip,right,top,color);
   if(festive&&i%2===0){
    const bulb=(i+j)%3?'#ffcd72':'#f74437';
    orb90(...tip,.105,.105,.13,bulb,4,3);
    halo8.push([...tip,art.warm,1.58,.48+.14*cos(t*2+i)])
   }
   left=right
  }
 }
 if(festive){
  const z=10.4*s;
  for(let j=0;j<2;j++)for(let n=0;n<10;n++){
   const point=i=>{
    const a=PI*i/5,r=i%2?.38:.93;
    return [x+(j?0:r*sin(a)),y+(j?r*sin(a):0),z+r*cos(a)]
   };
   face8(point(n),point(n+1),[x,y,z],[x,y,z],'#ffd482',3)
  }
  halo8.push([x,y,z,art.warm,4,.86])
 }
}
const animals90=[],plaza90=stalls7.map(([x,y],i)=>({...front83(x,y,x<197?3:1),id:[10,0,8,9][i%4]}));
function animal90(o){
 const {x,y,dir,fur,deer}=o;
 const size=deer?1.64:1,t=o.phase??seconds*13;
 const p=(a,b,z)=>deer?[x-b*size,y+a*size,z*size]:[x-a*dir,y-b*dir,z];
 const tan=deer?'#996442':fur;
 const orb=(a,b,z,w,d,h,c)=>orb90(...p(a,b,z),size*(deer?d:w),size*(deer?w:d),size*h,c,6);
 const leg=deer?.59:.39,bob=.029*cos(t*2);
 orb(0,0,leg+bob,.183,.406,.171,tan);
 for(const side of [-1,1])for(const end of [-1,1]){
  const n=side*end*sin(t)*.116;
  rod90(p(side*.103,.24*end,leg+bob),p(side*.118,.24*end+n,.026),.043*size,tan,0,.026*size)
 }
 const neck=leg+(deer?.29:.141)+bob;
 rod90(p(0,-.256,leg),p(0,-.372,neck),.097*size,tan);
 orb(0,-.393,neck,.159,.162,.148,tan);
 orb(0,-.527,neck-.036,.097,.097,.078,'#322827');
 for(let s of [-1,1]){
  rod90(p(.083*s,-.391,neck+.085),p(.14*s,-.359,neck+.221),.05*size,'#563f35',0,.014);
  if(deer)rod90(p(.105*s,-.363,neck+.11),p(.195*s,-.214,neck+.407),.021,'#a78059')
 }
 if(!deer){
  rod90(p(0,.29,leg+.03),p(.13*cos(t),.592,.657),.042,tan,0,.023);
  rod90(p(0,-.276,leg+.16),[o.ownerX,o.ownerY,.964],.0125,'#c79864')
 }
}
function camp90(x,y){
 for(let j=0;j<9;j++){
  const a=j*TAU/9,t=seconds*7+j;
  box8(x+.68*cos(a),y+.68*sin(a),.02,.261,.245,.224,'#63544d',0,xyz8,'#92837b');
  rod90([x+.283*cos(a),y+.283*sin(a),.139],[x+.138*sin(t),y+.101*cos(t),.98+.29*sin(t*.71)],.138,j%2?'#ff7431':'#ffc45c',3,.015)
 }
 for(const s of [-1,1])rod90([x-.57,y+s*.3,.19],[x+.57,y-s*.3,.32],.094,'#5c3223');
 halo8.push([x,y,.69,art.warm,4.7,.92+.21*sin(seconds*7)])
}
function shore90(){
 for(const o of guests){
  if(!screen8(o.x,o.y,3))continue;
  const dance=o.role==='dance',sip=o.role==='toast';
  const t=seconds+o.id*.21,k=sin(t*12);
  const x=o.x+(dance?.18*k:.046*sin(t*3)),y=o.y,h=1+(dance?.054*cos(t*12):.017*cos(t*3));
  const arm=dance?.91+.31*k:sip?.46+.33*sin(t*2):.28+.167*cos(t*2);
  pedestrian8({x,y,h,kind:o.id%5,j:1+o.a*2/PI,f:dance?floor(t*8)%12:0,gesture90:{arm,sip,dance}})
 }
 for(const [x,y] of fires)if(screen8(x,y,4))camp90(x,y);
 const [x,y]=dj;
 if(screen8(x,y,4)){
  box8(x,y,.04,2.42,.74,1,'#1c253a',0,xyz8,'#7793ad');
  for(const s of [-1,1]){
   const u=x+1.66*s;
   box8(u,y,.02,.78,.74,1.65,'#131d29');
   for(const z of [.48,1.15]){
    orb90(u,y-.38,z,.296,.057,.296,s>0?'#84c1ec':'#d25377',8,3);
    orb90(u,y-.435,z,.217+.028*sin(seconds*11),.037,.233,'#192535')
   }
   orb90(x+.61*s,y,1.07,.258,.25,.034,'#151c25')
  }
 }
}
function transit90(c,p){
 const door=!c.wreck&&c.wait>seconds?smooth01(min(c.wait-seconds,seconds+3.8-c.wait)*2.56):0;
 for(const j of [-3.1,.86]){
  box8(1.278,j,.427,.054,1.44,2.18,'#1d222b',0,p);
  for(const s of [-1,1]){
   const v=j+s*(.352+door*.649);
   box8(1.32,v,.434,.073,.68,2.12,'#708392',0,p);
   box8(1.36,v,1.03,.024,.565,1.345,'#1b2b35',2,p);
   box8(1.372,v+s*.25,1.09,.025,.053,1.21,'#ffd44a',0,p)
  }
  if(door>.25)for(let k=0;k<2;k++)box8(1.36+.19*k,j,.34-k*.12,.25,1.21,.06,'#d7ad56',0,p)
 }
}
function scenes90(){
 for(const o of animals90)if(screen8(o.x,o.y,2))animal90(o);
 if(near(-231,590,44))shore90();
 if(near(197,-520,47)){
  pine90(197,-520,1.16,3,true,true);
  for(const h of plaza90)if(screen8(h.x,h.y,5))cabin83(h);
  for(let i=0;i<27;i++){
   const a=i*2.39+seconds*(i%2?.13:-.09),x=197+(6+i%5)*cos(a),y=-520+12*sin(a);
   if(screen8(x,y,2))pedestrian8({x,y,h:1,kind:i%5,j:i%4,f:floor(seconds*8+i)%12})
  }
 }
 if(near(-540,-546,51)){
  camp90(-548,-547);
  for(let i=0;i<9;i++){
   const a=i*2.4,x=-548+2.35*cos(a),y=-547+2.35*sin(a);
   if(screen8(x,y,3))pedestrian8({x,y,h:1,kind:i%5,j:3+a*2/PI,f:0})
  }
 }
 if(view.x< -650)for(let j=0;j<14;j++){
  const y=-614+j*91,u=(seconds+9*j+2)%36;
  for(let n=0;n<3;n++){
   const k=u-n*.7,x=westPass(y)+(k-3.5)*5.6;
   if(k>=0&&k<=7&&screen8(x,y+1.67*n,3))animal90({x,y:y+1.67*n,phase:k*13,deer:true})
  }
 }
}
