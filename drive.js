'use strict';
let cruise=false,routeD=0,rideSpeed=0;
let ready=false, paused=false, far=false, distance=0, seconds=0, menuBefore=false, mapTime=0;
let revHold=0,braking=false,bump=0,bumpTime=0,tip=0,trackTime=0,lightTime=0;
let sound=false,audio,motor,wind,rpm,hit,gain;
const binds={KeyW:'go',ArrowUp:'go',KeyS:'back',ArrowDown:'back',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'slide',ShiftLeft:'boost',ShiftRight:'boost'};
let drift=0,skidSound,storm=.26,climate=0,lens=0,station=0,radioVersion=0;
const climates=['Авто','Лёгкий снег','Снегопад','Метель','Ясно','Мокрый снег','Туман','Ледяной дождь'];
const stations=[['Ночь · Lo-fi','midnight'],['Сияние · Ambient','aurora'],['Пульс · Synth','pulse'],['Лёд · House','lake']];
function cycleMode(id,values,k){
 const next=(k+1)%values.length;
 $(id).querySelector('span').textContent=values[next];return next
}
$('climate').onclick=()=>{climate=cycleMode('climate',climates,climate);report8();saveDrive()};
$('lens').onclick=()=>{lens=cycleMode('lens',lensNames,lens);if(lens===6){rotateCam(-pos.a);manualUntil=0}
 else if(lens!==3)rotateCam(.754);resized=true;saveDrive()};
const held={},fingers=new Map(),buttons={};
function announce(s){
 $('notice').textContent=s;$('notice').style.opacity=1;
 clearTimeout(tip);tip=setTimeout(()=>$('notice').style.opacity=0,1500)
}
document.querySelectorAll('[data-key]').forEach(b=>{
 const k=b.dataset.key;
 buttons[k]=b;
 b.addEventListener('pointerdown',e=>{
  if(paused)return;
  exitRide();endLook();e.preventDefault();b.setPointerCapture(e.pointerId);fingers.set(e.pointerId,k);held[k]=true;b.classList.add('down');
  if(sound&&audio&&audio.state==='suspended')audio.resume()
 });
 // The captured thumb can move between throttle and drift without lifting.
 if(k==='go'||k==='slide')b.addEventListener('pointermove',e=>{
  const old=fingers.get(e.pointerId);
  if(!old)return;
  const next=old==='go'?'slide':'go',r=buttons[next].getBoundingClientRect();
  if(e.clientX<r.left-10||e.clientX>r.right+12||e.clientY<r.top||e.clientY>r.bottom)return;
  fingers.set(e.pointerId,next);
  held[old]=Array.from(fingers.values()).includes(old);
  buttons[old].classList.toggle('down',held[old]);
  held[next]=true;buttons[next].classList.add('down')
 });
 for(let event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{
  const k=fingers.get(e.pointerId);if(!k)return;fingers.delete(e.pointerId);
  if(!Array.from(fingers.values()).includes(k)){held[k]=false;buttons[k].classList.remove('down')}
 });
});
function clearInput(){endLook();fingers.clear();for(const k in buttons){held[k]=false;buttons[k].classList.remove('down')}}
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target===$('plate'))return;
 if(!paused&&!studioMode&&!e.repeat){
  if(e.code==='Escape'&&!$('receiver').hidden){closeRadio();return}
  if(e.code==='KeyF')toggleRadio();
  if(e.code==='BracketLeft'||e.code==='BracketRight')selectRadio(station+(e.code==='BracketLeft'?-1:1))
 }
 if(studioMode){if(e.code==='Escape')leaveStudio();return}
 if(!$('garage').hidden){if(e.code==='Escape')$('closeGarage').click();return}
 if(!paused&&!e.repeat){const btn={KeyL:'beams',KeyH:'hazard',KeyQ:'indL',KeyE:'indR',KeyI:'engine'}[e.code];if(btn)$(btn).click()}
 let k=binds[e.code];
 if(k&&!paused){exitRide();endLook();e.preventDefault();held[k]=true;buttons[k].classList.add('down')}
 if(e.repeat)return;
 if(e.code==='Escape'||e.code==='KeyP'){if(!$('citymap').hidden)closeChart();else setPause(!paused)}
 if(e.code==='KeyM'){if($('citymap').hidden)openChart();else closeChart()}
 if(e.code==='KeyC'&&!paused)toggleCam();if(e.code==='KeyT'&&!paused&&!e.repeat)startRide()
});
addEventListener('keyup',e=>{let k=binds[e.code];if(k){held[k]=false;buttons[k].classList.remove('down')}});
addEventListener('blur',()=>{clearInput();if(ready&&abs(pos.speed)>1&&!paused)setPause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready&&!paused)setPause(true)});
function setPause(show){closeRadio();if(show){document.body.classList.remove('bare6');panorama=false}
 clearInput();paused=show;$('garage').hidden=$('switches').hidden=true;
 if(ready)saveDrive();
 $('sheet').hidden=!show;$('menu').hidden=!show;$('citymap').hidden=true;
 $('hud').inert=show;
 if(show)$('notice').style.opacity=0;
 if(show)$('trip').textContent=demo81?'Пробная поездка · без сохранения':'Бак '+round(fuel7)+'% · Пройдено '+(distance<1000?floor(distance)+' м':(distance/1000).toFixed(2).replace('.',',')+' км')+(banked6?' · Дрифт '+banked6:'');
 syncMix();
}
function toSpot(x,y,a){
 exitRide();resetJourney();resetWinter();
 Object.assign(pos,{x,y,a,vx:0,vy:0,steer:0,rev:0,slip:0,speed:0});
 view.x=x;view.y=y;if(lens===6)rotateCam(-a);spray.length=0;
 resetLocalTraffic(x,y);
 drift=0;bump=0;revHold=0;braking=false;mapTime=0;setPause(false)
}
$('stop').onclick=()=>setPause(true);
$('resume').onclick=()=>setPause(false);
$('new').onclick=()=>{
 if(demo81){location.replace(location.href.split('#')[0]);return}
 for(const l of [...lamps,...signals])delete l.fall;fuel7=100;dirt7=0;distance=0;seconds=lightTime=0;blink=0;engine=true;zoomFactor=1;rotateCam(.754);toSpot(...dests[0].slice(1))};
$('rescue').onclick=()=>{
 const area=area83(pos.x,pos.y);
 if(area)$('streetName').textContent=area;
 else if(max(abs(pos.x),abs(pos.y))>429&&!pavedForest()){
  const best=dests.slice(7).sort((a,b)=>hypot(a[1]-pos.x,a[2]-pos.y)-hypot(b[1]-pos.x,b[2]-pos.y))[0];
  toSpot(...best.slice(1));return
 }
 if(pos.y<-lim-7){
  const p=forestPoint(forestRoad(pos.x,pos.y).i,2);toSpot(p.x,p.y,p.a);return
 }
 const {i,j,h,v,dx,dy}=road(pos.x,pos.y);
 if(v<=h){let d=dx>=0?1:-1;toSpot(i*block+d*2+(i===0?curve(pos.y):0),clamp(pos.y,3-lim,lim-3),(d>0?0:PI)-(i===0?Math.atan(slope(pos.y)):0))}
 else{let d=dy>=0?1:-1;toSpot(clamp(pos.x,3-lim,lim-3),j*block+d*1.94,d*PI/2)}
};
function swap(id,icon,label){$(id).querySelector('use').setAttribute('href','#'+icon);$(id).setAttribute('aria-label',label)}
function toggleCam(){
 far=!far;swap('camera',far?'near':'zoom',far?'Приблизить камеру':'Отдалить камеру')
}
$('camera').onclick=toggleCam;
function initSound(){
 audio=new (window.AudioContext||window.webkitAudioContext)();
 gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);
 rpm=audio.createGain();rpm.gain.value=.18;rpm.connect(gain);
 motor=[1,2.02,3.015,4.03,5.04].map((scale,i)=>{
  let w=audio.createOscillator(),v=audio.createGain();
  w.type=i===0?'triangle':'sine';w.frequency.value=43*scale;
  v.gain.value=[.87,.33,.15,.13,.06][i];w.connect(v);v.connect(rpm);w.start();return{w,scale,v,i}
 });
 let samples=audio.sampleRate*3,buffer=audio.createBuffer(1,samples,audio.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<samples;i++)data[i]=rand(-1,1);
 let src=audio.createBufferSource();src.buffer=buffer;src.loop=true;src.start();
 function noise(f){let g=audio.createGain(),filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=f;
 src.connect(filter);filter.connect(g);g.gain.value=0;g.connect(gain);return g}
 skidSound=noise(4200);wind=noise(1650);hit=noise(370);radioHiss=noise(2900);wind10=noise(710);ambientInit(noise);voices7()
}
// The first gesture unlocks the soundtrack. Use a single looping source
// with independent gains so pausing and camera changes cannot restart it.
let songGain,loadingSong=false,song,previousMusic=44,previousCar=50;
function syncMix(){
 const music=+$('musicLevel').value,car=+$('carLevel').value;
 sound=car>0;
 $('music').setAttribute('aria-pressed',String(music>0));
 $('music').setAttribute('aria-label',music?'Выключить музыку':'Включить музыку');
 swap('sound',sound?'speaker':'mute',sound?'Выключить звук машины':'Включить звук машины');
 radioSync();if(!audio)return;
 const t=audio.currentTime;
 gain.gain.setTargetAtTime(paused?0:car*.0046,t,.06);
 lakeMusic()
}
function unlock(){
 if(!audio){
  try{initSound();songGain=audio.createGain();songGain.gain.value=0;songGain.connect(audio.destination)}
  catch(e){announce('Браузер не поддерживает звук');return}
 }
 if(audio.state!=='running')audio.resume().catch(()=>{});
 syncMix();
 if(!isLive()&&+$('musicLevel').value)playLocal(station)
}
function playLocal(index){
 if(song||loadingSong)return;
 loadingSong=true;
 const version=radioVersion,source=stations[index];
 const request=isLive()?reserveTrack():fetch(source[2]||'a/'+source[1]+'.mp3').then(r=>r.arrayBuffer()).then(buf=>audio.decodeAudioData(buf));
 request.then(buf=>{
  if(version!==radioVersion||song)return;
  song=audio.createBufferSource();song.buffer=buf;song.loop=!source[2];
  if(!song.loop)song.onended=()=>{if(version===radioVersion)selectRadio(station+1)};
  song.connect(songGain);song.start();syncMix()
 }).catch(()=>{
  if(version!==radioVersion)return;
  loadingSong=false;song=null;announce('Музыка недоступна')
 })
}
function firstGesture(e){
 if(!ready||e.target.closest?.('#music,#sound,#stop,#map,#sheet,#receiver,#fm,#airBadge'))return;
 if(!audio||audio.state!=='running'||isLive()&&!stream&&!retryRadio)unlock()
}
for(const type of ['pointerdown','pointerup','keydown'])document.addEventListener(type,firstGesture,true);
$('music').onclick=()=>{
 const el=$('musicLevel');
 if(+el.value){previousMusic=+el.value;el.value=0}else el.value=previousMusic;
 unlock()
};
$('sound').onclick=()=>{
 const el=$('carLevel');
 if(+el.value){previousCar=+el.value;el.value=0}else el.value=previousCar;
 unlock()
};
$('musicLevel').oninput=$('carLevel').oninput=unlock;
$('resume').addEventListener('click',unlock);
for(const button of ['takeCar','rescue','new','tour'])$(button).addEventListener('click',unlock);
function updateSound(){
 if(!sound||!audio)return;
 const t=audio.currentTime;
 soundscape10(t);ambientTick(t);mix7(t);
 for(const {w,scale,v,i} of motor){
  const bass=[3,4,8,11].includes(model),high=[1,5,6,9].includes(model);
  v.gain.setTargetAtTime((bass?[.94,.5,.21,.066,.023]:high?[.72,.38,.28,.18,.1]:[.86,.31,.16,.11,.053])[i],t,.11);
  w.frequency.setTargetAtTime((([37,43,33,28,31,53,49,33,24,66,29,25][model]+pos.rev*[99,125,94,78,82,149,130,114,71,172,87,104][model])*(1-shiftDip*.31))*[1,.74,1.24][fleet[model].voice]*scale,t,.075)
 }
 skidSound.gain.setTargetAtTime(drift*min(.58,pos.slip*.092),t,.06);
 rpm.gain.setTargetAtTime(engine?(held.go||drift>.4?.43:.19)*(1-shiftDip*.6):0,t,.075);
 wind.gain.setTargetAtTime(.017+abs(pos.speed)*.009+min(pos.slip*.1,.39),t,.08)
}
function impact(v){
 if(v<2.8||bumpTime>0)return;
 bumpTime=.42;bump=min(v/14,1);
 if(sound&&audio){let t=audio.currentTime;hit.gain.cancelScheduledValues(t);hit.gain.setValueAtTime(min(v*.18,2.6),t);hit.gain.exponentialRampToValueAtTime(.001,t+.24)}
}
// Fixed geometry indexed by world cells. The pavement is a driving surface.
const solids=new Map();
function addSolid(x,y,w,d,pole,tree){
 const key=floor(x/32)+','+floor(y/32);
 if(!solids.has(key))solids.set(key,[]);
 solids.get(key).push({x,y,hx:w*.5,hy:d*.5,pole,tree})
}
const walls=houses.filter(b=>b.x!==-20.8).map(b=>({x:b.x,y:b.y,hx:b.w*.5+.2,hy:b.d*.5+.2}));
// The gap between these two adjoining buildings is narrower than the car.
walls.push({x:-20.8,y:43.1,hx:10.2,hy:23.1});
for(const o of outposts)if(!['fuel','play'].includes(o.kind))addSolid(o.x,o.y,o.w+.3,o.d+.3);
for(const s of [-1,1])addSolid(470+s*5,-349.5,1.3,2.4);
function slideWall(p,nx,ny,gap){
 p.x+=nx*gap;p.y+=ny*gap;
 const speed=nx*p.vx+ny*p.vy;
 if(speed<0){
  if(p===pos){impact(-speed);if(speed<-4)bank6()}const bounce=speed*(speed<-4?1.19:1);p.vx-=bounce*nx;p.vy-=bounce*ny
 }
}
// Separating axes of the rotated car and the stationary rectangle.
function blockContact(p,b,c,s){
 const dx=p.x-b.x,dy=p.y-b.y;
 if(b.pole?.fall)return;
 if(abs(dx)>b.hx+2.94||abs(dy)>b.hy+2.94)return;
 const x=abs(c),y=abs(s),hw=1.05,hl=2.49;
 const a=b.hx+hw*x+hl*y-abs(dx),e=b.hy+hw*y+hl*x-abs(dy);
 if(a<=0||e<=0)return;
 const u=dx*c+dy*s,v=dy*c-dx*s;
 const f=hw+b.hx*x+b.hy*y-abs(u),h=hl+b.hx*y+b.hy*x-abs(v);
 if(f<=0||h<=0)return;
 const m=min(a,e,f,h),gap=m+.001;
 if(p===pos&&b.tree&&hypot(p.vx,p.vy)>3)shake7(b.tree);
 if(b.pole){
  const [nx,ny]=m===a?[Math.sign(dx),0]:m===e?[0,Math.sign(dy)]:m===f?[Math.sign(u)*c,Math.sign(u)*s]:[-Math.sign(v)*s,Math.sign(v)*c];
  if(breakPole(b.pole,p,-nx*p.vx-ny*p.vy))return
 }
 if(m===a)slideWall(p,dx<0?-1:1,0,gap);
 else if(m===e)slideWall(p,0,dy<0?-1:1,gap);
 else if(m===f)slideWall(p,u<0?-c:c,u<0?-s:s,gap);
 else slideWall(p,v<0?s:-s,v<0?-c:c,gap)
}
function curbs(p){
 const c=cos(p.a),s=sin(p.a);
 for(let end of [-1.46,1.46]){
  const x=p.x+s*end,y=p.y-c*end;
  if(abs(x)>reach+8.8)slideWall(p,-Math.sign(x),0,abs(x)-reach-8.8);
  if(abs(y)>reach+8.8)slideWall(p,0,-Math.sign(y),abs(y)-reach-8.8)
 }
 if(crossingNow(p.x,p.y)&&abs(p.x-railX)<9.6)slideWall(p,p.x<railX?-1:1,0,9.6-abs(p.x-railX));
 if(abs(p.x-railX)<5&&abs(trainY()-p.y-42)<52)blockContact(p,{x:railX,y:trainY()-42,hx:1.75,hy:49},c,s);
 localTrees(p.x,p.y,3,o=>{if(abs(o.x-p.x)<3&&abs(o.y-p.y)<3)blockContact(p,{x:o.x,y:o.y,hx:.18,hy:.18,tree:o},c,s)});
 const ix=floor(p.x/32),iy=floor(p.y/32);
 for(let i=ix-1;i<=ix+1;i++)for(let j=iy-1;j<=iy+1;j++){
  const group=solids.get(i+','+j);if(!group)continue;
  for(const b of group)blockContact(p,b,c,s)
 }
 for(const b of walls)if(abs(b.x-p.x)<14&&abs(b.y-p.y)<b.hy+3)blockContact(p,b,c,s)
}
// Keep the embankment solid between the five bridge decks.
for(let k=0;k<bridges.length-1;k++){
 const lo=bridges[k]*block+7.72,hi=bridges[k+1]*block-7.72;
 const n=Math.ceil((hi-lo)/22);
 for(let j=0;j<n;j++)for(const x of [111,141])addSolid(x,lo+(hi-lo)*(j+.5)/n,30,(hi-lo)/n)
}
function contact(p,c){
 if(abs(c.x-p.x)>7.8||abs(c.y-p.y)>7.8)return;
 if(!c.park&&!c.wreck&&abs(p.vx)+abs(p.vy)<.12&&!held.go&&!held.boost&&!held.back)return;
 const extent=c.bus?2:1,limit=c.bus?2.23:2.07;
 let ax=sin(p.a),ay=-cos(p.a),bx=sin(c.a),by=-cos(c.a);
 for(let i=-1;i<=1;i++)for(let j=-extent;j<=extent;j++){
  const dx=p.x-c.x+ax*i*1.37-bx*j*(c.bus?1.58:1.27),dy=p.y-c.y+ay*i*1.37-by*j*(c.bus?1.58:1.27);
  const l=hypot(dx,dy)||.01;
  if(l>limit)continue;
  const nx=dx/l,ny=dy/l,vel=(p.vx-(c.wreck?c.vx:bx*(c.v||0)))*nx+(p.vy-(c.wreck?c.vy:by*(c.v||0)))*ny;
  p.x+=nx*(limit+.01-l);p.y+=ny*(limit+.01-l);
  if(vel<0){
   const inv=c.bus?.19:c.park?.84:1,arm=j*(c.bus?1.58:1.27);
   const lever=arm*(bx*ny-by*nx),inertia=c.bus?.11:.43;
   const impulse=-vel*1.23/(1+inv+lever*lever*inertia*inv);
   if(-vel>2.6||c.wreck){
    crash5(p,c,nx,ny,-vel,impulse*inv,lever,inertia,i);
    p.vx+=nx*impulse;p.vy+=ny*impulse
   }else{p.vx-=nx*vel;p.vy-=ny*vel}
   impact(-vel)
  }
 }
}
function bridgeView(){return clamp(1.5-abs(pos.x-126)/28,0,1)*clamp(1.4-abs(pos.y-84)/12,0,1)}
function exitRide(){
 if(!cruise)return;
 cruise=false;document.body.classList.remove('tour');$('tour').setAttribute('aria-pressed','false');
 $('tour').setAttribute('aria-label','Автопрогулка');
}
function startRide(){
 if(cruise){exitRide();return}
 clearInput();
 engine=true;route=routeFor(pos.x,pos.y);
 tripLength=route.at(-1).d;
 let nearest=Infinity,best=0;
 for(let d=0;d<tripLength;d+=.5){
  const q=atDist(d),v=hypot(q.x-pos.x,q.y-pos.y);
  if(v<nearest){nearest=v;best=d}
 }
 routeD=nearest<6||drives.includes(route)?best:0;
 const a=atDist(routeD),b=atDist(routeD+1);
 rideSpeed=nearest<6?min(12,hypot(pos.vx,pos.vy)):0;
 toSpot(a.x,a.y,atan2(b.x-a.x,a.y-b.y));
 cruise=true;
 document.body.classList.add('tour');$('tour').setAttribute('aria-pressed','true');$('tour').setAttribute('aria-label','Взять управление')
}
$('tour').onclick=startRide;
$('tourPause').onclick=()=>setPause(true);
function autopilot(dt){
 const a=atDist(routeD),b=atDist(routeD+8),c=atDist(routeD+16);
 const curvature=hypot(2*b.x-a.x-c.x,2*b.y-a.y-c.y);
 const railGap=(railX-pos.x)*Math.sign(sin(pos.a));
 const gate=crossingNow(pos.x,pos.y)&&railGap>5?Math.sqrt(max(0,(railGap-11)*10)):40;
 const target=min(gate,(pavedForest()?16:11.6)-clamp(curvature*1.7,0,5.5),tourLimit);
 rideSpeed+=clamp(target-rideSpeed,-6.5*dt,2.88*dt);
 routeD=(routeD+dt*rideSpeed)%tripLength;
 const p=atDist(routeD),q=atDist(routeD+1.12),u=atDist(routeD-1.12);
 pos.x=p.x;pos.y=p.y;pos.a=atan2(q.x-u.x,u.y-q.y);
 pos.vx=sin(pos.a)*rideSpeed;pos.vy=-cos(pos.a)*rideSpeed;
 pos.speed=rideSpeed;pos.slip=0;pos.rev=.1+.32*rideSpeed/12;
 distance+=rideSpeed*dt;
 const t=1-exp(-dt*(lens===2?10:3));
 const pan=lens===0?sin(routeD*.032)*2.65:0,lead=lens===2?0:lens===6?.19:.58;
 view.x+=(p.x+pos.vx*lead+pan*cos(pos.a)-view.x)*t;
 view.y+=(p.y+pos.vy*lead+pan*sin(pos.a)-bridgeView()*4-view.y)*t;
 const zoom=lens===0?.89+.126*cos(routeD*.037)-.21*bridgeView()-.074*Number(pavedForest()):.94;
 view.z+=((far?.62:zoom)-view.z)*(1-exp(-dt*1.6));
 braking=rideSpeed<.4||rideSpeed>target+.3
}
function driveStep(dt){
 seconds+=dt;lightTime+=dt;
 weather8(dt);
 tickCars(dt);serviceTraffic(dt);
 if(cruise){autopilot(dt);return}
 let p=pos,fx=sin(p.a),fy=-cos(p.a),rx=-fy,ry=fx;
 let fwd=fx*p.vx+fy*p.vy,side=rx*p.vx+ry*p.vy,spd=hypot(p.vx,p.vy);
 p.steer+=((Number(!!held.right)-Number(!!held.left))-p.steer)*(1-exp(-dt*(held.left||held.right?7:10)));
 let power=0;
 const handbrake=held.go&&held.back;
 const driveSlide=engine&&held.slide&&!held.back&&fwd>=-.1;
 const loose=snow82.depth=resistance82(p);
 const resistance=loose*(.49+.097*spd)*[.98,1.07,1,.71,.76,1.06,1.02,.92,.61,1.16,.94,1.1][model];
 const slick=clamp(roadSlip6()+loose*.33+iceAt(p.x,p.y)*.36*freeze+storm*.45+air8.ice*.48+air8.depth*.085+(pavedForest()?.31:bridgeView()*.36),0,1);
 const request=driveSlide?clamp((spd-3)/3,0,1):0;
 drift+=(request-drift)*(1-exp(-dt*(driveSlide?9:5.7-slick*1.9)));
 if(fwd<0||spd<2||held.back)drift=0;
 braking=!!(held.back||(held.go&&fwd<-.2));
 if(handbrake)fwd=Math.sign(fwd)*max(0,abs(fwd)-dt*7.7);
 else if(held.back){
  if(fwd>.08){power=-10.7+2.6*slick;revHold=.4}
  else if(revHold>0){revHold-=dt;fwd=0}
  else power=-4.5*max(0,1+fwd/9.6)
 }else if(driveSlide){
  power=clamp((10.7-spd)*1.6,-3.3,6.2);revHold=0
 }else if(held.go||held.boost){power=fwd<-.1?10:7.45*max(0,1-abs(fwd)*.017);revHold=0}
 else revHold=0;
 const setup=fleet[model];
 if(engine&&abs(p.x-westPass(p.y))<9&&abs(p.y)<650&&spd>2)power-=1.32*cos(p.a)*Math.sign(fwd);
 if(!engine)power=held.back&&fwd>.08?-min(fwd/dt,10.7):0;
 if(turbo5&&fwd>=0)power+=9*clamp((44-fwd)/9,0,1);
 if(fuel7<=0&&power>0&&fwd>5)power=0;
 if(power*fwd>=0)power*=(1-.17*loose)*thrust()*(1-.46*shiftDip);
 if(drift>.015){
  // Separate the direction of travel from body yaw. The rear slides out
  // under power, then aligns with momentum as grip returns.
  const slip=atan2(-side,fwd);
  const counter=slip*p.steer<-.016;
  const target=p.steer*(.68+.17*slick+.08*clamp((spd-8)/9,0,1))*drift*[.78,1.1,.95][setup.drive]*(setup.esp?.88:1.1);
  const response=counter?8.6:driveSlide?5.7:7.6-2.8*slick;
  const angle=slip+(target-slip)*(1-exp(-dt*response));
  const turn=(p.steer*(counter?.59:.88)+.16*slip)*min(1.76,17/max(6,spd))*clamp(spd/6,0,1);
  const course=p.a-slip+turn*dt;
  const speed=max(0,spd+dt*(power-resistance-.54-.0026*spd*spd-.023*spd-abs(slip)*.94));
  p.a=course+angle;
  p.vx=sin(course)*speed;p.vy=-cos(course)*speed;
  fx=sin(p.a);fy=-cos(p.a);rx=-fy;ry=fx
 }else{
  fwd+=power*dt;
  fwd=Math.sign(fwd)*max(0,abs(fwd)-dt*(resistance+.54+.0026*fwd*fwd+.023*abs(fwd)));
  let yawRate=[1,1.09,.97,.88,.86,1.12,1.18,.98,.84,1.15,.88,1.02][model]*p.steer*clamp(fwd*.226,-1.62,1.75)/(1+.038*max(0,spd-5))*(handbrake?1.7:1);
  p.a+=yawRate*dt;
  let grip=handbrake?1.45:(braking?5.5:8.7)-min(3.2,spd*.16);
  side*=exp(-dt*grip*(1-.65*slick)*[1.11,.94,1.17][setup.drive]*(setup.esp?1.18:.75));
  p.vx=fx*fwd+rx*side;p.vy=fy*fwd+ry*side;
 }
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 worldStep10(dt);curbs(p);
 for(const c of parked)contact(p,c);
 for(const c of cars)if(!c.hidden)contact(p,c);
 for(const c of service)if(c.active)contact(p,c);
 curbs(p);
 p.speed=p.vx*sin(p.a)-p.vy*cos(p.a);
 p.slip=abs(p.vx*rx+p.vy*ry);
 distance+=dt*hypot(p.vx,p.vy);
 bumpTime-=dt;bump*=exp(-dt*10);
 if(!engine)p.rev=0;else p.rev+=(min(1,(abs(p.speed)%9)*.081+(.075+(.12*(abs(p.speed)>9)))+(held.go?.13:0)+drift*.31)-p.rev)*(1-exp(-dt*5));
 if((trackTime-=dt)<0&&spd>.8){
  trackTime=.035;
  if(drift>.2&&p.slip>1.3)for(let k of [-.88,.88]){
   const w=rand(.35,1.05)*drift;
   spray.push({x:p.x-fx*1.52+rx*k,y:p.y-fy*1.52+ry*k,vx:p.vx*.12-fx*2+rx*k*rand(1,3),vy:p.vy*.12-fy*2+ry*k*rand(1,3),t:seconds,s:w*.53+.16+loose*.63})
  }
  if(spd>3)for(let k of [-.9,.9])spray.push({x:p.x-fx*1.75+rx*k,y:p.y-fy*1.75+ry*k,vx:rand(-.45,.45)+rx*k*rand(.12,1),vy:rand(-.45,.45)+ry*k*rand(.12,1),t:seconds,s:clamp(.075+spd*.009+p.slip*.043+loose*.62,.11,.86)})
 }
 while(spray.length&&seconds-spray[0].t>1.3)spray.shift();
 if(sight.id!==null&&spd>1.3)endLook();
 const look=lens===2?0:lens===6?.17:far?.55:lens===4?.38:.31,coef=1-exp(-dt*(sight.id===null&&lens!==2?5.6:14));
 const slidePan=lens===0?clamp(side,-5,5)*.24:0;
 view.x+=(p.x+p.vx*look+rx*slidePan+sight.x-view.x)*coef;
 view.y+=(p.y+p.vy*look+ry*slidePan+sight.y-view.y)*coef;
 view.z+=((far?.56:lens===2?1:1-.195*bridgeView()-.085*drift)/(1+(lens===2?0:min(spd,29)*.009))-view.z)*(1-exp(-dt*3.4))
}
let ticks=[];
for(let i=0;i<24;i++){let b=document.createElement('i');$('ticks').appendChild(b);ticks.push(b)}
function info(){report8();eventHUD();lakeMusic();hud5();hud6();
 const angle=round(atan2(pos.slip,max(.01,pos.speed))*180/PI);
 const label=drift>.12&&angle>4?angle+'°':'Дрифт';
 if($('angle').textContent!==label)$('angle').textContent=label;
 let s=round(hypot(pos.vx,pos.vy)*3.6),gear=pos.speed<-.15?'R':s===0?'N':String(1+floor(abs(pos.speed)/9));
 $('gear').textContent=gear;$('speed').textContent=s;
 ticks.forEach((b,i)=>{let c=i<round(pos.rev*22)+1?'lit':i>20?'red':'';if(c!==b.className)b.className=c});
 let {v,h,i,j}=road(pos.x,pos.y);
 const area=area83(pos.x,pos.y);
 if(area)$('streetName').textContent=area;
 else if(max(abs(pos.x),abs(pos.y))>429&&!pavedForest())$('streetName').textContent=region(pos.x,pos.y);
 else if(pavedForest())$('streetName').textContent='Сосновый тракт';
 else if(i===0&&pos.y<-12&&pos.y>-155&&v<7)$('streetName').textContent='Лесной поворот';
 else if(v>6&&h<=6)$('streetName').textContent=(pos.x>block+8&&pos.x<block*2-8)?'Речной мост':south[j+edge];
 else if(h>6&&v<=6)$('streetName').textContent=east[i+edge];
 dashboardInfo();let minutes=floor(gameHour()*60+1e-6);
 $('clock').textContent=String(floor(minutes/60)%24).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
 if(!$('map').hidden&&$('mini').offsetWidth)drawMap(false)
}
function pavedForest(){return pos.y<-lim-6&&pos.y>-625&&pos.x>-359&&pos.x<16}
function drawMap(full){
 const canvas=$(full?'chart':'mini'),ctx=canvas.getContext('2d'),n=canvas.width,scale=full?n/1810:n/221;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,n,n);ctx.fillStyle=full?'#102336':'#101d2dda';ctx.fillRect(0,0,n,n);
 ctx.translate(n/2,n/2);ctx.scale(scale,scale);

 if(!full){ctx.rotate(yaw);ctx.translate(-pos.x,-pos.y)}
 ctx.fillStyle='#175678';ctx.fillRect(block+11,-lim-211,block-22,span+422);
 ctx.fillStyle=full?'#224938':'#244448';
 for(let p of parks)ctx.fillRect(p.x-36,p.y-36,72,72);
 ctx.fillStyle=full?'#253c52':'#344454ae';
 for(let b of [...houses,...outposts])ctx.fillRect(b.x-b.w*.6,b.y-b.d*.6,b.w*1.2,b.d*1.2);
 ctx.beginPath();
 for(let i=-edge;i<=edge;i++){
  ctx.moveTo(i*block,-lim);
  if(i===0){for(let y=-165;y<-5;y+=2)ctx.lineTo(curve(y),y)}
  ctx.lineTo(i*block,lim);
  ctx.moveTo(-lim,i*block);if(i===-1){ctx.lineTo(-84,i*block);ctx.moveTo(84,i*block)}if(!bridges.includes(i)){ctx.lineTo(block,i*block);ctx.moveTo(block*2,i*block)}
  ctx.lineTo(lim,i*block)
 }
 ctx.moveTo(0,-lim);for(const q of forest)ctx.lineTo(q.x,q.y);
 for(const a of arteries){ctx.moveTo(a.x,a.y);ctx.lineTo(a.u,a.v)}
 ctx.moveTo(-752,-672);for(let y=-672;y<=672;y+=6)ctx.lineTo(westPass(y),y);
 ctx.strokeStyle='#091728';ctx.lineWidth=full?10:12;ctx.lineCap='round';ctx.stroke();ctx.lineWidth=full?6.5:8.6;ctx.strokeStyle=full?'#93a9bc':'#98aabb';ctx.stroke();
 ctx.fillStyle='#c59962';for(let y=-840;y<840;y+=22)ctx.fillRect(railX-1.6,y,3.2,12);
 ctx.fillStyle='#7ed6fa';
 for(let p of parks)if(p.winter){ctx.beginPath();ctx.arc(p.x,p.y,full?12:8,0,TAU);ctx.fill()}
 map6(ctx,full);
 if(!full){
  ctx.fillStyle='#ffcb86';
  for(const s of [...huts83,...centres83])if(abs(s.x-pos.x)<118&&abs(s.y-pos.y)<118)
   ctx.fillRect(s.x-s.w*.46,s.y-s.d*.46,s.w*.92,s.d*.92)
 }
 if(full){
  dests.forEach(([name,x,y],k)=>{
   if(hypot(pos.x-x,pos.y-y)<21)return;ctx.fillStyle=k>=districtStart83?'#ffc68a':'#5ce3ff';ctx.strokeStyle='#102234';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,32,0,TAU);ctx.fill();ctx.stroke();
   ctx.font='bold 38px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#001222';ctx.fillText(k+1,x,y+1)
  })
 }
 ctx.translate(pos.x,pos.y);ctx.rotate(pos.a);
 let r=full?28:15;
 ctx.beginPath();ctx.moveTo(0,-r*1.4);ctx.lineTo(r*.86,r*.9);ctx.lineTo(0,r*.56);ctx.lineTo(-r*.86,r*.9);ctx.closePath();
 ctx.lineJoin='round';ctx.fillStyle=full?'#ffc42b':'#22ceff';ctx.strokeStyle='#efffff';ctx.lineWidth=full?3:2.5;
 ctx.shadowColor='#002038';ctx.shadowBlur=6;ctx.fill();ctx.stroke();ctx.shadowBlur=0;
 ctx.setTransform(1,0,0,1,0,0);
 if(!full){
  ctx.fillStyle='#071420d9';ctx.beginPath();ctx.arc(n*.696,n*.125,23,0,TAU);ctx.fill();
  ctx.fillStyle='white';ctx.font='bold 28px Arial';ctx.textAlign='center';ctx.fillText('N',n*.696,n*.155)
 }
}
function openChart(){
 menuBefore=paused;setPause(true);$('menu').hidden=true;$('citymap').hidden=false;spotPage(max(abs(pos.x),abs(pos.y))>430&&!pavedForest());drawMap(true)
}
function closeChart(){setPause(menuBefore)}
$('map').onclick=$('atlas').onclick=openChart;$('exitMap').onclick=closeChart;
dests.forEach(([s,x,y,a],k)=>{
 let b=document.createElement('button');b.innerHTML='<b>'+(k+1)+'</b>'+s;
 b.onclick=()=>{if(k>=15)unlock();if(k===12)railOffset=-3-seconds;if(k===13)flightOffset=15-seconds;toSpot(x,y,a);if(k>=start10)arrive10(k);else if(k>=districtStart83)districtCam83(k);$('streetName').textContent=s;announce(s)};
 $('spots').appendChild(b)
});
$('chart').onclick=e=>{
 let rect=$('chart').getBoundingClientRect(),x=((e.clientX-rect.left)/rect.width-.5)*1810,y=((e.clientY-rect.top)/rect.height-.5)*1810;
 if(document.body.classList.contains('sideways'))[x,y]=[y,-x];

 let i=-1,best=53;dests.forEach(([,u,v],k)=>{const d=hypot(x-u,y-v);if(d<best){best=d;i=k}});
 if(i>=0)$('spots').querySelectorAll('button')[i].click()
};

const sight={id:null,x:0,y:0};
function endLook(){
 sight.id=null;sight.x=sight.y=0;document.body.classList.remove('look')
}
$('city').addEventListener('pointerdown',e=>{
 if(cruise)return;
 if(!ready||paused||sight.id!==null||hypot(pos.vx,pos.vy)>1.3||fingers.size||!sc)return;
 e.preventDefault();$('city').setPointerCapture(e.pointerId);
 Object.assign(sight,{id:e.pointerId,x:0,y:0,px:e.clientX,py:e.clientY});
 document.body.classList.add('look')
});
$('city').addEventListener('pointermove',e=>{
 if(sight.id!==e.pointerId)return;
 let dx=sight.px-e.clientX,dy=sight.py-e.clientY;
 if(document.body.classList.contains('sideways'))[dx,dy]=[dy,-dx];
 const x=dx*dpr/sc,y=dy*dpr/(sc*pitch);
 const k=min(1.75,52/max(.01,hypot(x,y)));
 sight.x=(x*cs+y*ss)*k;sight.y=(y*cs-x*ss)*k
});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])$('city').addEventListener(evt,e=>{if(sight.id===e.pointerId)endLook()});
