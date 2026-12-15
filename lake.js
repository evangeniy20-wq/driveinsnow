'use strict';
// South shore. Keep the centre lane open to the ice.
const shoreCars=[],guests=[],fires=[[-243,586],[-219,586]],dj=[-225,591];
for(const side of [-1,1]){
 for(let i=0;i<7;i++){
  const c=unit6('meet');
  Object.assign(c,{x:-231+side*(7+i*3.65),y:596-i*.28,a:PI-side*.23,color:(i+(side+1))%5,active:true});
  shoreCars.push(c)
 }
 for(const [offset,y,count,role,r] of [[7,585,3,'chat',1.04],[12,586,5,'toast',1.78],[18,589,3,'chat',1.1],[24,586,3,'watch',1.27],[9,590.7,4,side>0?'dance':'toast',1.25]]){
  const cx=-231+side*offset;
  for(let n=0;n<count;n++){
   const a=n*TAU/count+side*.4;
   guests.push({x:cx+r*cos(a),y:y+r*sin(a),a:role==='watch'?-PI/2:a+PI,role,id:guests.length,n})
  }
 }
}
let lakeBus,lakeLoading=false,lakeFilter,lakeRetry=0;
function lakeMusic(){
 if(!audio||!songGain)return;
 const t=audio.currentTime,vol=paused?0:+$('musicLevel').value*.004;
 const mix=(isLive()?.14:1)*smooth01((92-hypot(pos.x-dj[0],pos.y-dj[1]))/70);
 if(mix&&vol&&!lakeBus&&!lakeLoading&&t>=lakeRetry){
  lakeLoading=true;
  fetch('a/lake.mp3').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(buffer=>{
   const player=audio.createBufferSource();player.buffer=buffer;player.loop=true;
   lakeBus=audio.createGain();lakeBus.gain.value=0;lakeFilter=audio.createBiquadFilter();
   player.connect(lakeFilter);lakeFilter.connect(lakeBus);lakeBus.connect(audio.destination);
   player.start();lakeMusic()
  }).catch(()=>{lakeBus=null;lakeLoading=false;lakeRetry=audio.currentTime+30})
 }
 const level=vol*(lakeBus?1-mix:1)*(engine?1:.32);
 songGain.gain.setTargetAtTime(level,t,.18);radioMix(level,t);
 if(lakeBus){
  lakeBus.gain.setTargetAtTime(vol*mix,t,.18);
  lakeFilter.frequency.setTargetAtTime(460+mix*mix*15000,t,.2)
 }
}
function iceLight71(active){
 if(!quality||!near(-231,545,140))return;
 if(!baking8)for(const c of [pos,...active]){
  if(((c.x+231)/91)**2+((c.y-545)/75)**2>1||!visible(c.x,c.y,6))continue;
  const idx=(round((PI-c.a-yaw)*100/TAU)%100+100)%100;
  const img=c===pos?frameCar(idx,model):trafficTile90(c,idx);
  flat(c.x,c.y);g.scale(1,-1);
  sprite(img,0,-.85,6.42,6.42,.115)
 }
 for(const [x,y] of fires){
  flat(x,y);g.globalCompositeOperation='lighter';
  for(let j=0;j<13;j++){
   const u=sin(21*j),f=.72+.23*sin(seconds*6+31*j);
   sprite(art.warm,u*.45,1.32+.46*u,.13+f*.23,4*f,.29)
  }
  g.globalCompositeOperation='source-over'
 }
}
function lakeGround(){
 if(!near(-231,590,44))return;
 for(const [x,y] of fires){
  local(x,y);disc(0,0,.84,'#122235');g.globalCompositeOperation='lighter';
  sprite(art.warm,0,0,14,14,.62+.08*sin(seconds*11));g.globalCompositeOperation='source-over'
 }
 g.globalCompositeOperation='lighter';
 for(const c of shoreCars){
  local(c.x,c.y,c.a);sprite(c.color%2?art.blue:art.red,0,0,6,9,.37+.09*sin(seconds*TAU*2))
 }
 g.globalCompositeOperation='source-over';
 for(const s of [-1,1]){
  const x=-231+s*4.5,u=x+s*23;
  for(const a of [x,u])strut(a,592,0,a,592,3.8,.1,'#243047');
  for(let j=1;j<=24;j++){
   const z=k=>3.8-.8*sin(PI*k/24),p=x+(u-x)*j/24;
   strut(p-(u-x)/24,592,z(j-1),p,592,z(j),.035,'#192537');
   flat(p,592,z(j)-.08);disc(0,0,.092,j%4?'#ffe1a1':'#9eeaff');
   g.globalCompositeOperation='lighter';sprite(j%4?art.warm:art.blue,0,0,1.9,1.9,.65);g.globalCompositeOperation='source-over'
  }
 }
}
function firePit(x,y){
 local(x,y);sprite(art.shade,0,0,3,2,.96);disc(0,0,.72,'#382e36');
 for(let j=0;j<10;j++)disc(.61*cos(j*.628),.61*sin(j*.628),.16,j%2?'#645052':'#837374');
 disc(0,0,.5,'#d94c1e');
 for(const a of [-1,1])strut(x-.43,y-.27*a,.16,x+.43,y+.27*a,.36,.19,'#612d21');
 flat(x,y,.4);
 for(let j=0;j<18;j++){
  const f=(seconds*.63+j*.361)%1;
  disc(.33*sin(j*91+seconds*2)+f*f*.51,-f*2.36,.043*(1-f),'#ffc36c')
 }
 for(let i=0;i<9;i++){
  const u=x+.34*cos(i*4),v=y+.32*sin(i*4),t=seconds*9+i*5;
  strut(u,v,.29,u+.12*sin(t),v,.93+.32*sin(t*.71),.19,i%2?'#ff8434':'#ffce68')
 }
 flat(x,y,.88);g.globalCompositeOperation='lighter';sprite(art.warm,0,0,4,4,.72);g.globalCompositeOperation='source-over';
 smoke(x,y,1)
}
function booth(){
 const [x,y]=dj;
 prism(x,y,2.4,.74,.98,'#212739','#59617c');
 for(const s of [-1,1]){
  const u=x+1.65*s;
  prism(u,y,.75,.7,1.59,'#111a2b','#434c60');
  for(const h of [.48,1.16]){
   flat(u,y+.36,h);disc(0,0,.29,'#080e17');disc(0,0,.206+.035*sin(seconds*TAU*2),s<0?'#64cce3':'#e68590');disc(0,0,.158,'#202339')
  }
  local(x+.6*s,y,0,1.01);disc(0,0,.3,'#131d30');disc(0,0,.1,'#b3edff')
 }
}
const coats=['#9d2c1a','#ad7c19','#196783','#93959f','#283756'];
function guest(o){
 const {id,n,a,role}=o,t=seconds,beat=sin(t*TAU*2+id*.43),dance=role==='dance',watch=role==='watch';
 const talk=sin(t*2.7+id),sip=role==='toast'?smooth01((sin(t*.94+id*.23)-.68)*5):0;
 const walk=role==='chat'&&n===2&&abs(o.x+231)>14;
 const trip=walk?smooth01(.5+.76*sin(t*.51+id)):0;
 const x=o.x+(dance?.21*sin(t*TAU+id):.05*talk),y=o.y+trip*3.1,h=1.47+(dance?.13*beat:.035*talk);
 const moving=trip>0&&trip<1;
 const facing=moving?Math.sign(cos(t*.51+id))*PI/2:a+.18*talk,fx=cos(facing),fy=sin(facing),coat=coats[id%5];
 const dir=(round((facing+yaw-.754)*2/PI)+8)%4;
 pedestrian(x,y,h/1.45,id%5,dir,moving?floor(t*10)%12:dance?floor(t*6)%12:0);
 if(moving)return;
 for(const d of [-1,1]){
  const hold=d===1&&(role==='toast'||role==='chat'&&n===0),lifted=watch&&n===1;
  if(!hold&&!dance&&!lifted&&(d<0||talk<-.32))continue;
  const up=hold?1.12+.61*sip:lifted?1.71:dance?1.67+.34*beat*d:1.04+.26*talk*d;
  const reach=hold?.46-.23*sip:lifted?.56:.35+.18*talk;
  const u=x+fx*reach-fy*d*(hold?.27-.18*sip:.34),v=y+fy*reach+fx*d*(hold?.27-.18*sip:.34);
  strut(x-fy*d*.19,y+fx*d*.19,h-.12,u,v,up,.16,coat);
  flat(u,v,up);disc(0,0,.093,'#e3af91');
  if(hold){strut(u,v,up-.07,u,v,up+.15,.173,'#db3934');flat(u,v,up+.15);disc(0,0,.1,'#fff2e4');disc(0,0,.067,'#683a27')}
  if(lifted&&d===1)box(-.13,-.09,.26,.18,'#c7edff')
 }
}
// One short exchange at a time, visible only when the player slows down.
const shoreLines=[
 [0,'Ну что, ещё круг?'],[1,'Давай в паре!'],[32,'Погромче!'],[33,'Сейчас будет бас.'],
 [3,'За встречу!'],[5,'И за первый снег!'],[21,'Видел этот занос?'],[23,'Да, я снял!']
];
function shoreTalk(){
 if(!near(-231,586,38)||abs(pos.speed)>5||studioMode||document.body.classList.contains('bare6'))return;
 const [i,msg]=seconds<cheer7?[2,'Вот это угол!']:shoreLines[floor(seconds/4)%shoreLines.length],o=guests[i],t=seconds%4;
 if(hypot(pos.x-o.x,pos.y-o.y)>21||!visible(o.x,o.y,-3)||t>3.1)return;
 const x=X(o.x,o.y),y=Y(o.x,o.y,2)-16*dpr;
 g.save();g.resetTransform();g.translate(x,y);g.scale(dpr,dpr);
 g.font='600 11px M,Arial';g.textAlign='center';
 g.globalAlpha=min(1,t*4,(3.1-t)*4);
 const w=g.measureText(msg).width+18;
 g.fillStyle='#0a1525d9';g.beginPath();g.roundRect(-w/2,-19,w,23,9);g.fill();
 g.beginPath();g.moveTo(-4,3);g.lineTo(0,8);g.lineTo(4,3);g.fill();
 g.fillStyle='#f6ead7';g.fillText(msg,0,-4);g.restore()
}
function queueLake(queue){
 if(project8)return;
 if(!near(-231,590,44))return;
 const add=(x,y,show)=>{if(visible(x,y,6))queue.push({depth:x*ss+y*cs,show})};
 for(const o of guests)add(o.x,o.y,()=>guest(o));
 for(const [x,y] of fires)add(x,y,()=>firePit(x,y));
 add(...dj,booth)
}
// Strike speed normal to the surface, in metres per second.
for(const l of signals)addSolid(l.x,l.y,.2,.2,l);
function breakPole(l,p,v){
 if(v<10||l.fall)return false;
 const speed=hypot(p.vx,p.vy);
 l.fall={t:seconds,x:p.vx/speed,y:p.vy/speed,duration:clamp(12/speed,.42,.88)};
 p.vx*=.81;p.vy*=.81;
 if(p===pos){impact(v);bank6()}
 return true
}
function fallenPole(l){
 const {x,y,fall:f}=l,t=(seconds-f.t)/f.duration;
 const bounce=t>1?.16*abs(sin((t-1)*10))*exp(-(t-1)*5):0;
 const angle=PI*.5*(t<1?t*(.38+.62*t):1)-bounce;
 const h=(l.size||3.6)-.29,d=h*sin(angle),u=x+d*f.x,v=y+d*f.y,z=.16+h*cos(angle);
 strut(x,y,0,x,y,.32,.24,'#333b49');
 strut(x,y,.19,u,v,.02,.23,'#10142765');
 strut(x,y,.22,u,v,z,.17,'#243045');strut(x,y,.3,u,v,z+.065,.061,'#8794a2');
 local(u,v,atan2(f.y,f.x),z);box(-.39,-.21,.88,.42,'#171c29');box(-.32,-.16,.71,.22,'#647184');
 if(t<.74)for(let i=0;i<14;i++){
  const k=t*(1+i%4*.25),a=i*2.4;
  strut(x+cos(a)*k,y+sin(a)*k,.19,x+cos(a)*k*1.42,y+sin(a)*k*1.42,.25+max(0,k*(2-2*k)),.042,i%2?'#ffb347':'#fff3b2')
 }
}
