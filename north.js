'use strict';
// Rules for free driving. Pursuits are opt-in, independent of the patrol routes.
const susp6={z:0,v:0},parts6=[],route6=[],patrol6=[];
let pixelCap6=2,slow6=0,wet6=0,combo6=0,banked6=0,chain6=0,driftTime6=0,best6=0,heat6=0,quiet6=0,arrest6=0,hot6=false,distance6=0,cd6=0,accident6=0;
try{hot6=localStorage.getItem('sever.chase')==='yes';best6=Number(localStorage.getItem('sever.best'))||0}catch{}
function hotLabel6(){
 $('hot').textContent='Погони · '+(hot6?'вкл':'выкл');$('hot').setAttribute('aria-pressed',String(hot6))
}
hotLabel6();
$('hot').onclick=()=>{hot6=!hot6;hotLabel6();calm6();try{if(!demo81)localStorage.setItem('sever.chase',hot6?'yes':'no')}catch{}};
$('special6').onclick=()=>{
 if($('special6').textContent==='В центр')return spotPage(false);
 suburbs=false;$('mapPage').textContent='За город →';$('special6').textContent='В центр';
 Array.from($('spots').querySelectorAll('button')).forEach((b,i)=>b.hidden=i<15||i>20)
};
$('hide6').onclick=()=>{$('switches').hidden=true;document.body.classList.toggle('bare6')};
addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat&&!paused&&!studioMode&&!e.ctrlKey&&!e.metaKey)$('hide6').click()});
addEventListener('pointerdown',()=>document.body.classList.remove('bare6'),true);
function optimise6(dt){
 if(studioMode||seconds<3)return;
 slow6=clamp(slow6+(dt>.039?dt:-dt*.6),0,4);
 if(slow6>3.7&&dpr>1.08){pixelCap6=max(1,dpr*.82);slow6=0;resize()}
}
$('quality').addEventListener('click',()=>{pixelCap6=2;slow6=0;resize()});
function follow6(dt){
 if(lens!==4||touches.size||manualUntil>seconds||abs(pos.speed)<1.2)return;
 const desired=-pos.a+.17*sin(seconds*.28)+.08*pos.steer;
 const delta=atan2(sin(desired-yaw),cos(desired-yaw));
 rotateCam(yaw+clamp(delta,-.83,.83)*(1-exp(-dt*2.35)))
}
function onLake6(x,y){return hypot((x+231)/93,(y-545)/77)<1}
function roadSlip6(){
 if(onLake6(pos.x,pos.y))return .91;
 if(max(abs(pos.x),abs(pos.y))>420)return .11;
 const {v,h}=road(pos.x,pos.y);
 return min(v,h)>6.4?.4:wet6*.16
}
function bank6(){
 if(combo6>15){
  const value=round(combo6);
  if(value>best6){best6=value;try{if(!demo81)localStorage.setItem('sever.best',String(best6))}catch{}}
  banked6+=value;announce('Дрифт  +'+value+'   ·   Рекорд '+best6)
 }
 combo6=chain6=driftTime6=0
}
function hud6(){
 const text6=[];
 if(heat6>.01)text6.push('★'.repeat(Math.ceil(heat6))+'☆'.repeat(5-Math.ceil(heat6))+'   '+(arrest6>.2?'Перехват':quiet6>3?'Уход от погони':'Розыск'));
 if(combo6>2)text6.push('ДРИФТ   '+round(combo6)+'   ×'+(1+floor(chain6/2)));
 const el=$('score6');el.hidden=!text6.length;el.textContent=text6.join('\n')
}
function unit6(type){
 const c=newService(type,0,0,0,1);c.dispatch6=true;c.active=false;return c
}
for(let i=0;i<3;i++)patrol6.push(unit6('patrol'));
const medic6=unit6('medic');
function calm6(){
 heat6=arrest6=quiet6=0;
 for(const c of patrol6)if(!c.wreck)c.active=false
}
function reset6(){
 calm6();parts6.length=route6.length=0;medic6.active=false;accident6=0;
 combo6=chain6=driftTime6=distance6=cd6=susp6.v=susp6.z=0;
 if(seconds===0)banked6=0
}
function location6(d){
 let i=0,j=route6.length-1;
 while(j-i>1){let k=(i+j)>>1;if(route6[k].d>d)j=k;else i=k}
 const a=route6[i],b=route6[j],f=clamp((d-a.d)/max(.001,b.d-a.d),0,1);
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,a:atan2(b.x-a.x,a.y-b.y)}
}
function chase6(dt,speed,sliding){
 if(!hot6||cruise){if(heat6)calm6();route6.length=distance6=0;return}
 const lastPoint=route6.at(-1),delta=lastPoint?hypot(pos.x-lastPoint.x,pos.y-lastPoint.y):0;
 if(!lastPoint||delta>.85){distance6+=delta;route6.push({x:pos.x,y:pos.y,d:distance6})}
 while(route6.length>2&&route6[1].d<distance6-290)route6.shift();
 cd6=max(0,cd6-dt);
 const track=onLake6(pos.x,pos.y)||hypot(pos.x+540,pos.y-514)<57;
 const offence=!track&&!cd6&&(speed>23.6||sliding);
 if(offence){quiet6=0;heat6=min(5,heat6+dt*(speed>32?.83:.44))}else quiet6+=dt;
 if(!heat6)return;
 let close=Infinity;
 for(let i=0;i<patrol6.length;i++){
  const c=patrol6[i];if(c.wreck)continue;
  if(!c.active){
   if(heat6<i*1.65||distance6<29+i*18||route6.length<2)continue;
   c.d6=distance6-28-i*18;c.active=true;c.v=16
  }
  const gap=max(0,distance6-c.d6-5.8-i*6.6);
  c.v+=clamp(min(22+heat6*3.2,gap*1.1+speed*.97)-c.v,-14*dt,6*dt);
  c.d6+=min(gap,c.v*dt);
  const a=location6(c.d6),b=location6(c.d6+3);
  c.x=a.x;c.y=a.y;c.a=atan2(b.x-a.x,a.y-b.y);c.braking=gap<4;
  close=min(close,hypot(pos.x-c.x,pos.y-c.y));
  if(distance6-c.d6>180){c.active=false;heat6=max(0,heat6-1.6)}
 }
 if(quiet6>5||track||close>95&&quiet6>1.5)heat6=max(0,heat6-dt*(track||close>50?1.4:.55));
 arrest6=close<8.5&&speed<1.6?arrest6+dt:0;
 if(arrest6>=3||heat6<=0||quiet6>13){
  const caught=arrest6>=3;calm6();cd6=6;announce(caught?'Патруль остановил вас':'Погоня окончена')
 }
}
function hit6(p,c,v,nx,ny){
 if(p===pos){
  if(v>5)bank6();
  if(hot6&&!cd6&&v>5&&!onLake6(pos.x,pos.y)&&hypot(pos.x+540,pos.y-510)>57){heat6=min(5,heat6+min(2,v*.1));quiet6=0}
  if(v>10&&!medic6.active&&!medic6.wreck&&max(abs(c.x),abs(c.y))<410){
   const q=road(c.x,c.y),h=q.h<q.v;
   if(min(q.v,q.h)<5&&abs(c.x)>36&&abs(c.x-126)>49){
    const s=(h?c.x:c.y)>0?1:-1;
    Object.assign(medic6,{active:true,x:h?c.x-47*s:q.i*84+2*s,y:h?q.j*84+2*s:c.y+47*s,a:h?s*PI/2:s>0?0:PI,v:0,run:39,wait:0});
    accident6=seconds+1.6
   }
  }
 }
 if(v>8&&parts6.length<65){
  for(let i=0;i<(v>17?3:1);i++)parts6.push({x:c.x+nx*1.5,y:c.y+ny*1.5,z:.7,a:c.a,t:seconds,type:i,vx:rand(-4,4)-nx*3,vy:rand(-4,4)-ny*3,vz:rand(2,5)})
 }
}
function debris6(dt){
 for(let i=parts6.length-1;i>=0;i--){
  const p=parts6[i];if(seconds-p.t>13){parts6.splice(i,1);continue}
  p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz;p.vz-=10*dt;
  p.a+=dt*(p.vx+p.vy);
  if(p.z<=0){p.z=0;p.vz*=-.34;p.vx*=.83;p.vy*=.83}
 }
 for(const [w] of wrecks){
  if(w.v<3.2)continue;
  for(const c of [parked,cars,service])for(const q of c){
   if(q===w||q.wreck||q.active===false||q.hidden||abs(q.x-w.x)>5||abs(q.y-w.y)>5)continue;
   const dx=w.x-q.x,dy=w.y-q.y,d=hypot(dx,dy);
   if(d<.05)continue;
   const nx=dx/d,ny=dy/d;
   if(d>2.05+1.3*(abs(nx*sin(q.a)-ny*cos(q.a))+abs(nx*sin(w.a)-ny*cos(w.a))))continue;
   const v=-(nx*w.vx+ny*w.vy);
   if(v<3.1)continue;
   crash5(w,q,nx,ny,v,v*.6,sin(q.a)*ny+cos(q.a)*nx,.43,0);
   w.vx+=nx*v*.6;w.vy+=ny*v*.6;w.v=hypot(w.vx,w.vy)
  }
 }
}
function northStep(dt){
 const speed=hypot(pos.vx,pos.vy),sliding=drift>.27&&pos.slip>1.5&&speed>4;
 if(sliding){chain6=min(8,chain6+dt);combo6+=dt*pos.slip*speed*1.5*(1+floor(chain6/2));driftTime6=1.6}
 else if(combo6&&(driftTime6-=dt)<0)bank6();
 const rough=(sin(pos.x*2.13)+cos(pos.y*3.2))*.016*(1+roadSlip6());
 const k=[60,94,152][fleet[model].suspension];
 susp6.v+=dt*(k*(rough*min(speed*.12,1)-susp6.z)-Math.sqrt(k)*1.13*susp6.v);susp6.z+=susp6.v*dt;
 wet6+=(max(air8.rain,storm*.42)-wet6)*dt*.39;
 chase6(dt,speed,sliding);debris6(dt);meet6(dt);
 const m=medic6;
 if(m.active&&!m.wreck&&seconds>=accident6){
  m.v=min(13,m.run*1.8,avoidPlayer(m));m.x+=sin(m.a)*m.v*dt;m.y-=cos(m.a)*m.v*dt;m.run-=m.v*dt;
  if(m.run<.4){m.v=0;m.wait+=dt;if(m.wait>16&&!visible(m.x,m.y,12))m.active=false}
 }
}
// Recreational ice track, industrial works and drift yard. Static surfaces live in the tile cache.
const zoneTiles6=new Map();
function zone6(key,x,y,w,h,paint){
 if(!zoneTiles6.has(key)){
  const scale=key==='lake'?7:9;
  const tile=surface(w*scale,h*scale,c=>{
   const live=g;g=c;
   c.setTransform(scale,0,0,scale,-x*scale,-y*scale);
   try{paint()}finally{g=live}
  });
  zoneTiles6.set(key,tile)
 }
 base();g.drawImage(zoneTiles6.get(key),x,y,w,h)
}
function districts6(){
 base();
 if(near(-231,550,132)){
  for(let n=0;n<6;n++)g.drawImage(art.road,-240,532+22*n,18,22.07);
  zone6("lake",-327,465,192,160,()=>{
  g.save();g.beginPath();g.ellipse(-231,545,93,77,0,0,TAU);g.clip();
  for(let x=-325;x<-137;x+=48)for(let y=467;y<624;y+=48)g.drawImage(art.ice,x,y,48.05,48.05);
  box(-326,466,190,160,'#8dc6df3d');
  for(let l=0;l<32;l++){
   const a=l*2.39,x=-231+74*sin(l*7.66),y=545+62*cos(l*3.23);
   for(let j=0;j<12;j++){
    const u=j*.083,t=u+.083;
    line(x+u*18*cos(a)+.21*sin(j*6),y+u*18*sin(a),x+t*18*cos(a)+.21*sin((j+1)*6),y+t*18*sin(a),.058,'#def7ff77')
   }
  }
  g.translate(-231,545);
  for(let j=0;j<16;j++){
   g.beginPath();g.ellipse(0,0,44+j*.53,29+j*.35,.05*sin(j*7),0,TAU);
   g.lineWidth=.21;g.strokeStyle='#132b4a38';g.stroke()
  }
  g.restore();
  });local(-231,577);
  for(let i=0;i<2;i++)for(let j=0;j<16;j++)box(i*.54,j*.54-4.32,.54,.54,(i+j)%2?'#cedfe6':'#304355')
 }
 if(near(-540,512,151)){
  base();for(let j=0;j<7;j++)g.drawImage(art.road,-549,344+j*22,18,22.12);
  zone6('club',-580,458,80,115,()=>{box(-580,458,80,113,'#616e80');
  for(let n=0;n<5;n++)for(let j=0;j<5;j++)g.drawImage(art.pave,-580+n*16,458+j*23,16.04,23.04);
  box(-580,458,80,115,'#1c243a8e');
  for(let s of [-1,1])for(let n=0;n<16;n++)box(-540+s*35-3,475+n*4.4,6,.12,'#ffe7aa');
  g.translate(-540,511);
  for(let n=0;n<37;n++){
   g.beginPath();g.ellipse(sin(n)*3,cos(n)*3,12+n*.25,16+n*.29,n*.31,0,TAU);
   g.strokeStyle='#141e3159';g.lineWidth=.22;g.stroke()
  }
  g.font='900 5px Arial';g.fillStyle='#efe4c2b8';g.textAlign='center';g.fillText('С Е В Е Р   /   06',0,35)})
 }
 if(near(551,402,139)){
  base();
  for(const x of [430,570]){
   box(x,351,106,100,'#556278');
   for(let n=0;n<5;n++)g.drawImage(art.road,x+43,340+n*22,18,22.17);
   for(let k=0;k<15;k++)box(x+7*k,393,3,.23,'#f5ca7a')
  }
  for(const x of [470,610]){
   local(x,403,-PI/2);for(let n=-2;n<3;n++)g.drawImage(art.road,-9,n*22-2,18,22.11)
  }
  base()
 }
}
function industrial6(o,alpha){
 const {x,y,w,d,h}=o,plant=o.kind==='mill',s=Math.sign(cs)||1;
 g.save();g.globalAlpha=alpha;
 prism(x,y,w,d,h,plant?'#69443c':'#334555','#8fa0b0');
 for(let i=-1;i<=1;i++)prism(x+i*w*.29,y,3.8,4,1.3,'#354050','#bbc4cb',h);
 for(let side of [0,1]){
  const L=side?w:d;
  if(side)wall(x,y+s*d*.5,h,1,0);else wall(x+(Math.sign(ss)||1)*w*.5,y,h,0,1);
  box(-L/2,0,L,.32,'#ccd5d9');box(-L/2,h-1.6,L,1.6,'#253449');
  for(let k=-L/2+1;k<L/2-2;k+=3){
   box(k-.37,.32,.28,h-.32,'#19243388');
   box(k,1.65,2.38,2.37,sky.sun<.5&&sin(k*99+x)>.05?'#c78950':'#243750');
   for(let n of [.76,1.5])box(k+n,1.65,.085,2.37,'#273445');
   box(k,2.8,2.38,.12,'#233047')
  }
  for(let k=-L/2+4;k<L/2-3;k+=9){
   box(k-2.7,h-4.3,5.4,4.3,'#142234');
   for(let n=0;n<9;n++)box(k-2.45,h-4+n*.45,4.9,.39,'#445166')
  }
 }
 if(plant){
  for(let dx of [-6,6]){
   const top=h+12+(x%3)*1.6;
   strut(x+dx,y,h,x+dx,y,top,2.05,'#8b4d43');
   for(let z=h+2;z<top-2;z+=4.5)strut(x+dx,y,z,x+dx,y,z+1.6,2.08,'#b2b7c2');
   local(x+dx,y,0,top);disc(0,0,1.04,'#242f39');
   if(alpha>.74)smoke(x+dx,y,top)
  }
 }
 g.restore()
}
const drums6=[],meetCars6=[];
for(let n=0;n<36;n++){
 let a=n*TAU/36;
 if(abs(cos(a))>.09)drums6.push([-231+cos(a)*42,545+sin(a)*26,n],[-231+cos(a)*56,545+sin(a)*39,n])
}
for(let n=0;n<6;n++){
 const c=unit6('racer');c.color=[2,3,1,0,3,2][n];c.active=true;c.phase6=n*PI-(n>=4?.49:0);
 c.y=n<2?511:545;c.x=n<2?-540:-231;meetCars6.push(c)
}
for(const side of [-1,1])for(let i=0;i<10;i++){
 const c=unit6('meet');c.active=true;c.color=(i+(side>0?1:0))%5;c.x=-540+side*35;c.y=477.2+4.4*i;c.a=-side*1.35;
}
function meet6(dt){
 for(let i=0;i<meetCars6.length;i++){
  const c=meetCars6[i];if(c.wreck)continue;
  const ice=i>=2,a=c.phase6,r=ice?48:18,s=ice?32:22;
  const speed=ice?.38:.66;
  c.phase6+=dt*speed;c.x=(ice?-231:-540)+r*cos(a);c.y=(ice?545:511)+s*sin(a);
  const stopped=hypot(pos.vx,pos.vy)<1.5,nearby=hypot(c.x-pos.x,c.y-pos.y);
  if(stopped&&nearby<10){
   const lane=(r*cos(a)*(pos.x-c.x)+s*sin(a)*(pos.y-c.y)>0?-1:1)*3.65*smooth01((10-nearby)/6);
   c.x+=lane*cos(a);c.y+=lane*sin(a)
  }
  c.v=hypot(r*sin(a),s*cos(a))*speed;
  c.a=atan2(-r*sin(a),-s*cos(a))+.57+.16*sin(a*3);c.racing=.73;
  if(near(c.x,c.y,45)&&seconds>=(c.mark||0)){
   c.mark=seconds+.062;rubber5.push([c.x,c.y,c.a,seconds])
  }
 }
}
function map6(ctx,full){
 ctx.beginPath();ctx.ellipse(-231,545,93,77,0,0,TAU);ctx.fillStyle='#437e99';ctx.fill();
 ctx.fillStyle='#50647b';ctx.fillRect(-580,458,80,115);
 ctx.fillRect(-548,338,16,120);ctx.fillRect(-239,622,16,48);
 ctx.fillRect(426,395,237,16);ctx.fillRect(475,338,16,65);ctx.fillRect(615,338,16,65);
 for(const [x,y,u,v] of [[197,-672,197,-520],[-540,-336,-540,-545],[-775,-500,-730,-500],[612,-166,672,-166]]){
  ctx.strokeStyle='#637e96';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 for(const c of patrol6)if(c.active&&!c.wreck){
  ctx.fillStyle='#ed6b76';ctx.beginPath();ctx.arc(c.x,c.y,full?14:4,0,TAU);ctx.fill()
 }
}
function livery6(c){
 if(c.special==='medic'){
  local(c.x,c.y,c.a,1.55);
  box(-.74,-.76,1.48,1.56,'#cbd7dc');box(-.15,-.52,.3,1.06,'#cc4248');box(-.52,-.14,1.04,.3,'#cc4248');
  box(-.69,-.87,1.38,.21,'#2b83d8');
  g.globalCompositeOperation='lighter';sprite(art.blue,.42*sin(seconds*6),-.93,4,3,.8);g.globalCompositeOperation='source-over'
 }
}
function drawPart6(p){
 if(seconds<p.t)return;
 local(p.x,p.y,p.a,p.z);sprite(art.shadow,0,0,2,1.15,.85);
 if(!p.type){box(-.96,-.13,1.92,.26,'#2d384a');box(-.89,-.11,1.78,.057,'#8593a1')}
 else if(p.type===1){disc(0,0,.37,'#0e1724');disc(0,0,.22,'#697687');disc(0,0,.13,'#28313d')}
 else{box(-.77,-.56,1.54,1.12,'#4c586e');box(-.75,-.53,1.49,.062,'#9babb4')}
}
function frost6(c){
 if(c.wreck)return;
 const t=min(.79,.12+storm*.43+seconds*.0016);
 local(c.x,c.y,c.a,1.47);sprite(art.fog,0,.08,2.25,2.73,t);
 local(c.x,c.y,c.a,.94);sprite(art.fog,0,-1.61,1.99,1.44,t*.75)
}
function street6(active){
 winterScenes6();
 if(near(-231,545,86))for(const [x,y,i] of drums6){
  if(!visible(x,y,3))continue;
  local(x,y);disc(0,0,.49,'#212a3b');
  for(let n=0;n<3;n++){local(x,y,0,.2+n*.23);disc(0,0,.41,n===1?'#bd6743':'#d4dfe8')}
  if(i%3===0){g.globalCompositeOperation='lighter';sprite(art.warm,0,0,3.3,3.3,.51);g.globalCompositeOperation='source-over'}
 }
 if(near(-540,511,60)){
  for(let s of [-1,1])for(let i=0;i<18;i++){
   let x=-540+s*(29.28+sin(i*4)),y=475+i*3.58+sin(i+seconds*.6);
   pedestrian(x,y,1,i%5,s<0?1:3,0);
   if(i%4===0){
    local(x+s*4,y);
    g.globalCompositeOperation='lighter';sprite(s<0?art.red:art.blue,0,0,9,10,.5);g.globalCompositeOperation='source-over'
   }
  }
 }
 for(const c of [pos,...active]){
  if(c.bus||!visible(c.x,c.y,6))continue;
  const icy=onLake6(c.x,c.y);
  if(!icy&&!quality&&wet6<.09)continue;
  flat(c.x,c.y);g.save();g.scale(1,-.46);g.translate(0,-1.35);
  const idx=(round((c.a+yaw)*100/TAU)%100+100)%100;
  const pic=c===pos?frameCar(idx,model):paintCar(idx,c.color);
  sprite(pic,0,-.52,6.35,6.35,icy?.33:.08+.14*wet6);g.restore()
 }
}
function air6(){
 tunnel6();
 if(!quality)return;
 const valley=abs(view.x-126)<56||onLake6(view.x,view.y)||abs(view.x+752)<74;
 if(valley){
  for(let i=0;i<15;i++){
   const x=view.x+((i*93.7+seconds*1.8)%136)-68,y=view.y+37*cos(i*83+seconds*.017);
   flat(x,y,.8+sin(i*55)*.72);sprite(art.fog,0,0,37,5+i%6,.087+storm*.064)
  }
 }
}
let audio6;
function soundInit6(noise){
 const alarm=audio.createOscillator(),level=audio.createGain(),pan=audio.createStereoPanner?.()||audio.createGain();
 alarm.type='sine';level.gain.value=0;alarm.connect(level);level.connect(pan);pan.connect(gain);alarm.start();
 const echo=audio.createDelay(),amount=audio.createGain();echo.delayTime.value=.138;amount.gain.value=0;rpm.connect(echo);echo.connect(amount);amount.connect(gain);
 audio6={alarm,level,pan,amount,water:noise(690),crunch:noise(3600)}
}
function sound6(t){
 if(!audio6)return;
 const {alarm,level,pan,amount,water,crunch}=audio6;
 let closest=63,side=0;
 for(const c of [medic6,...patrol6]){
  if(!c.active||c.wreck)continue;
  const dx=c.x-pos.x,dy=c.y-pos.y,d=hypot(dx,dy);
  if(d<closest){closest=d;side=clamp((dx*cs-dy*ss)/19,-1,1)}
 }
 const set=(p,v)=>p.setTargetAtTime(v,t,.095);
 set(alarm.frequency,675+178*sin(seconds*4.2));set(level.gain,.09*(1-closest/63)**2);
 if(pan.pan)set(pan.pan,side);
 set(water.gain,max(0,1-abs(pos.x-126)/41)*.116);
 set(crunch.gain,min(abs(pos.speed)/14,1)*(.04+.29*roadSlip6())*(.7+.3*cos(distance*4)));
 set(amount.gain,max(0,1-hypot(pos.x+540,pos.y-510)/69,inTunnel6()||garage7(pos.x,pos.y)?.95:0)*.32)
}
function inTunnel6(){return abs(pos.x+540)<8.7&&pos.y>376&&pos.y<435}
for(const side of [-1,1])for(let y of [386,406,426])addSolid(-540+side*9.15,y,1.15,20);
function tunnel6(){
 if(!near(-540,406,53))return;
 for(let s of [-1,1]){
  const x=-540+9.15*s;
  for(let i=0;i<6;i++){
   const y=381+i*10;
   g.save();g.globalAlpha=inTunnel6()&&s*ss>0?.36:1;
   prism(x,y,1.16,10.03,5.25,'#253046','#64778c');g.restore();
   local(x-s*.72,y,0,4.52);box(-.15,-1.9,.3,3.8,'#e1bc85');
   g.globalCompositeOperation='lighter';sprite(art.warm,0,0,5,8,.42);g.globalCompositeOperation='source-over'
  }
 }
 for(const y of [376,436]){
  if(abs(pos.y-y)<7&&abs(pos.x+540)<9)continue;
  prism(-540,y,19.5,.87,1.44,'#485363','#a2b3c5',4.6);
  for(let x=-548;x<-530;x+=3)strut(x,y,4.48,x+1,y,4.48,.16,'#e1b870')
 }
}
const work6=[[2,66],[82,25],[-170,44],[-82,-134],[250,-34],[338,208]];
function winterScenes6(){
 if(near(-540,406,55)){
  base();box(-548.7,376,17.4,60,'#07101f99');
  for(let y=381;y<436;y+=10)for(let x of [-546,-534])sprite(art.warm,x,y,8,14,.34)
 }
 for(let [x,y] of work6){
  if(!visible(x,y,18))continue;
  const phase=(seconds+abs(x*27+y))%100;
  if(phase<52)continue;
  const s=x%84<0?-1:1,xx=x+s*3;
  for(let k=-3;k<=3;k++){
   const yy=y+k*2.7;
   local(xx,yy);box(-.25,-.25,.5,.5,'#402c23');
   for(let j=0;j<5;j++){local(xx,yy,0,j*.15);disc(0,0,.24-j*.039,j===2?'#e7e4c3':'#d3622c')}
  }
  pedestrian(xx+s*.99,y+sin(seconds*.67)*3,1.05,0,2,floor(seconds*8)%12);
  prism(xx+s*1.2,y-5,1.16,2.2,1.02,'#ab5032','#bf855d')
 }
 for(const p of parks){
  if(!p.winter||!near(p.x,p.y,49))continue;
  const x=p.x-25,y=p.y+1;
  local(x,y);disc(0,0,.65,'#527189');
  for(let i=0;i<3;i++){flat(x,y,.49+.57*i);disc(0,0,.56-i*.12,sky.sun>.51?'#c5dae0':'#859cb9')}
  disc(-.11,-.05,.038,'#091120');disc(.11,-.05,.038,'#091120');line(0,.05,.22,.11,.065,'#d6893b');
  box(-.31,-.34,.62,.11,'#1c253a');box(-.2,-.55,.4,.27,'#1c253a');box(-.3,.24,.6,.11,'#ac4340');
  for(let i of [-1,1])pedestrian(x+i*3.4,y-2,.81,i<0?1:3,i<0?1:3,0);
  const a=seconds%3,v=a<1.5?a/1.5:2-a/1.5;
  flat(x+(v-.5)*6.8,y-2,1+6*v*(1-v));disc(0,0,.126,'#cef4ff')
 }
 for(let [x,y] of [[-8,43],[76,43],[-680,-171],[260,-105],[-160,124],[-570,544]]){
  if(!visible(x,y,12))continue;
  const t=seconds*.37+x,yy=y+5*sin(t);
  local(x,yy,cos(t)>0?PI:0,.23);
  line(-.03,.22,.12*sin(t*4),.67,.065,'#b37955');box(-.14,-.27,.28,.54,'#bd8658');disc(0,-.26,.17,'#d3a26e');
  for(let i of [-1,1])disc(.13*i,-.19,.058,'#593e35')
 }
}
