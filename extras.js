'use strict';
const models=[['Север S','Седан',210],['Стрела R','Купе',310],['Волна','Универсал',180],['Тайга','Внедорожник',260],['Буран','Пикап',245],['BMW M3 GTR','E46 · V8',450],
 ['Рысь RS','Горячий хэтчбек',264],['Атлас GT','Гран-туризмо',385],['Полярник 4×4','Экспедиционный',340],
 ['Метеор V10','Суперкар',620],['Спутник','Минивэн',232],['Закат 72','Маслкар',406]];
const palette=[['Лазурь','#4976c6'],['Рубин','#e54245'],['Фарфор','#ecf6ff'],['Графит','#333849'],['Мёд','#ffa441'],['Хвоя','#36b98f'],['Сирень','#b398f6']];
const lensNames=['Кино','Плавная','Фикс.','Дрон','Погоня','Режиссёр','За рулём'];
const fleet=models.map((m,i)=>({camber:0,kit:0,voice:0,neon:0,power:1,drive:[1,1,0,2,2,1,0,2,2,1,0,1][i],suspension:i===1?2:1,clearance:[3,4,8].includes(i)?2:[7,9].includes(i)?0:1,wheels:0,spoiler:0,glass:0,esp:i!==1,paint:[0,1,2,5,4,0,1,6,5,4,2,0][i],plate:'С77'+((17-i)%10)+'ЕВ77'}));
Object.assign(fleet[5],{drive:1,paint:0,esp:false,clearance:0,spoiler:2,voice:1,plate:'М333ВМ77'});
let model=0,engine=true,high=false,blink=0,preview=0,settled=0,shiftDip=0,lastGear=0,pitchMotion=0,rollMotion=0,rollRate=0,pitchRate=0;
for(let i=6;i<12;i++){
 const f=fleet[i];f.plate='С'+(120+i*43)+'КР77';f.esp=![9,11].includes(i);f.wheels=i%4;
 if(i===6||i===9)f.spoiler=1;
}
const carArt=new Map();
const powerOf=i=>round(models[i][2]*[.78,1,1.36][fleet[i].power]);
function thrust(){return (.32+powerOf(model)/309)*[1,.9,.98,.71,.69,.88,1.08,.82,.69,.94,.71,.91][model]*[.95,1,1.05][fleet[model].drive]}
function frameCar(idx,i){
 const f=fleet[i],key=[i,idx,f.paint,f.glass,f.spoiler,f.kit,f.wheels,f.camber,f.clearance].join('/');
 if(carArt.has(key))return carArt.get(key);
 if(i>=6){
  const pic=preview90(i,idx*TAU/100,false);if(carArt.size>=72)carArt.delete(carArt.keys().next().value);
  carArt.set(key,pic);return pic
 }
 const n=i===5?200:i?170:256;
 const tile=surface(n,n,c=>{
  if(i===5&&!art.gtr)return gtr7(c,idx*TAU/100,f);
  c.drawImage(i===5?art.gtr:i?art['model'+i]:art.sedan,idx%10*n,floor(idx/10)*n,n,n,0,0,n,n);
  if(!f.paint&&!f.glass)return;
  const image=c.getImageData(0,0,n,n),pixels=image.data;
  const hue=palette[f.paint][1].slice(1).match(/../g).map(s=>parseInt(s,16)/135);
  for(let k=0;k<pixels.length;k+=4){
   const u=pixels[k],v=pixels[k+2]-u;
   if(!pixels[k+3])continue;
   if(f.glass&&u<52&&pixels[k+1]<58&&pixels[k+2]<85){
    const row=floor(k/(n*4))/n;
    if(row>.28&&row<.56){
     const shade=1-f.glass*.26*clamp((58-pixels[k+1])/29,0,1);
     for(let q=0;q<3;q++)pixels[k+q]*=shade;
     continue
    }
   }
   if(v<6||!f.paint)continue;
   const blend=clamp((v-5)/17,0,1)*clamp((pixels[k+2]-14)/22,0,1);
   for(let j=0;j<3;j++)pixels[k+j]+=blend*(u+v*hue[j]-pixels[k+j])
  }
  c.putImageData(image,0,0)
 });
 if(carArt.size>=72)carArt.delete(carArt.keys().next().value);
 carArt.set(key,tile);return tile
}
function details(c,i,a,k,snow){
 const f=fleet[i],t=sin(a),u=cos(a),side=Math.sign(t),h=.13*(f.clearance-1);
 c.save();c.scale(k,k);
 function place(x,y,z){c.setTransform(matrix);c.translate(u*x-t*y,pitch*(t*x+u*y)-lift*z)}
 const matrix=c.getTransform();
 if(f.kit){
  for(const d of [-1,1]){
   place(d*1.07,0,.24+h);c.transform(u,t*pitch,-t,u*pitch,0,0);
   c.fillStyle='#111827';c.fillRect(-.092,-2.14,.184,4.32);
   c.fillStyle=palette[f.paint][1];c.fillRect(-.08,-1.16,.16,2.32);
   if(f.kit===2)for(const y of [-1.52,1.52])c.fillRect(-.16,y-.47,.32,.94)
  }
  place(0,2.37,.18);c.transform(u,t*pitch,-t,u*pitch,0,0);c.fillStyle='#121923';c.fillRect(-1.11,0,2.22,.16)
 }
 if(f.spoiler&&!(i===5&&!art.gtr&&f.spoiler===2)){
  const z=([1,1,1.52,1.84,1.03,1.22][i]??profiles82[i][2])+h;
  if(f.spoiler===2)for(let s of [-1,1]){
   place(s*.68,2,z);c.fillStyle='#192334';c.fillRect(-.055,-.23,.11,.29)
  }
  place(0,2.1,z+(f.spoiler===2?.29:0));c.transform(u,t*pitch,-t,u*pitch,0,0);
  c.fillStyle='#111722';c.fillRect(-1.04,-.15,2.08,.29);c.fillStyle='#8794a2';c.fillRect(-1.04,.09,2.08,.044)
 }
 if((f.wheels||f.camber)&&abs(t)>.2)for(let y of [-1.46,1.48]){
  place(side*1.01,y,.34);
  c.transform(-t,u*pitch,side*u*f.camber*.16,lift+abs(t)*f.camber*.045,0,0);
  c.fillStyle='#111b2b';c.beginPath();c.arc(0,0,.279,0,TAU);c.fill();
  c.strokeStyle=['#838998','#d9e3ed','#e4ae58','#4e596d'][f.wheels];c.lineWidth=.041;
  c.stroke();
  for(let n=0;n<6;n++){c.rotate(PI/3);c.fillStyle=c.strokeStyle;c.fillRect(-.023,-.243,.046,.255)}
 }
 if(u>.3){
  place(0,2.38,.54+h);c.transform(u,t*pitch,0,lift,0,0);
  c.fillStyle='#e2e8ef';c.fillRect(-.41,-.119,.82,.238);
  c.textAlign='center';c.font='bold .154px Arial';c.fillStyle='#101829';c.fillText(f.plate,0,.06,.77)
 }
 if(snow>.01){
  place(0,.27,profiles82[i][3]+.057+h);
  c.transform(u,pitch*t,-t,pitch*u,0,0);c.globalAlpha=snow*.91;c.fillStyle='#d5e6f4';
  c.beginPath();c.ellipse(0,0,.78,i===2||i===3?1.46:.73,0,0,TAU);c.fill();
  for(let n=0;n<55;n++){c.beginPath();c.arc(.73*sin(23*n),cos(n*3.1)*.71,.075,0,TAU);c.fill()}
 }
 c.restore()
}
function renderPlayer(idx,k,lum){
 const f=fleet[model];
 g.save();g.translate(rollMotion*.05,-susp6.z-(f.clearance-1)*.105-.035*abs(rollMotion)+pitchMotion*.038);
 g.rotate(.034*(rollMotion*cos(pos.a+yaw)+pitchMotion*sin(pos.a+yaw)));
 sprite(frameCar(idx,model),0,-.6*k,6.4*k,6.4*k,.83+lum*.17);
 if(model<6)details(g,model,pos.a+yaw,k,settled);g.restore()
}
function addLights(c,main){
 const flash=main?blink:c.blink;
 if(flash&&sin(seconds*8.6)>.02){
  local(c.x,c.y,c.a,.72);
  for(let s of [-1,1])if(flash===s||flash===2)for(let y of [-2.27,2.34]){
   sprite(art.glow,s*.89,y,2.23,1.83,1);disc(s*.89,y,.096,'#ffb13b')
  }
 }
 if(c.special==='plow'){
  local(c.x,c.y,c.a,1.7);box(-.6,.15,1.2,.27,'#e68833');sprite(art.glow,sin(seconds*8)*.58,.2,3.8,3.8,.96)
 }else if(c.special==='taxi'){
  local(c.x,c.y,c.a,1.51);box(-.49,-.1,.98,.34,'#ffd678');
  for(let j=0;j<5;j++)box(-.47+j*.19,-.09,.095,.15,'#2b1d0c')
 }
}
const options={
 camber:['Развал',['Завод','−4°','−9°']],kit:['Обвес',['Завод','Спорт','Широкий']],neon:['Подсветка',['Нет','Лёд','Рубин','Янтарь']],voice:['Выхлоп',['Завод','Бас','Турбо']],
 spoiler:['Спойлер',['Нет','Кромка','Спорт']],glass:['Тонировка',['Нет','Дымка','Графит']],
 power:['Двигатель',['','','']],drive:['Привод',['Передний','Задний','Полный']],wheels:['Диски',['Заводские','Хром','Бронза','Графит']],
 clearance:['Клиренс',['Низкий','Стандарт','Высокий']],esp:['Стабилизация',['Выкл','Вкл']],suspension:['Подвеска',['Мягкая','Комфорт','Спорт']]
};
function showroom(){
 const f=fleet[preview],c=$('showcase').getContext('2d');
 c.resetTransform();c.clearRect(0,0,540,230);
 c.drawImage(preview90(preview,2.185,true),0,0,540,230);
 $('modelName').textContent=models[preview][0];$('modelType').textContent=(preview+1)+' / '+models.length+' · '+models[preview][1]+' · '+powerOf(preview)+' л. с.';
 $('plate').value=f.plate;
 for(const [id,[label,values]] of Object.entries(options)){
  $(id).innerHTML='<small>'+label+'</small>'+(id==='power'?powerOf(preview)+' л. с.':values[+f[id]])
 }
 Array.from($('paints').children).forEach((b,j)=>b.classList.toggle('on',j===f.paint))
}
palette.forEach(([label,color],j)=>{
 const b=document.createElement('button');b.style.background=color;b.setAttribute('aria-label',label);
 b.onclick=()=>{fleet[preview].paint=j;showroom()};$('paints').appendChild(b)
});
for(const [id,[,values]] of Object.entries(options))$(id).onclick=()=>{
 const f=fleet[preview];f[id]=id==='esp'?!f[id]:(f[id]+1)%values.length;showroom()
};
$('openGarage').onclick=()=>{$('garage').hidden=false;$('menu').hidden=true;preview=model;showroom()};
$('prev').onclick=()=>{preview=(preview+models.length-1)%models.length;showroom()};
$('next').onclick=()=>{preview=(preview+1)%models.length;showroom()};
$('plate').oninput=e=>{fleet[preview].plate=e.target.value=e.target.value.toUpperCase().replace(/[^А-ЯЁA-Z0-9 -]/g,'').slice(0,9)};
$('closeGarage').onclick=()=>setPause(true);
$('takeCar').onclick=()=>{model=preview;engine=true;toSpot(pos.x,pos.y,pos.a);announce(models[model][0]+' · '+powerOf(model)+' л. с.')};
$('help').onclick=()=>$('tips').hidden=!$('tips').hidden;
let suburbs=false;
function spotPage(flag){
 $('special6').textContent='Ещё';suburbs=flag;$('mapPage').textContent=flag?'← В центре':'За город →';
 $('spots').querySelectorAll('button').forEach((b,i)=>b.hidden=i!==20&&(i>=15||(i>=7)!==flag))
}
$('mapPage').onclick=()=>spotPage(!suburbs);
function dashboardInfo(){
 const state={engine,beams:high,traction:fleet[model].esp,indL:blink===-1,hazard:blink===2,indR:blink===1};
 for(let id in state){
  $(id).classList.toggle('on',state[id]);$(id).setAttribute('aria-pressed',String(state[id]))
 }
 $('engine').textContent=engine?'Мотор вкл':'Завести';$('beams').textContent=high?'Дальний':'Ближний';
 $('dashInfo').textContent=[!engine?'МОТОР ВЫКЛ':'',!state.traction?'ESP OFF':'',high?'ДАЛЬНИЙ':'',blink&&sin(seconds*8.6)>0?blink===2?'◀  ▶':blink===1?'▶':'◀':''].filter(Boolean).join(' · ')
}
$('dashboard').onclick=()=>{$('switches').hidden=!$('switches').hidden;dashboardInfo()};
$('engine').onclick=()=>{exitRide();engine=!engine;dashboardInfo();unlock()};
$('beams').onclick=()=>{high=!high;dashboardInfo()};
$('traction').onclick=()=>{fleet[model].esp=!fleet[model].esp;dashboardInfo()};
for(const [id,val] of [['indL',-1],['hazard',2],['indR',1]])$(id).onclick=()=>{blink=blink===val?0:val;dashboardInfo()};
function update(dt){
 cover90=clamp(cover90+dt*(storm*(1-air8.rain)*.006-air8.rain*.012),0,1);
 const v=pos.speed,config=fleet[model],stiff=[5.7,8.5,12][config.suspension];
 response10(dt);action5(dt);driveStep(dt);northStep(dt);winterStep(dt);snowStep82(dt);
 const accel=clamp((pos.speed-v)/dt,-12,10);
 const roll=pos.steer*clamp(pos.speed/11,-1,1)*(1+.25*(config.clearance-1))*8/stiff;
 const rate=stiff*stiff;
 rollRate+=dt*((roll-rollMotion)*rate-1.42*stiff*rollRate);
 pitchRate+=dt*((accel*.1-pitchMotion)*rate-1.26*stiff*pitchRate);
 pitchMotion+=dt*pitchRate;rollMotion+=dt*rollRate;
 const gear=floor(abs(pos.speed)/9);
 if(gear>lastGear)shiftDip=1;
 lastGear=gear;shiftDip*=exp(-dt*9);
 settled=clamp(settled+dt*(abs(pos.speed)<.08?storm*(1-air8.rain)/38:-.26-abs(pos.speed)*.05),0,1)
}
const service=[],commuters=[];
function avoidPlayer(c){
 const dx=pos.x-c.x,dy=pos.y-c.y;
 if(abs(dx)>32||abs(dy)>32)return 99;
 const along=sin(c.a)*dx-cos(c.a)*dy,lat=cos(c.a)*dx+sin(c.a)*dy;
 if(along<0||abs(lat)>2.24)return 99;
 return max(0,(along-6.12)*.81)
}
function newService(special,x,y,a,color){
 const c={special,x,y,sx:x,sy:y,a,color,v:0,half:2.4,active:true};
 service.push(c);return c
}
for(const [x,y] of [[0,21],[-672,-154],[672,84],[-168,145]])newService('taxi',x,y,PI,2);
for(const [x,y] of [[0,56],[-672,-184],[672,124],[252,-128]])newService('yard',x,y,0,4);
for(const x of [0,-672,672,-252])newService('plow',x,x?135:85,PI,2);
for(const t of arteries){
 if(t.length<300)continue;
 for(let dir of [-1,1])for(let i=0;i<Math.ceil(t.length/279);i++){
  let a=t.horizontal?PI/2*dir:dir>0?0:PI;
  const c=newService('road',t.x,t.y,a,floor(rnd(0,5)));
  c.route=t;c.dir=t.horizontal?dir:-dir;c.length=t.length;
  c.d=rnd(0,t.length);c.speed=rnd(11,16);commuters.push(c)
 }
}
function serviceTraffic(dt){
 for(const c of service){
  if(c.special==='road'&&((c.route.y===-840&&c.route.horizontal)||(race7&&c.route.x===-420&&c.route.y===-840))){c.active=false;continue}
  if(c.circuit5||c.wreck||c.dispatch6)continue;
  let x=c.sx,y=c.sy;
  if(c.special==='road'){
   const t=c.route,rail=t.horizontal&&(railX-c.x)*c.dir;
   const target=min(avoidPlayer(c),rail>6&&crossingNow(c.x,c.y)?Math.sqrt(max(0,(rail-11)*9)):c.speed);
   c.braking=target<c.v-.2;c.v+=clamp(target-c.v,-7*dt,2.4*dt);
   c.d=(c.d+dt*c.v*c.dir+c.length)%c.length;
   c.x=x+(t.horizontal?c.d:-2*c.dir);c.y=y+(t.horizontal?2*c.dir:c.d);
   c.active=c.d>4&&c.d<c.length-4;continue
  }
  if(c.special==='plow'){
   const far=abs(x)>420;
   const run=far?1300:800;
   c.v=min(6.2,avoidPlayer(c));c.d=((c.d??y+run/2)+dt*c.v)%run;
   c.x=x-2.8;c.y=c.d-run/2;
   if(!x)c.x+=curve(c.y);
   c.a=PI-(x?0:Math.atan(slope(c.y)));
   continue
  }
  const taxi=c.special==='taxi';
  if(c.elapsed==null)c.elapsed=x?abs(x)%39:0;
  let u=c.elapsed;
  const dx=pos.x-c.x,dy=pos.y-c.y;
  const blocked=abs(dx)<6.3&&abs(dy)<8&&(taxi?dy>0:dy<0);
  if(!blocked||!c.active||u<4.5)c.elapsed=(u+dt)%51;
  const wait=taxi?6.8:4.6;
  const f=clamp((u-wait)/2.6,0,1),p=f*f*(3-2*f);
  const merging=taxi?3.2:5.7;
  c.x=x+(taxi?-1:1)*(2.1+merging*(1-p));c.y=y+(taxi?1:-1)*max(0,u-wait)*min(9,(u-wait)*1.6);
  c.a=(taxi?PI:0)-1.9*f*(1-f);
  c.v=min(9,max(0,(u-wait)*3));c.blink=f<1?-1:0;c.phase=u;c.braking=!f;
  if(blocked)c.v=0;c.active=u<14.5;c.boarding=taxi&&u<5.2
 }
}
function localLife(active){
 animals90.length=0;
 for(const c of active){
  if(c.boarding){
   const f=clamp((c.phase-2.8)/2.4,0,1);
   pedestrian(c.x-3.1+f*2.08,c.y-1+f*1.1,1,1,1,floor(seconds*9)%12)
  }
  if(c.special==='plow'){
   local(c.x,c.y,c.a);
   box(-1.43,-2.7,2.89,29,'#07142461');
   sprite(art.ridge,1.58,10,1.54,26,.76);
   for(let i=0;i<9;i++){
    let f=(seconds*1.5+i/9)%1;
    sprite(art.puff,1.44+f*1.2,-2.65+f*3.48,1+f,1.5+f,(1-f)*.77)
   }
  }
 }
 for(const q of crossings){
  if(!near(q.x,q.y,14))continue;
  const i=q.x/block,j=q.y/block;
  if(!litJunction(i,j))continue;
  const phase=((seconds+i*3.86+j*5.52+12)%24+24)%24;
  const f=clamp(phase/8.4,0,1);
  const reverse=(floor((seconds+i*3.86+j*5.52+12)/24)&1)===1;
  pedestrian(q.x+(reverse?-1:1)*(f*15.3-7.65),q.y+11.25,.98,2,reverse?3:1,f<1?floor(seconds*10)%12:0)
 }
 for(const [x,y] of [[7.7,41],[260,-127],[-160,124],[76,43],[176,43],[-8,129],[244,43],[-76,-126],[-244,-210],[328,124],[344,-43],[-679.8,-171],[680,114],[-167,49],[-234,680],[-92,-55]]){
  const u=(seconds*1.21)%52,dir=u<26?1:-1,off=u<26?u-13:39-u;
  const xx=x+.57*sin(seconds*.9),yy=y+off+1.36*dir;
  pedestrian(x,y+off,1.07,abs(round(x))%5,dir>0?2:0,floor(seconds*9)%12);
  if(baking8){
   if(visible(xx,yy,4))animals90.push({x:xx,y:yy,dir,ownerX:x,ownerY:y+off,fur:['#bc8657','#adb3bb','#423531'][abs(round(x))%3]});
   continue
  }
  if(visible(xx,yy,2))foot10(xx,yy,dir>0?2:0,true);
  strut(x,y+off,1,xx,yy,.39,.029,'#b59276');
  local(xx,yy,dir===1?PI:0);
  sprite(art.shade,0,0,.78,1.08,.88);
  for(let n of [-1,1])for(let k of [-1,1])box(n*.14-.044,k*.23+.09*sin(seconds*14+n*k),.096,.18,'#382619');
  local(xx,yy,dir===1?PI:0,.39);
  const fur=['#bc8657','#adb3bb','#423531'][abs(round(x))%3];box(-.18,-.34,.36,.71,fur);disc(0,-.31,.24,fur);disc(0,-.51,.1,'#231e1f');
  for(let n of [-1,1])disc(n*.16,-.19,.084,'#472d22');
  line(0,.27,.15*sin(seconds*11),.65,.095,'#cf9d68')
 }
}
function plowBlade(c){
 local(c.x,c.y,c.a,.51);g.rotate(-.14);
 box(-1.45,-3,3.04,.59,'#ed8131');box(-1.45,-3,3.04,.13,'#c7d7e5');
 for(let i=-1.42;i<1.53;i+=.51)box(i,-2.81,.22,.33,'#f1e9c2')
}
let ambient;
function ambientInit(noise){
 const osc=audio.createOscillator(),music=audio.createOscillator();
 const pass=audio.createGain(),bass=audio.createGain();
 pass.gain.value=bass.gain.value=0;
 const pan=audio.createStereoPanner?.()||audio.createGain();
 osc.type='triangle';osc.connect(pass);pass.connect(pan);music.connect(bass);bass.connect(pan);pan.connect(gain);osc.start();music.start();
 soundInit6(noise);ambient={osc,pass,pan,bass,music,city:noise(410),snow:noise(2780),rail:noise(730)}
}
function ambientTick(t){
 if(!ambient)return;sound6(t);
 const {osc,pan,pass,bass,music,city,snow,rail}=ambient;
 let best=39,other;
 for(const c of [...cars,...service]){
  if(c.hidden||c.active===false||abs(c.x-pos.x)>best||abs(c.y-pos.y)>best||c.v<2)continue;
  const d=hypot(pos.x-c.x,pos.y-c.y);
  if(d<best){best=d;other=c}
 }
 const set=(p,v)=>p.setTargetAtTime(v,t,.046);
 const m=1-best/39;
 if(other){
  const dx=other.x-pos.x,dy=other.y-pos.y;
  const radial=((sin(other.a)*other.v-pos.vx)*dx+(-cos(other.a)*other.v-pos.vy)*dy)/max(.1,best);
  set(osc.frequency,clamp(71+other.v*3-radial*1.8,46,207));
  if(pan.pan)set(pan.pan,clamp((dx*cs-dy*ss)/12,-1,1));
  set(music.frequency,[98,123,147,110,82,110,147,123][floor(seconds*3)%8])
 }
 set(pass.gain,.23*m*m);set(bass.gain,other&&other.color%2===0?.139*m**3*(.6+.4*sin(11*seconds)):0);
 set(city.gain,max(abs(pos.x),abs(pos.y))<425?.11:.044);
 set(snow.gain,(.055+.153*storm)*min(abs(pos.speed)/5,1)*(.68+.32*sin(seconds*34)));
 const d=hypot(pos.x-railX,max(0,abs(trainY()-42-pos.y)-48));
 set(rail.gain,max(0,1-d/131)**2*(1.9+.74*sin(seconds*17)))
}
$('track').onclick=()=>selectRadio(station+1);
$('import').onclick=()=>$('audioFile').click();
$('audioFile').onchange=e=>{
 const files=Array.from(e.target.files||[]);if(!files.length)return;
 for(const old of stations.splice(presetCount))URL.revokeObjectURL(old[2]);
 for(const file of files)stations.push([file.name.replace(/\.[^.]*$/,''),'',URL.createObjectURL(file)]);
 selectRadio(presetCount);e.target.value=''
};
