'use strict';
let turbo5=false,charge5=1,cool5=0;
const shards5=[],runners5=[],rubber5=[];
pos.spin=0;
function hud5(){
 $('reserve').firstChild.style.transform='scaleX('+charge5+')'
}
// Let the struck vehicle leave its lane. Only return it to traffic out of view.
const wrecks=new Map();
function restoreVehicle(c,initial){
 Object.assign(c,initial,{wreck:false,nextDent:0,damage:0,dent:0,spin:0,vx:0,vy:0});
 wrecks.delete(c)
}
function clearWrecks(){for(const [c,initial] of wrecks)restoreVehicle(c,initial)}
function stepWrecks(dt){
 for(const [c,initial] of wrecks){
  if(hypot(c.x-pos.x,c.y-pos.y)>155&&hypot(initial.x-pos.x,initial.y-pos.y)>155){
   restoreVehicle(c,initial);continue
  }
  if(!c.v&&!c.spin)continue;
  c.x+=dt*c.vx;c.y+=dt*c.vy;c.a+=dt*c.spin;curbs(c);
  const speed=hypot(c.vx,c.vy),drag=max(0,1-dt*(1.55+2.25/(speed+.01)));
  c.vx*=drag;c.vy*=drag;c.v=speed*drag;c.spin*=exp(-dt*1.65);
  if(abs(c.spin)<.018)c.spin=0
 }
}
function crash5(p,c,nx,ny,v,impulse,lever,inertia,contactIndex){
 if(!c.wreck){
  wrecks.set(c,{...c});c.wreck=true;c.braking=true;c.blink=2;
  c.vx=sin(c.a)*(c.v||0);c.vy=-cos(c.a)*(c.v||0);c.spin=0
 }
 c.vx-=nx*impulse;c.vy-=ny*impulse;
 c.spin=clamp(c.spin-lever*impulse*inertia,-5.7,5.7);
 c.v=hypot(c.vx,c.vy);
 p.spin=clamp(p.spin+contactIndex*(sin(p.a)*ny+cos(p.a)*nx)*impulse*.065,-1.7,1.7);
 if(v<2.6||seconds<(c.nextDent||0))return;
 c.nextDent=seconds+.16;
 const loss=min(1,((v-2.6)/21)**1.22)*(c.bus?.57:1);
 c.damage=min(1,(c.damage||0)+loss);hit6(p,c,v,nx,ny);
 const a=atan2(nx,-ny)-c.a;
 c.dent=atan2(sin(a),cos(a));
 const x=p.x+sin(p.a)*contactIndex*1.37-nx,y=p.y-cos(p.a)*contactIndex*1.37-ny;
 for(let i=0;i<min(26,v);i++)shards5.push({x,y,z:.65,vx:nx*2+rand(-4,4),vy:ny*2+rand(-4,4),vz:rand(1,5),t:seconds,col:['#b8d7e5','#263344','#f9b565'][i%3]})
}
function body5(c,img,x,y,w,h,alpha){
 if(!c.damage)return sprite(img,x,y,w,h,alpha);
 const a=c.a+yaw+c.dent,b=atan2(-pitch*cos(a),sin(a)),k=.25*c.damage;
 g.save();g.rotate(b);g.translate(-k*1.72,0);g.scale(1-k,1);g.rotate(-b);
 sprite(img,x,y,w,h,alpha);g.restore()
}
function carExtras(c){
 const {x,y,a}=c;
 if(c.special==='patrol'){
  local(x,y,a,1.56);box(-.77,-.16,1.54,.32,'#172339');
  for(let n of [-1,1]){
   const f=.5+.5*n*sin(seconds*7.5);
   box(n*.39-.33,-.135,.66,.27,n>0?'#e6534c':'#3990f6');
   g.globalCompositeOperation='lighter';sprite(n>0?art.red:art.blue,n*.44,0,3.9,3.9,.45+f);g.globalCompositeOperation='source-over'
  }
  local(x,y,a,1.03);box(-.78,-1.99,1.56,.36,'#3465a1')
 }
 if(c.special==='racer'){
  local(x,y,a,1.04);box(-1.09,1.91,2.18,.24,'#0e1520');box(-1.09,1.9,2.18,.06,'#96a4b5');
  for(let s of [-1,1])box(s*.25-.08,-2,.16,.71,'#e3ddd9')
 }
 if(c.damage>.04){
  const u=sin(c.dent)*.78,v=-cos(c.dent)*1.48;
  local(x,y,a,1.07);
  for(let i=0;i<9;i++){
   let r=(.15+i%3*.15)*Math.sqrt(c.damage);
   line(u,v,u+r*sin(i*2.4),v+r*cos(i*2.4),.047,i%3?'#1a2636':'#95b0c1')
  }
  if(c.damage>.32){
   local(x,y,a,1.33);
   const f=v<0?-1:1;
   for(let j=0;j<7;j++){
    const dx=.45*cos(j*2.39),dy=.28*sin(j*2.39);
    line(u*.32,f*.85,u*.32+dx,f*.85+dy,.023,'#b3cad3b9')
   }
  }
  if(c.damage>.49)smoke(x+sin(a)*1.6,y-cos(a)*1.6,1)
 }
}
function routePoint5(c,d){
 const path=c.circuit5,L=path[path.length-1].d;d=(d%L+L)%L;
 let i=0,j=path.length-1;
 while(j-i>1){let k=(i+j)>>1;if(path[k].d>d)j=k;else i=k}
 const a=path[i],b=path[j],u=(d-a.d)/(b.d-a.d);
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,a:atan2(b.x-a.x,a.y-b.y)}
}
for(const [x,y,w,h] of [[0,0,84,84],[-168,84,84,84],[252,-168,84,84],[84,0,84,84],[-252,-168,84,168],[168,168,168,84],[-336,0,168,84],[252,-336,84,168],[-168,-336,168,168]]){
 const path=smoothLoop(circuit([[x-2,y-2],[x-2,y+h+2],[x+w+2,y+h+2],[x+w+2,y-2],[x-2,y-2]]));
 for(let k=0;k<3;k++){
  const c=newService(k===2?'patrol':'racer',0,0,0,[3,2,1][k]);
  c.circuit5=path;c.progress=30-k*19;c.v=11;c.group=k;
  Object.assign(c,routePoint5(c,c.progress));runners5.push(c)
 }
}
for(const c of runners5)c.convoy=runners5.filter(other=>other.circuit5===c.circuit5);
function action5(dt){
 cool5=max(0,cool5-dt);turbo5=engine&&fuel7>0&&held.boost&&!held.back&&!cool5&&!cruise;
 charge5=clamp(charge5+dt*(turbo5?-.25:.105),0,1);
 if(!charge5)cool5=3;
 stepWrecks(dt);
 if(!cruise)pos.a+=pos.spin*dt;pos.spin*=exp(-dt*4);
 for(const c of runners5){
  if(c.wreck)continue;
  const d=c.progress,from=routePoint5(c,d-4),to=routePoint5(c,d+5);
  const turn=sin(to.a-from.a),cop=c.group===2;
  const L=c.circuit5[c.circuit5.length-1].d;let gap=100;
  for(const other of c.convoy)if(other!==c&&!other.wreck)gap=min(gap,((other.progress-c.progress)%L+L)%L);
  const burst=!cop&&((seconds+abs(c.circuit5[0].x)*.31)%42)<13;
  const target=min(max(0,(gap-6)*1.5),avoidPlayer(c),(cop?15.7:burst?24:16.5+sin(seconds*.71+c.group))*(1-.39*abs(turn))*(1-.33*(c.damage||0)));
  c.braking=target<c.v-.9;c.v+=clamp(target-c.v,-13*dt,4*dt);
  c.progress+=dt*c.v;
  const next=routePoint5(c,c.progress);
  c.racing=cop?0:turn*clamp(c.v*.08,0,1);

  c.x=next.x;c.y=next.y;c.a=atan2(to.x-from.x,from.y-to.y)+c.racing*.65;
  if(abs(c.racing)>.12&&near(c.x,c.y,90)&&c.v>4&&seconds>=(c.mark||0)){
   c.mark=seconds+.052;
   rubber5.push([c.x,c.y,c.a,seconds])
  }
 }
 while(rubber5.length&&seconds-rubber5[0][3]>4)rubber5.shift();
 for(let i=shards5.length-1;i>=0;i--){
  const s=shards5[i];if(seconds-s.t>2){shards5.splice(i,1);continue}
  s.x+=dt*s.vx;s.y+=dt*s.vy;s.z+=dt*s.vz;s.vz-=dt*12;
  if(s.z<0){s.z=0;s.vz*=-.38;s.vx*=.48;s.vy*=.48}
 }
}
function raceTracks(){
 for(let [x,y,a,t] of rubber5){
  let age=seconds-t;if(age<0||!visible(x,y,5))continue;
  local(x,y,a);for(let n of [-.8,.8]){
   g.globalAlpha=clamp(.65-age*.16,0,1);box(n,1.08,.22,1.13,'#0e1624');g.globalAlpha=1;
   if(age<.64)sprite(art.puff,n,1.5,1+age*3,1+age*2,.4-age*.61)
  }
 }
}
function riverLife(){
 if(abs(view.x-126)>R+31||abs(view.y)>R+423)return;
 g.save();base();g.beginPath();let y0=-420;
 for(const i of bridges){
  const y=i*84;if(y-8.5>y0)g.rect(99,y0,54,y-8.5-y0);y0=y+8.5
 }
 g.clip();
 for(let i=0;i<56;i++){
  const boat5=i%4===0,t=seconds*(boat5?4.8:1.55),y=(i*15+t+8)%840-420;
  const x=boat5?133+sin(i*13)*4:108+i*17.81%39+sin(seconds*.57+i)*1.3;
  if(!visible(x,y,10)||abs(x-114)<5&&abs(y-67)<9)continue;
  local(x,y);sprite(art.shade,0,0,boat5?4:2,boat5?8:2,.77);
  for(let n of [-1,1])for(let j=0;j<3;j++){
   const k=(j+seconds*1.72%1)*.34,s=boat5?2.45:.61;
   line(n*s*(.37+k*.61),-s*k*2,n*s*(.57+k*.61),-s*(k*2+.4),.093,'#94bcd353')
  }
  if(boat5){
   g.beginPath();for(let p of [[-1.09,-2.36],[1.09,-2.36],[1.1,.89],[.72,2.1],[0,2.9],[-.72,2.1],[-1.1,.89]])g.lineTo(...p);
   g.fillStyle='#74879b';g.fill();box(-.91,-2.19,1.82,3.54,'#2c4157');
   prism(x,y,1.49,1.98,.85,'#1c344b','#b2b9c3',.15);box(-.69,-.8,1.38,.29,'#ad5339');
   disc(.56,.74,.1,'#b3edcc');disc(-.56,.74,.1,'#ff8366');
   g.globalCompositeOperation='lighter';sprite(art.warm,0,.81,4,4,.63);g.globalCompositeOperation='source-over'
  }else{
   const a=seconds*.21+i;
   for(let j=0;j<5;j++){
    local(x,y,a,.11*j+.055*sin(i+seconds*2));
    box(-.6,-.6,1.2,1.2,j===4?'#bd8957':'#6d4d3a')
   }
   for(let n of [-1,1]){
    box(n*.47-.046,-.6,.092,1.2,'#67442b');line(-.43,-n*.48,.43,n*.48,.12,'#825631')
   }
  }
 }
 g.restore()
}
const gatherings5=[[10.3,41],[-143,129],[278,-129],[39,25],[91,70],[-92,-157],[161,99]];
function festival(){
 for(let o of parks)if(o.winter&&visible(o.x,o.y,24)){
  for(let i=0;i<16;i++){
   const r=7.1+i%4*2+.36*sin(seconds+i),a=seconds*(.49-.061*(i%4))+i*2.045;
   const x=o.x+r*cos(a),y=o.y+r*sin(a);
   local(x,y,a+PI);for(let n of [-1,1])line(n*.14,0,n*.17,1.82,.043,'#cfeeff69');
   pedestrian(x,y,i%5===1?.79:1.04,i%5,(round(a/(PI*.5))+2)%4,floor(seconds*5+i)%12)
  }
 }
 for(const [x,y] of gatherings5)if(visible(x,y,6)){
  for(let i=0;i<3;i++)pedestrian(x+1.62+i*.72,y+.43*cos(i*4),i===1?.84:1.06,i+1,3,0);
  prism(x,y,.41,.42,.33,'#903923','#bc9860')
 }
}
function sparks5(){
 for(const s of shards5)if(visible(s.x,s.y,2)&&seconds>=s.t){
  flat(s.x,s.y,s.z);g.rotate(s.vz*2);box(-.07,-.04,.17,.086,s.col)
 }
 if(sky.night<.27)return;
 for(let [x,y] of gatherings5){
  if(!visible(x,y,28))continue;
  const time=seconds+abs(x*3+y*2),phase=time%7.5;
  for(let burst=0;burst<2;burst++){
   const u=phase-burst*1.43;
   if(u<0||u>2.66)continue;
   const h=10.4+burst*3,n=burst?1:-1;
   if(u<1){
    const t=max(0,u-.14);
    strut(x+n*t,y,t*h,x+n*u,y,u*h,.068,'#f3bf85');flat(x+n*u,y,h*u);
    sprite(art.yellow,0,0,1.3,1.3,.74);continue
   }
   const t=u-1,f=1-exp(-t*1.7),v=(1-t/1.66)*sky.night;
   const col=['#f8c083','#92cfea','#fa8b80','#a7dfca'][(floor(time/7.5)+burst)%4];
   for(let i=0;i<44;i++){
    const a=2.4*i,z=i/22-1,r=5.6*Math.sqrt(1-z*z),dx=r*cos(a),dy=r*sin(a);
    const xx=x+n+dx*f,yy=y+dy*f,zz=h+z*6*f-t*t*2.64;
    g.globalAlpha=v*.72;strut(xx-dx*.09,yy-dy*.09,zz-z*.52+t*.4,xx,yy,zz,.052,col);
    flat(xx,yy,zz);disc(0,0,.083,col);g.globalAlpha=1
   }
  }
 }
}

// Flush cast-iron covers. Vapour is sorted with the street furniture and vehicles.
const vents=[];
for(let i=-5;i<=5;i++)for(let j=-5;j<5;j++){
 const seed=abs(i*47+j*113);
 const y=j*84+38+12*sin(seed),x=i*84+(i===0?curve(y):0)+(seed%2?1:-1)*3.54;
 vents.push({x,y,seed});
 if(i===1||i===5||j===-1&&(i===0||i===-1))continue;
 vents.push({x:i*84+43+13*cos(seed),y:j*84+(seed%2?3.5:-3.5),seed:seed+21})
}
function drawCovers(){
 for(const {x,y,seed} of vents){
  if(!visible(x,y,2))continue;
  local(x,y,seed);
  disc(0,0,.62,'#131c27a6');disc(0,0,.54,'#727f8a');disc(0,0,.5,'#101722');
  disc(0,0,.44,sky.sun>.5?'#424a50':'#283039');
  for(let i=-3;i<=3;i++){
   let l=Math.sqrt(.163-i*i*.011);
   line(-l,i*.105,l,i*.105,.042,'#141a22');
   line(-l,i*.105+.026,l,i*.105+.026,.015,'#9b9e9c')
  }
  for(const s of [-1,1])disc(s*.31,0,.063,'#070d17')
 }
}
function ventSteam({x,y,seed}){
 const t=seconds,wind=.55+storm*2.7+.29*sin(t*.63+seed);
 const intensity=(.7+.24*sin(t*1.52+seed)+.09*sin(t*3.1))*(1-.18*sky.sun);
 for(let i=0;i<20;i++){
  const age=(t*.41+i/20+seed*.017)%1;
  const phase=t*1.8-4*age+seed+i*3.81;
  const dx=age*age*wind+.31*sin(phase)*(age+.23);
  const dy=cos(phase*.82)*(.09+age*.49);
  const w=(.74+age*2.91)*(1+.17*sin(phase));
  flat(x+dx,y+dy,.11+age*(3.52+.44*cos(phase)));
  sprite(art.puff,0,0,w,w*1.31,intensity*(1-age)**1.25*.48)
 }
}
