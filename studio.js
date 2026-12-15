'use strict';
let studioMode='',controlMode=0,hourMode=0,zoomFactor=1,density=65,freeze=.9,lastSave=-5,lastTouch=-4,manualUntil=0;
const hrNames=['Авто','Ночь','Рассвет','День','Вечер'];
const modeBtns=Array.from(document.querySelectorAll('#devices button'));
function setControl(v){
 controlMode=v;
 const desktop=v===2||v===0&&matchMedia('(pointer: fine)').matches&&max(innerWidth,innerHeight)>900;
 document.body.classList.toggle('desktop',desktop);
 modeBtns.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===v)));
 if(ready)saveDrive()
}
modeBtns.forEach((b,i)=>b.onclick=()=>setControl(i));
window.addEventListener('resize',()=>setControl(controlMode));
function gameHour(){return hourMode?[0,23.8,6.6,13,18.3][hourMode]:(23.8+seconds/23)%24}
function dayTick(){
 const h=gameHour();sunPosition(h);
 density=54+34*clamp((8-abs(h-13))/5,0,1)+12*exp(-((h-18)**2)/3);
 freeze=.29+.7*clamp((abs(13-h)-1)/9,0,1)
}
function changeHour(){
 $('hour').textContent='Время · '+hrNames[hourMode];dayTick();resized=true
}
$('hour').onclick=()=>{hourMode=(hourMode+1)%5;changeHour()};
function atmosphere(){
 const day=sky.sun;g.save();g.resetTransform();g.globalCompositeOperation='screen';
 if(pos.x<-700&&abs(pos.y)<672){
  for(let i=0;i<4;i++)sprite(art.fog,sw*((i*.35+seconds*.036)%1.4-.2),sh*(.23+.6*sin(i)),sw*.92,sh,.24)
 }
 const intensity=clamp((max(abs(view.x),abs(view.y))-455)/177,0,1)*(1-day)*(1-storm*.71);
 if(intensity>.03){
  for(let t=0;t<2;t++){
   const grad=g.createLinearGradient(0,0,0,sh*.37);grad.addColorStop(0,t?'#37f8a5':'#77abf1');grad.addColorStop(1,'#15486500');
   g.fillStyle=grad;
   for(let i=0;i<92;i++){
    const u=i/92,f=.43+.19*sin(7*u+seconds*.29+t)+.18*cos(u*13+t*3+seconds*.15);
    g.globalAlpha=intensity*f*.31;g.fillRect(round(sw*u),sh*(.18*f-.14+t*.03),round(sw*(i+1)/92)-round(sw*u),sh*.62)
   }
  }
 }
 g.restore()
}
function saveDrive(){
 if(!ready||studioMode||demo81)return;
 lastSave=seconds;
 try{localStorage.setItem('sever.save4',JSON.stringify({x:pos.x,y:pos.y,a:pos.a,distance,seconds,model,fleet,fuel7,dirt7,cover90,deck10,fuelVersion:1,weather8:{...air8},wet6,
  engine,high,settled,controlMode,hourMode,far,climate,lens,yaw,railOffset,flightOffset,zoomFactor,station:station<presetCount?station:0,
  rays:rayPower81,brightness:+$('brightness').value,music:+$('musicLevel').value,car:+$('carLevel').value}))}catch{}
}
function restoreDrive(){
 try{
  const p=JSON.parse(localStorage.getItem('sever.save4'));
  if(p&&Number.isFinite(p.a)&&abs(p.x)<851&&abs(p.y)<851&&p.fleet?.length>=5){
   if(Number.isFinite(p.cover90))cover90=clamp(p.cover90,0,1);
   if(Number.isFinite(p.rays))rayPower81=clamp(p.rays,0,1);
   if(Number.isFinite(p.brightness))$('brightness').value=p.brightness;
   const num=(v,l,h)=>Number.isFinite(v)?clamp(v,l,h):l;
   pos.x=view.x=p.x;pos.y=view.y=p.y;pos.a=p.a;
   fuel7=(!Number.isFinite(p.fuel7)||(!p.fuelVersion&&p.fuel7===0))?100:num(p.fuel7,0,100);dirt7=num(p.dirt7,0,1);
   deck10=garage7(p.x,p.y)?round(num(p.deck10,0,2)):0;
   model=round(num(p.model,0,models.length-1));distance=num(p.distance,0,1e10);seconds=lightTime=num(p.seconds,0,1e10);
   fleet.forEach((f,i)=>{
    const data=p.fleet[i];if(!data)return;
    for(const k in f)f[k]=k==='esp'?!!data[k]:k==='plate'?String(data[k]).slice(0,9):round(num(data[k],0,k==='paint'?palette.length-1:options[k][1].length-1))
   });
   hourMode=round(num(p.hourMode,0,4));controlMode=round(num(p.controlMode,0,2));station=round(num(p.station,0,presetCount-1));
   if(p.weather8){
    for(const k in air8)if(Number.isFinite(p.weather8[k])){
     const lo=k==='temperature'?-20:k==='wind'?-2:k==='state'?1:0;
     const hi=k==='travel'?16500:k==='state'?7:k==='wind'?2:1;
     const v=clamp(p.weather8[k],lo,hi);air8[k]=k==='state'?round(v):v
    }
    wet6=num(p.wet6,0,1);storm=air8.snow
   }
   climate=round(num(p.climate,0,7));lens=round(num(p.lens,0,6));far=!!p.far;engine=!!p.engine;high=!!p.high;
   railOffset=Number.isFinite(p.railOffset)?p.railOffset:0;flightOffset=Number.isFinite(p.flightOffset)?p.flightOffset:0;
   rotateCam(num(p.yaw,-1e7,1e7));zoomFactor=num(p.zoomFactor,.65,1.8);settled=num(p.settled,0,1);
   $('musicLevel').value=num(p.music,0,100);$('carLevel').value=num(p.car,0,100);
   resetLocalTraffic(pos.x,pos.y)
  }
 }catch{}
 $('rays').value=round(rayPower81*100);report8();
 $('lens').querySelector('span').textContent=lensNames[lens];
 $('radio').querySelector('span').textContent=stations[station][0];
 swap('camera',far?'near':'zoom',far?'Приблизить камеру':'Отдалить камеру');
 changeHour();setControl(controlMode);syncMix();serviceTraffic(0);lastSave=seconds
}
window.addEventListener('pagehide',saveDrive);
const touches=new Map(),ground=$('city');
let pair=null,drag=null;
function pairData(){
 const [a,b]=Array.from(touches.values());
 return {angle:atan2(b.y-a.y,b.x-a.x),dist:max(4,hypot(b.x-a.x,b.y-a.y))}
}
function manualCamera(){
 manualUntil=seconds+9;resized=true
}
function resetCamera(){
 zoomFactor=1;rotateCam(lens===6?-pos.a:.754);manualCamera()
}
ground.addEventListener('wheel',e=>{
 if(paused&&studioMode!=='photo')return;
 e.preventDefault();zoomFactor=clamp(zoomFactor*exp(-e.deltaY*.0012),.65,1.8);manualCamera()
},{passive:false});
ground.addEventListener('pointerdown',e=>{
 if(paused&&studioMode!=='photo')return;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});ground.setPointerCapture(e.pointerId);
 if(touches.size===2){
  endLook();drag=null;pair=pairData();e.stopImmediatePropagation();return
 }
 if(e.pointerType==='mouse'||studioMode==='photo'||cruise){
  drag={x:e.clientX,y:e.clientY,a:yaw,id:e.pointerId,moved:false};e.stopImmediatePropagation()
 }
},true);
ground.addEventListener('pointermove',e=>{
 if(!touches.has(e.pointerId))return;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pair&&touches.size===2){
  const p=pairData();
  rotateCam(yaw+atan2(sin(p.angle-pair.angle),cos(p.angle-pair.angle)));
  zoomFactor=clamp(zoomFactor*p.dist/pair.dist,.65,1.8);
  pair=p;manualCamera();e.stopImmediatePropagation()
 }else if(drag?.id===e.pointerId){
  const dx=document.body.classList.contains('sideways')?e.clientY-drag.y:e.clientX-drag.x;
  if(abs(dx)>4||drag.moved){drag.moved=true;rotateCam(drag.a+dx*.009);manualCamera()}
 }
},true);
for(const event of ['pointerup','pointercancel','lostpointercapture'])ground.addEventListener(event,e=>{
 if(!touches.has(e.pointerId))return;
 if(event==='pointerup'&&touches.size===1&&!pair&&!drag?.moved&&hypot(sight.x,sight.y)<1){
  if(cruise&&!studioMode)exitRide();
  else if(performance.now()-lastTouch<300)resetCamera();
  lastTouch=performance.now()
 }
 touches.delete(e.pointerId);if(!touches.size)pair=drag=null
},true);
function cameraStep(dt){
 follow6(dt);director7(dt);
 if(lens===6&&touches.size===0&&manualUntil<seconds&&abs(pos.speed)>1){
  const delta=atan2(sin(-pos.a-yaw),cos(-pos.a-yaw));
  rotateCam(yaw+delta*(1-exp(-dt*3.3)))
 }
 if(lens===6){
  const x=view.x-pos.x,y=view.y-pos.y,f=min(1,2.1/max(.01,hypot(x,y)));
  view.x=pos.x+x*f;view.y=pos.y+y*f
 }
 if(lens===3&&touches.size===0&&manualUntil<seconds)rotateCam(yaw+dt*(cruise?.087:.047));
 if(seconds-lastSave>3.5)saveDrive()
}
function renderScale(){if(horizon81())return sh/12.3*clamp(zoomFactor*(far?.79:1),.78,1.42);return res*clamp(view.z*zoomFactor*(lens===3?.67:1),.43,1.88)}
const clips=[];
let following=null,replayClock=0,tone=0,capture=false,writer=null,recordCanvas=null,recordStream=null;
function resetJourney(){
 resetSnow82();clearWrecks();reset6();pos.spin=0;shards5.length=rubber5.length=0;for(const c of runners5)c.mark=0;
 if(seconds===0){charge5=1;cool5=0;railOffset=flightOffset=0}
 clips.length=mist.length=plumes.length=0;lastMist=-1;settled=shiftDip=rollMotion=pitchMotion=rollRate=pitchRate=0
}
function sample(){
 const traffic=[];
 for(const a of [cars,service,parked])for(const c of a){
  if(c.hidden||c.active===false||abs(pos.x-c.x)>148||abs(pos.y-c.y)>148)continue;
  traffic.push([c,c.x,c.y,c.a,c.v,c.braking,c.blink,c.active,c.boarding,c.phase,c.damage,c.dent,c.racing,c.wreck])
 }
 return {snowClock:snow82.clock,p:{...pos},view:{...view},traffic,weather:{...air8},wet6,seconds,lightTime,storm,settled,braking,engine,blink,high,drift,rollMotion,pitchMotion,yaw,zoomFactor,lens,hourMode,far}
}
function setSample(a){
 snow82.clock=a.snowClock;Object.assign(pos,a.p);Object.assign(view,a.view);
 for(const c of cars)c.hidden=true;
 for(const c of service)c.active=false;
 for(const [c,x,y,ang,v,br,bl,on,boarding,phase,damage,dent,racing,wreck] of a.traffic){
  Object.assign(c,{x,y,a:ang,v,braking:br,blink:bl,boarding,phase,damage,dent,racing,wreck});
  if(c.special)c.active=on;else c.hidden=false
 }
 Object.assign(air8,a.weather);wet6=a.wet6;
 ({seconds,lightTime,storm,settled,braking,engine,blink,high,drift,rollMotion,pitchMotion,zoomFactor,lens,hourMode,far}=a);rotateCam(a.yaw);dayTick()
}
function saveMoment(){
 if(!clips.length||seconds-clips.at(-1).seconds>=.039)clips.push(sample());
 while(clips.length&&seconds-clips[0].seconds>30)clips.shift()
}
function studioEnter(mode){
 document.body.classList.remove('bare6');studioMode=mode;document.body.classList.add('studio');
 $('sheet').hidden=true;$(mode==='photo'?'photoBar':'playback').hidden=false;
 following={state:sample(),all:[...cars,...service,...parked].map(c=>({...c})),mist:mist.slice(),spray:spray.slice(),plumes:plumes.slice()};
 mist.length=plumes.length=0;lastMist=-1;
 replayClock=0;resized=true
}
function leaveStudio(){
 if(!studioMode)return;
 stopVideo();
 setSample(following.state);[...cars,...service,...parked].forEach((c,i)=>Object.assign(c,following.all[i]));
 for(const [arr,list] of [[mist,following.mist],[spray,following.spray],[plumes,following.plumes]]){arr.length=0;arr.push(...list)}
 lastMist=puffTime=seconds;studioMode='';following=null;
 $('photoBar').hidden=$('playback').hidden=true;document.body.classList.remove('studio');
 setPause(true);resized=true;info()
}
$('photo').onclick=()=>studioEnter('photo');
$('replay').onclick=()=>{
 if(clips.length<2){announce('Сначала немного проедь');return}
 studioEnter('replay')
};
$('photoExit').onclick=$('replayExit').onclick=leaveStudio;
function replayStep(dt){
 const duration=clips.at(-1).seconds-clips[0].seconds;
 if(replayClock>duration){
  stopVideo();replayClock=0;mist.length=0;lastMist=0
 }
 const t=clips[0].seconds+replayClock;
 let lo=0,hi=clips.length-1;
 while(lo<hi-1){const i=(lo+hi)>>1;if(clips[i].seconds<t)lo=i;else hi=i}
 const a=clips[lo],b=clips[hi],f=(t-a.seconds)/(b.seconds-a.seconds);
 setSample(a);
 for(let k of ['x','y'])pos[k]+=(b.p[k]-a.p[k])*f;
 pos.a+=atan2(sin(b.p.a-a.p.a),cos(b.p.a-a.p.a))*f;
 for(let k of ['x','y','z'])view[k]+=(b.view[k]-a.view[k])*f;
 $('elapsed').textContent=Math.floor(replayClock)+' / '+Math.ceil(duration)+' с';replayClock+=dt*([a.drift>.32&&a.p.slip>1.5?.38:1,1,.5,.25][slow7])
}
$('exposure').oninput=()=>resized=true;
$('tone').onclick=()=>{
 const labels=['Натуральный','Мороз','Янтарь','Моно'];
 tone=(tone+1)%4;$('tone').textContent=labels[tone];resized=true
};
function photoGrade(){
 const amount=+$('exposure').value/100;
 g.save();g.resetTransform();
 if(tone){
  g.globalCompositeOperation=tone===3?'saturation':'soft-light';
  g.globalAlpha=tone===3?1:.66;box(0,0,sw,sh,['','#459eee','#ff9246','#888'][tone])
 }
 g.globalAlpha=abs(amount-1);
 if(amount>1){g.globalCompositeOperation='lighter';g.drawImage(screenCanvas,0,0)}
 else{g.globalCompositeOperation='source-over';box(0,0,sw,sh,'black')}
 g.restore()
}
function download(blob,name){
 if(!blob)return;
 const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(blob);
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('savePhoto').onclick=()=>{capture=resized=true};
function stopVideo(){
 if(writer&&writer.state==='recording')writer.stop();
 recordStream?.getTracks().forEach(t=>t.stop());writer=recordCanvas=recordStream=null;
 $('saveVideo').textContent='Записать видео'
}
const videoAvailable=!!window.MediaRecorder&&!!ground.captureStream;
$('saveVideo').hidden=!videoAvailable;
$('saveVideo').onclick=()=>{
 if(writer){stopVideo();return}
 try{
  recordCanvas=surface(sw,sh,()=>{});recordStream=recordCanvas.captureStream(30);
  const rec=new MediaRecorder(recordStream),parts=[];
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  rec.onstop=()=>{const type=rec.mimeType||parts[0]?.type||'video/webm';download(new Blob(parts,{type}),'Sever.'+(type.includes('mp4')?'mp4':'webm'))};
  rec.start();writer=rec;replayClock=0;$('saveVideo').textContent='Завершить'
 }catch{stopVideo();$('saveVideo').textContent='Запись недоступна'}
};
function captureFrame(){
 const src=film.hidden?screenCanvas:film;
 if(capture){
  const out=surface(sw,sh,c=>c.drawImage(src,0,0));
  out.toBlob(b=>download(b,'Sever.png'));capture=false
 }
 if(recordCanvas)recordCanvas.getContext('2d').drawImage(src,0,0,recordCanvas.width,recordCanvas.height)
}
