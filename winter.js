'use strict';
let slow7=0,panorama=false,race7=null,task7=null,fuel7=100,dirt7=0,roll7=0,cheer7=0,last7=-10;
const rival7=unit6('racer'),tow7=unit6('tow'),freight7=[],line7=[],plowed7=[],snow7=[];
let rescue7=null,scan7=0,plowClock=0;
const garage7=(x,y)=>abs(x-612)<34&&abs(y+166)<26;
const neon7=f=>[null,art.blue,art.red,art.warm][f.neon];
$('slow7').onclick=()=>{slow7=(slow7+1)%4;$('slow7').textContent=['Авто','×1','×0.5','×0.25'][slow7]};
$('places7').onclick=()=>{
 $('special6').textContent='Ещё';suburbs=false;$('mapPage').textContent='За город →';
 $('spots').querySelectorAll('button').forEach((b,i)=>b.hidden=i<21||i>=districtStart83)
};
$('areas83').onclick=()=>{
 $('special6').textContent='Ещё';suburbs=false;$('mapPage').textContent='За город →';
 $('spots').querySelectorAll('button').forEach((b,i)=>b.hidden=i<districtStart83)
};
function resetWinter(){
 resetTown10();race7=task7=rescue7=null;panorama=false;roll7=0;cheer7=0;scan7=0;
 rival7.active=tow7.active=false;plowed7.length=snow7.length=0;last7=seconds-10;
 $('event7').hidden=true
}
function near7(x,y,r){return hypot(pos.x-x,pos.y-y)<r}
function eventKind(){
 if(panorama)return 'back';
 if(cruise||studioMode||paused)return '';
 if(race7)return 'race';
 if(task7)return 'service';
 if(near7(470,-349,13)&&abs(pos.speed)<1)return 'fill';
 if(near7(-730,-500,15)&&abs(pos.speed)<1)return 'vista';
 if(garage7(pos.x,pos.y)&&abs(pos.speed)<2)return 'deck';
 if(near7(-580,-838,24)||near7(-540,512,45)||near7(-231,586,17)||garage7(pos.x,pos.y))return 'challenge';
 if(runners5.some(c=>c.special==='racer'&&!c.wreck&&near7(c.x,c.y,13)))return 'challenge';
 return ''
}
function eventHUD(){
 const b=$('event7'),kind=eventKind();b.hidden=!kind;
 if(!kind)return;
 const r=race7;
 b.textContent=({deck:'Этаж '+(deck10+1)+' → '+((deck10+1)%3+1),back:'Вернуться',vista:'Панорама города',fill:'Заправить и помыть · '+round(fuel7)+'%',challenge:'Вызвать на 400 м',service:'Мойка · '+Math.ceil(task7?.time||0)+' с',race:r&&(r.t<0?'Старт через '+Math.ceil(-r.t):max(0,Math.ceil(-180-pos.x))+' м  ·  '+r.t.toFixed(1)+' с  ×')})[kind]
}
$('event7').onclick=()=>{
 const k=eventKind();
 if(k==='deck'){
  const next=(deck10+1)%3;
  if(next&&(next===1?[593,624]:[604,637]).some(x=>hypot(pos.x-x,pos.y+167)<3.4)){announce('Отъедь от колонны');return}
  deck10=next;announce('Паркинг • этаж '+(deck10+1))}
 if(k==='challenge')startSprint();
 if(k==='race')endSprint('Заезд отменён');
 if(k==='vista'||k==='back'){panorama=k==='vista';clearInput()}
 if(k==='fill')task7={time:4};
 eventHUD()
};
addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat&&!paused&&!studioMode&&eventKind())$('event7').click()});
function startSprint(){
 toSpot(-580,-838,PI/2);charge5=1;cool5=0;engine=true;
 Object.assign(rival7,{x:-580,y:-842,a:PI/2,active:true,v:0,color:3,racing:0});
 race7={t:-3,finish:0};announce('400 м · держи газ')
}
function endSprint(message){
 race7=null;rival7.active=false;announce(message)
}
function sprint(dt){
 const r=race7;r.t+=dt;
 if(r.t<0){Object.assign(pos,{x:-580,y:-838,a:PI/2,vx:0,vy:0,speed:0});return}
 if(abs(pos.y+840)>8||pos.x< -600||r.t>55||cruise)return endSprint('Заезд прерван');
 if(!rival7.wreck){
  rival7.v=min(34,rival7.v+dt*6.6);rival7.x+=dt*rival7.v;
  if(rival7.x>=-180&&!r.finish)r.finish=r.t
 }
 if(pos.x>=-180){
  let best=Infinity;
  try{best=+localStorage.getItem('sever.sprint')||Infinity;if(r.t<best)if(!demo81)localStorage.setItem('sever.sprint',r.t)}catch{}
  endSprint((!r.finish||r.t<=r.finish?'Победа':'Второе место')+' · '+r.t.toFixed(2)+' с'+(r.t<best?' · Рекорд':''))
 }
}
for(let j=0;j<7;j++){
 const c=unit6('freight');Object.assign(c,{bus:true,freight:true,color:j%5,v:14,a:j%2?PI/2:-PI/2,d:j*228+64});freight7.push(c)
}
for(let i=0;i<6;i++){
 const c=unit6('racer');Object.assign(c,{color:[0,1,2,3,4,0][i],v:16,circuit7:drives[0]});line7.push(c)
}
function convoy7(dt){
 const path=drives[0],length=path.at(-1).d;
 for(const [i,c] of line7.entries()){
  if(c.wreck)continue;
  const d=(seconds*16+190-i*10)%length;
  Object.assign(c,routePoint5({circuit5:path},d));
  c.active=sky.night>.24||near7(c.x,c.y,75)&&c.active
 }
 for(const c of freight7){
  if(c.wreck)continue;
  const dir=Math.sign(c.a);
  let cap=16;
  for(const other of freight7)if(other!==c&&other.a===c.a&&other.active){
   const gap=(other.x-c.x)*dir;
   if(gap>0&&gap<36)cap=min(cap,max(0,(gap-10)*.72))
  }
  c.v+=clamp(min(cap,avoidPlayer(c))-c.v,-9*dt,3*dt);
  c.d=(c.d+dt*c.v)%1640;c.x=dir*(c.d-820);c.y=-840+2*dir;
  c.active=!race7||c.x> -100||c.x< -650
 }
}
function dispatch7(c){
 if(rescue7||tow7.wreck||!c.wreck)return;
 const a=round(c.a/(PI/2))*PI/2;
 Object.assign(tow7,{x:c.x-46*sin(a),y:c.y+46*cos(a),a,v:10,active:true,blink:2,color:2});
 rescue7={c,t:0}
}
function incidents7(dt){
 if(rescue7){
  const q=rescue7,c=q.c;
  if(tow7.wreck||!c.wreck){rescue7=null;if(!tow7.wreck)tow7.active=false;return}
  if(q.t>3){
   q.t+=dt;
   const step=dt*min(8,(q.t-3)*3,avoidPlayer(tow7));
   tow7.x-=sin(q.a)*step;tow7.y+=cos(q.a)*step;
   c.x-=sin(q.a)*step;c.y+=cos(q.a)*step;
   if(q.t>12||!near7(tow7.x,tow7.y,56)){
    const initial=wrecks.get(c);
    if(initial){restoreVehicle(c,initial);c[key7(c)]=c.dir*(c.axis?-385:385);alignVehicle(c)}
    tow7.active=false;rescue7=null
   }
   return
  }
  const dx=c.x-tow7.x,dy=c.y-tow7.y,d=hypot(dx,dy);
  tow7.a=atan2(dx,-dy);tow7.v=min(11,max(0,(d-6)*2),avoidPlayer(tow7));
  tow7.x+=sin(tow7.a)*tow7.v*dt;tow7.y-=cos(tow7.a)*tow7.v*dt;
  if(d<6.45)q.t+=dt;
  if(q.t>3){q.a=tow7.a;tow7.a+=PI}
  return
 }
 if((scan7-=dt)>0)return;scan7=.12;
 for(const [c] of wrecks){
  if(c.axis!=null&&!c.hidden&&!c.bus&&near7(c.x,c.y,58)&&c.v<1.6){dispatch7(c);return}
 }
}
function key7(c){return c.axis?'x':'y'}
function shake7(o){
 if(seconds-(o.shook??-4)<1)return;o.shook=seconds;
 for(let i=0;i<14;i++)snow7.push({x:o.x+rand(-2,2),y:o.y+rand(-2,2),h:rand(2,7),t:seconds});
 if(snow7.length>80)snow7.splice(0,14)
}
function winterStep(dt){
 convoy7(dt);incidents7(dt);
 if(race7)sprint(dt);
 if(!race7&&seconds-last7>8&&runners5.some(c=>c.special==='racer'&&!c.wreck&&near7(c.x,c.y,13))){
  last7=seconds;announce('Гонщик предлагает заезд')
 }
 if(fuel7<=0&&held.go&&seconds-last7>8){last7=seconds;announce('Резерв · карта → Зима 10.0 → АЗС')}
 if(panorama&&(abs(pos.speed)>1||held.go||held.back||held.slide||cruise))panorama=false;
 const v=hypot(pos.vx,pos.vy);
 if(task7){
  if(v>1||!near7(470,-349,13)){task7=null;announce('Обслуживание прервано')}
  else if((task7.time-=dt)<=0){task7=null;fuel7=100;dirt7=0;announce('Чистый кузов · полный бак')}
 }
 if(!cruise){
  dirt7=min(1,dirt7+dt*v*(.00032+.00058*wet6));
  fuel7=max(0,fuel7-dt*v*(turbo5?.032:.009))
 }
 if(combo6>100&&near7(-231,580,42)&&seconds-last7>8){last7=seconds;cheer7=seconds+3}
 if((plowClock-=dt)<=0){plowClock=.25;
  for(const c of service)if(c.special==='plow'&&!c.wreck&&near7(c.x,c.y,80))plowed7.push({x:c.x,y:c.y,a:c.a,t:seconds})
 }
 while(plowed7.length&&seconds-plowed7[0].t>25)plowed7.shift();
 while(snow7.length&&seconds-snow7[0].t>1.5)snow7.shift()
}
function director7(dt){
 const target=lens===5&&abs(pos.speed)>2?-.036*pos.steer*drift:0;
 roll7+=(target-roll7)*(1-exp(-dt*4));
 const tr=abs(roll7)>.0001?'scale(1.07) rotate('+roll7+'rad)':'';
 if(abs(roll7)<.0001)roll7=0;
 for(const el of [screenCanvas,film])if(el.style.transform!==tr)el.style.transform=tr;
 if(lens!==5||touches.size||manualUntil>seconds)return;
 const a=-pos.a+.68*cos(seconds*.28)+.42*pos.steer*drift;
 rotateCam(yaw+clamp(atan2(sin(a-yaw),cos(a-yaw)),-.8,.8)*(1-exp(-dt*1.6)))
}
// A quiet synthetic crowd bed. Formant chords for speech and short laughing pulses.
let crowd7;
function voices7(){
 const bus=audio.createGain();bus.gain.value=0;bus.connect(gain);crowd7={bus,voices:[]};
 for(let j=0;j<5;j++){
  const osc=audio.createOscillator(),amp=audio.createGain(),filter=audio.createBiquadFilter();
  osc.type='sawtooth';filter.type='bandpass';filter.Q.value=4;osc.connect(filter);filter.connect(amp);amp.connect(bus);
  amp.gain.value=0;osc.start();crowd7.voices.push({osc,amp,filter})
 }
}
function mix7(t){
 if(!crowd7)return;
 const set=(p,v)=>p.setTargetAtTime(v,t,.046);
 const m=clamp(1-min(...walks.filter(w=>abs(w.x-pos.x)+abs(w.y-pos.y)<40).map(w=>12+hypot(w.x-pos.x,w.y-pos.y)*.65),hypot(pos.x+231,pos.y-588),hypot(pos.x-197,pos.y+520),hypot(pos.x+540,pos.y-510))/35,0,1);
 set(crowd7.bus.gain,.22*m);
 if(!m)return;
 crowd7.voices.forEach(({osc,amp,filter},i)=>{
  const u=t+i*5.41,laugh=i===4&&(seconds<cheer7||u%11<1.6);
  set(osc.frequency,(laugh?250:104+i*23)+17*sin(u*7)+11*cos(u*3));
  set(filter.frequency,770+490*sin(u*4.3));set(amp.gain,laugh?.54*max(0,sin(u*28)):.19*max(0,sin(u*2))*(1+.64*cos(u*18)))
 })
}
