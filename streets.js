'use strict';
// Looking across the road is intentional at the two plazas. Follow mode
// aligns the camera with the car again once it starts moving.
function districtCam83(k){
 if(lens===6&&k<start10)rotateCam([0,.08,0,-.09,1.29,-pos.a][k-districtStart83])
}
for(const group of land83.values())for(const o of group){
 if(o.rock&&o.w>.8&&lane82(o.x,o.y)>10&&
  !dests.some(([,x,y])=>abs(o.x-x)<o.w+3&&abs(o.y-y)<o.d+3))
  addSolid(o.x,o.y,o.w*1.35,o.d*1.35)
}
for(const c of courts83)for(const s of [-1,1]){
 for(let n=-2;n<=2;n++){
  const [x,y]=c.pt(s*(4.1+.44*cos(n))*c.scale,n*1.56*c.scale);
  mound83(x,y,c.j%2?1.13:.79,c.j%2?.79:1.13,.53+.26*cos(n+s))
 }
 for(let n=0;n<6;n++){
  const [x,y]=c.pt(s*(7.4+rand83()*2)*c.scale,(n-2.5)*2*c.scale);
  mound83(x,y,.8+rand83()*.81,.82+rand83(),.48+rand83()*.84)
 }
}
function curbstones83(draw){
 for(const e of edges83){
  if(!near(e.x,e.y,34))continue;
  const point=(a,b,z=0)=>[e.x+(e.hor?a:b),e.y+(e.hor?b:a),z];
  if(e.gap){draw(point,-33,-13,e);draw(point,13,33,e)}
  else draw(point,-33,33,e)
 }
 if(!near(15,-83,85))return;
 for(let s of [-1,1])for(let n=-155;n< -13;n+=3){
  const pt=(a,b,z=0)=>[curve(a)+(s*6.79+b)*hypot(1,slope(a)),a,z];
  draw(pt,n,n+3,{side:s,key:n,turn:true})
 }
}
function ground83(){
 g.save();base();
 // Kerb shadows and joints are baked once per terrain tile.
 curbstones83((p,l,r,e)=>{
  const lineAlong=(u,v,b,w,col)=>{
   const a=p(u,b),c=p(v,b);line(a[0],a[1],c[0],c[1],w,col)
  };
  lineAlong(l,r,0,.61,'#172a436e');
  lineAlong(l,r,0,.32,'#84909e');
  lineAlong(l,r,e.side*.076,.17,'#d7e3ed');
  for(let n=l+.1;n<r;n+=1.55){
   const a=p(n,-.17),b=p(n,.17);line(a[0],a[1],b[0],b[1],.055,'#38495c')
  }
 });
 for(const o of centres83){
  if(!visible(o.x,o.front+11,34))continue;
  local(o.x,o.front);
  box(-25,0,50,24.6,'#a2afbf');
  box(-12,23,24,3,'#939faf');
  for(let i=0;i<11;i++)box(-25,.78*i,50,.027,'#394e6749');
  for(let j=-19;j<=19;j++)box(j*1.3,0,.032,7.8,'#35455840');
  box(-25,7.9,50,15.92,'#67798b');
  box(-10,22,20,3.8,'#67798b');
  box(-25,7.84,50,.29,'#c7d0de');
  for(let i=-6;i<=6;i++)box(i*.73,8.5,.4,6.6,'#edf1ee95');
  for(const s of [-1,1]){
   for(let j=0;j<=4;j++)box(s*(11.16+3.16*j),10.18,.117,6.12,'#e3ebefa9');
   for(let j=0;j<4;j++)box(s*(12.74+3.16*j)-1.44,10.18,2.88,.112,'#e3ebef95');
   box(s*17.48-6.3,17.4,12.6,.12,'#e7d294ba');
   for(let j=0;j<3;j++)box(s*(6+j*2.7),19.7,1.43,.13,'#fff6dc7d');
   sprite(art.shade,15*s,.53,39,7,.8)
  }
  g.globalAlpha=.16;for(let i=-2;i<2;i++)g.drawImage(art.field,i*12.47,0,12.5,23.91);
  g.globalAlpha=1
 }
 if(visible(42,210,39)){
  local(42,210);
  box(-8,-26,16,61,'#7189a746');
  for(let s of [-1,1]){
   for(let i=0;i<105;i++){
    const t=i*.533-23;
    box(s*(4.87+.82*sin(i*.158)+(i%2)*.24),t,.152,.27,'#44566c65');
    box(s*(2.47+.96*sin(i*.211)+(i%2)*.29),t,.144,.24,'#74829d61')
   }
   for(let j=0;j<4;j++)box(s*7.9-1.11,-21+j*10,2.22,4.52,'#715e5569')
  }
 }
 for(const c of courts83)if(visible(c.x,c.y,15)){
  local(c.x,c.y,c.j*PI/2);g.scale(c.scale,c.scale);
  for(let n=0;n<134;n++){
   const k=n%2?1:-1,t=n*.21;
   box(k*(5.68+1.01*sin(t)+(n%3)*.21),cos(t*1.45)*4,.16,.29,'#364c6a51')
  }
 }
 base();
 nearby83(view.x,view.y,R+10,o=>{
  if(o.broken10>seconds)return;
  if(!visible(o.x,o.y,10))return;
  sprite(art.shade,o.x+.19,o.y+.19,o.w*3.23,o.d*3.27,.63);
  if(!baking8){
   const oval=(x,y,w,d,col)=>{
    g.beginPath();g.ellipse(x,y,w,d,o.seed*.005,0,TAU);g.fillStyle=col;g.fill()
   };
   oval(o.x,o.y,o.w,o.d,o.rock?'#394453':'#849eb9');
   oval(o.x-.06,o.y-.09,o.w*.91,o.d*.88,o.rock?'#5c6878':'#bccce0');
   oval(o.x-.09,o.y-.13,o.w*(o.rock?.67:.86),o.d*(o.rock?.64:.79),'#e1ebf6')
  }
 });
 g.restore()
}
// Reuse the grain of the roof snow. A continuous normal at each ring vertex
// keeps the banks soft while the exposed stone retains sharp planes.
function driftSurface83(o,h,n){
 const {x,y,w,d,seed}=o;
 const top=[x+w*.14*sin(seed),y+d*.14*cos(seed),h,0,0,1];
 const point=(i,r,z)=>{
  const t=(i%n)*TAU/n+seed,k=.983+.064*sin(t*3+seed)+.057*cos(5*t);
  const a=cos(t),b=sin(t),q=r*k;
  const nx=h/w*r*a,ny=h/d*r*b,nz=.089+z,l=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
  return [x+q*w*a+(1-r)*(top[0]-x),y+q*d*b+(1-r)*(top[1]-y),
   h*z*(1+.07*sin(t*4+seed))-.026*r,nx*l,ny*l,nz*l]
 };
 const put=p=>{
  const z=clamp(p[2]/h,0,1);
  vertexAt8(p,p[3],p[4],p[5],[.76+.31*z,.87+.25*z,.99+.17*z],6,
   (.5+.41*(p[0]-x)/w)*.234,.739+(.5+.41*(p[1]-y)/d)*.234)
 };
 if(cursor8+n*180>buffer8.length){
  const next=new Float32Array(max(buffer8.length*2,cursor8+n*180));next.set(buffer8);buffer8=next
 }
 let a=point(0,1,0),b=point(0,.82,.49),c=point(0,.42,.887);
 for(let i=1;i<=n;i++){
  const u=point(i,1,0),v=point(i,.82,.49),t=point(i,.42,.887);
  put(a);put(u);put(v);put(a);put(v);put(b);
  put(b);put(v);put(t);put(b);put(t);put(c);
  put(c);put(t);put(top);a=u;b=v;c=t
 }
}
function bank83(o){
 const {x,y,d,w,seed,rock}=o;
 if(!screen8(x,y,max(w,d)+o.h))return;
 const dist=hypot(x-view.x,y-view.y);
 if((dist>32||!quality)&&o.h<.29)return;
 const n=dist>39||!quality?5:rock?7:10;
 // Fade high passes down if the camera is immediately behind a ridge.
 const front=(x-pos.x)*ss+(y-pos.y)*cs;
 const obscures=front>0&&front<min(eye8.d,16)&&abs((x-pos.x)*cs-(y-pos.y)*ss)<max(w,d)+1;
 const h=obscures?min(o.h,.49):o.h;
 if(!rock&&quality&&dist<44)return driftSurface83(o,h,n);
 const cap=[x+.14*w*sin(seed),y+.14*d*cos(seed),h],cold=rock?'#3e4a5a':'#93aac5';
 const point=i=>{
  const a=TAU*(i%n)/n+seed,k=.94+.085*sin(3*a+seed);
  const u=w*cos(a)*k,v=d*sin(a)*k;
  const r=rock?.81+.097*cos(a*3+seed):.72;
  return [[x+u,y+v,-.035],[x+r*u,y+r*v,h*(.46+.111*sin(3*a+seed))],
   [cap[0]+u*.49,cap[1]+v*.49,h*(.85+.065*cos(3*a))]]
 };
 let prev=point(0);
 for(let i=1;i<=n;i++){
  const p=point(i);
  face8(prev[0],p[0],p[1],prev[1],i%3?cold:rock?'#535c6b':'#9cb4cd');
  face8(prev[1],p[1],p[2],prev[2],rock?(sin(i+seed)>.23?'#8793a1':'#606d7e'):'#c5d6e7');
  face8(prev[2],p[2],cap,cap,rock?'#c3d4e5':'#e2edf7');prev=p
 }
}
function landscape83(){
 curbstones83((p,l,r,e)=>{
  const mid=p((l+r)*.5,0);
  if(!screen8(mid[0],mid[1],(r-l)*.53+1))return;
  const s=e.side*.167,h=.143;
  const a=p(l,-s,h),b=p(r,-s,h),c=p(r,s,h),d=p(l,s,h);
  face8(a,b,c,d,'#bfcdd9');
  face8(p(l,-s),p(r,-s),b,a,'#6f7a89');
  face8(p(l,s),p(r,s),c,d,'#8e98a7');
  if(quality)for(let k=l+.1;k<r;k+=1.55){
   const u=p(k,0);if(!screen8(u[0],u[1],1))continue;
   face8(p(k,-s,h+.003),p(k+.04,-s,h+.003),p(k+.04,s,h+.003),p(k,s,h+.003),'#526276')
  }
 });
 nearby83(view.x,view.y,min(R+14,78),bank83);
 market83();
 if(screen8(-368,234,3))snowman83(-368,234);
 for(const o of centres83)if(screen8(o.x,o.front+15,28)){
  for(const s of [-1,1]){
   const x=o.x+s*11.03,y=o.front+10;
   box8(x,y,0,.1,.1,2.96,'#475369');
   box8(x,y,2,1.06,.08,1.09,'#edf2f8');
   box8(x,y+.046,2.05,.96,.04,.99,'#1c5ba2');
   const p=(u,v,w,h)=>box8(x+u,y+.076,2.12+v,w,.025,h,'#edf4ff');
   p(-.184,.02,.128,.81);p(.018,.71,.44,.12);p(.018,.38,.44,.12);p(.203,.435,.115,.321)
  }
 }
 for(const b of balls83)if(screen8(b.x,b.y,1))snowball83(b)
}
function market83(){
 if(!screen8(42,207,36))return;
 if(screen8(42,225,10)){
  const p=front83(42,225,0);
  for(const s of [-1,1]){
   const x=42+s*8.15;
   box8(x,225,0,.26,.28,5.3,'#7c4835');
   box8(x,225,5.3,.46,.39,.2,'#efe9df');
   for(let j=0;j<4;j++)box8(x,225,.93+j*.84,.27,.29,.12,'#ffc98d',3);
  }
  if(horizon81()||abs(225-pos.y)>6.25||abs(pos.x-42)>6){
   box8(42,225,5.01,16.56,.31,.29,'#53302b',0,xyz8,'#e7ebed');
   box8(42,225,4.84,8.94,.37,1.42,'#4e302b',0,xyz8,'#dfecf6');
   box8(42,225,6.26,9.24,.57,.126,'#dae9f4');
   shopPanel83(p.pt,15,-4.36,4.36,.205,4.92,1.27,1);
   shopPanel83(front83(42,225,2).pt,15,-4.36,4.36,.205,4.92,1.27,1)
  }
 }
 for(let y of [195,205,215,225]){
  if(!screen8(42,y,12))continue;
  for(let s of [-1,1]){
   const x=42+s*8.15;
   box8(x,y,0,.146,.146,4.7,'#503728');
   box8(x,y,0,.43,.43,.52,'#534537',0,xyz8,'#d7e3ed')
  }
  const position=t=>[42+t*8.15,y,3.54+t*t*1.03+.086*sin(t*4+seconds*.94+y)];
  for(let j=0;j<20;j++){
   const a=position(j*.1-1),b=position((j+1)*.1-1);
   face8(a,b,[b[0],y,b[2]-.034],[a[0],y,a[2]-.034],'#46332a');
   const [x,,z]=a;
   if(j===0)continue;
   box8(x,y,z-.19,.101,.1,.132,j%4?'#ffcd79':'#fff3d4',3);
   if(j%2&&quality)halo8.push([x,y,z-.11,art.warm,1.27,.45])
  }
 }
}
const balls83=[];
function snowball83(b){
 const {x,y,z,r}=b;
 const p=[x,y,z+r],q=[x,y,z-r];
 let a=[x+r,y,z];
 for(let i=1;i<=5;i++){
  const t=i*TAU/5,c=[x+r*cos(t),y+r*sin(t),z];
  face8(a,c,p,p,'#f3faff',3);face8(c,a,q,q,'#c9dfed');a=c
 }
}
// Two staggered teams. Interpolate between actual release and impact positions
// so a moving target never drags a ball sideways midway through its flight.
function fight83(c,t){
 const players=[],balls=[];
 const at=(s,n,time)=>c.pt(c.scale*s*(5.83+.47*cos(time*1.3+n+s)),
   c.scale*(n*3.13+.61*sin(time*1.86+2.7*n+s)));
 for(let n=-1;n<=1;n++){
  const period=2.06,phase=(t+(n+1)*.73)%(period*2);
  const a=phase<period?-1:1,step=phase%period,launch=t-step+.52;
  const u=(step-.52)/1.104;
  for(const s of [-1,1]){
   const throwing=s===a,[x,y]=at(s,n,t);
   const lean=throwing?max(0,1-step*5):max(0,1-abs(u-1)*4.6);
   const arm=throwing?smooth01((step-.1)/.32)*(1-smooth01((step-.46)/.35)):0;
   const reach=throwing?arm*(.28-.97*smooth01((step-.34)/.19)):0;
   players.push({x,y,h:(.955+.041*n)*(1-.24*lean),kind:s<0?Number(n!==0):n===0?4:2,
    j:(c.j+(s<0?1:3))%4,f:floor(t*8+3*(n+1))%12,throw83:{lift:arm,reach}})
  }
  if(u<0)continue;
  const [x,y]=at(a,n,launch),[xx,yy]=at(-a,n,launch+1.104);
  if(u<=1){
   const z=1.54-.71*u+(7.05+1.11*n)*u*(1-u);
   balls.push({x:x+(xx-x)*u,y:y+(yy-y)*u,z,r:.145});
   for(let i=1;i<=3;i++){
    const v=u-.019*i;
    if(v>0)balls.push({x:x+(xx-x)*v,y:y+(yy-y)*v,
     z:1.54-.71*v+(7.05+1.11*n)*v*(1-v)+.023*sin(i*10),r:.061-i*.008})
   }
  }else if(u<1.32){
   const d=(u-1)/.32;
   for(let i=0;i<8;i++){
    const angle=i*2.39+n;
    balls.push({x:xx+d*cos(angle)*.78,y:yy+d*sin(angle)*.74,
     z:max(.023,.87+d*(.5+.179*i)-1.6*d*d),r:.077*(1-d)})
   }
  }
 }
 return {players,balls}
}
function life83(){
 balls83.length=0;g.save();
 const glow=(x,y,w,d)=>{
  local(x,y);g.globalCompositeOperation='lighter';sprite(art.warm,0,0,w,d,.38);g.globalCompositeOperation='source-over'
 };
 const f=floor(seconds*9)%12;
 if(!baking8&&visible(-368,234,3)){
  flat(-368,234);
  disc(0,-.52,.62,'#dbe7ef');disc(0,-1.27,.46,'#dbe7ef');
  disc(0,-1.83,.354,'#f3f5f6');box(-.37,-1.63,.74,.114,'#a72f3c');
  box(-.34,-2.16,.68,.13,'#32465b');box(-.236,-2.38,.472,.31,'#32465b');
  disc(-.123,-1.87,.045,'#253447');disc(.123,-1.87,.045,'#253447');disc(0,-1.76,.066,'#ed8337')
 }
 for(const h of huts83){
  if(!visible(h.x,h.y,10))continue;
  const [x,y]=h.pt(0,2.38);glow(x,y,9,9);
  for(let k=0;k<3;k++){
   const [x,y]=h.pt(k===2?-1.35+.32*sin(seconds+h.id):.47*k,2.68+k*.84+.14*cos(seconds+k));
   pedestrian(x,y,1-.051*k,(k+h.id)%5,h.j,0)
  }
 }
 for(const o of centres83){
  if(!visible(o.x,o.front,34))continue;
  for(let j=-2;j<=2;j++)glow(o.x+j*10,o.front+1.35,13,10);
  for(let i=0;i<12;i++){
   const t=(seconds*.973+i*8)%96;
   pedestrian(o.x+24-abs(t-48),o.front+4.8+.51*(i%3)+sin(i*4.3),.91+.036*(i%4),i%5,t<48?1:3,f,i%2?2:1)
  }
  for(let k=0;k<4;k++){
   const u=(seconds*1.19/TAU+k)%4,d=abs(u-2),s=u<2?-1:1;
   pedestrian(o.x+s*(.55+d*.53),o.front+1.2+d*5.31,1,k,s<0?0:2,f,2)
  }
 }
 if(visible(42,211,38)){
  for(let k=0;k<10;k++){
   const t=(seconds*1.16+9*k)%88;
   pedestrian(42+(k%2?1:-1)*(3.45+.73*sin(k+seconds*.46)),190+abs(t-44),.92+.03*(k%4),k%5,t<44?0:2,f,k%3?2:1)
  }
 }
 for(const c of courts83)if(visible(c.x,c.y,15)){
  const fight=fight83(c,seconds);
  for(const p of fight.players){
   const i=crowd8.length;
   pedestrian(p.x,p.y,p.h,p.kind,p.j,p.f);
   if(baking8&&crowd8.length>i)crowd8[i].throw83=p.throw83
  }
  for(const b of fight.balls){
   if(b.r>.1){local(b.x,b.y);sprite(art.shade,0,0,.69,.66,.54)}
   if(baking8){if(quality||b.r>.05)balls83.push(b)}
   else{flat(b.x,b.y,b.z);disc(0,0,b.r*1.28,'#7186a4');disc(0,-b.r*.32,b.r,'#f7fcff')}
  }
 }
 g.restore()
}
function chimney83(){
 if(!project8&&visible(42,225,12)&&abs(pos.y-225)>6.25){
  for(const s of [-1,1])prism(42+s*8.15,225,.26,.28,5.31,'#633d2c','#d9eafb');
  strut(33.8,225,5.11,50.2,225,5.11,.16,'#5b3326');
  signFlat83(front83(42,225,cs<0?2:0),15,9,.21,4.91,1.29,true)
 }
 for(const o of huts83)if(visible(o.x,o.y,5)&&o.id!==11){
  const [x,y]=o.pt(-1.39,-.93);
  smoke(x,y,4.35)
 }
}
function snowman83(x,y){
 const roundPart=(z,w,h,c)=>{
  const pt=(i,j)=>{
   const a=TAU*i/10,b=PI*(j/6-.5);
   return [x+w*cos(b)*cos(a),y+w*cos(b)*sin(a),z+h*sin(b)]
  };
  for(let j=0;j<6;j++)for(let i=0;i<10;i++){
   const a=pt(i,j),b=pt(i+1,j),d=pt(i+1,j+1),e=pt(i,j+1);
   if(j===0)face8(b,d,e,e,c);
   else face8(a,b,d,e,c)
  }
 };
 roundPart(.52,.67,.67,'#d3e2ef');roundPart(1.25,.49,.5,'#e0eaf4');
 roundPart(1.91,.37,.37,'#e9f4f9');
 roundPart(1.63,.42,.107,'#b73149');
 box8(-.23+x,y+.423,1.19,.146,.11,.46,'#b73149');
 box8(x,y,2.16,.8,.76,.116,'#283548');
 box8(x,y,2.25,.52,.52,.322,'#253445',0,xyz8,'#d7eaf4');
 box8(x,y+.43,1.82,.094,.36,.105,'#f88b29');
 for(let s of [-1,1]){
  box8(x+s*.146,y+.33,1.92,.074,.073,.086,'#222c35');
  box8(x+s*.648,y,1.37,.58,.087,.078,'#5d4031');
  box8(x+s*.934,y,1.39,.082,.084,.286,'#5d4031');
  box8(x+s*.934,y,1.6,.18,.162,.213,'#b73149')
 }
 for(let k=0;k<3;k++)box8(x,y+.48,1.05+k*.182,.074,.073,.08,'#293748')
}
