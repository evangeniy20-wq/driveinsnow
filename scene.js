'use strict';
const screenCanvas=$('city'),mainCtx=screenCanvas.getContext('2d',{alpha:false,desynchronized:false}),art={},paint=[],flakes=[];
let g=mainCtx, cache=new Map(),res=0,stamp=0,resized=true;
let sw=0,sh=0,px=0,py=0,sc=1,dpr=1,R=35,ox=0,oy=0,worldX=0,worldY=0,last=0;
function resize(){
 const vp=window.visualViewport,w=round(vp?.width||innerWidth),h=round(vp?.height||innerHeight);
 const W=max(w,h),H=min(w,h);
 if(!H)return;
 document.body.style.setProperty('--game-w',W+'px');
 document.body.style.setProperty('--game-h',H+'px');
 document.body.classList.toggle('sideways',w<h);
 document.body.style.width=W+'px';document.body.style.height=H+'px';
 dpr=min(pixelCap6,window.devicePixelRatio||1,[1.15,1.65,2][quality],Math.sqrt([760000,1540000,2350000][quality]/(W*H)));
 sw=screenCanvas.width=round(W*dpr);sh=screenCanvas.height=round(H*dpr);
 for(let t of cache.values())t.c.width=t.c.height=1;cache.clear();resized=true;res=sw<sh?max(sw/22.6,sh/48):max(sw/56,min(sw/41.5,sh/22.5));
 flakes.length=0;
 for(let i=0;i<clamp(W*H/735,410,1150);i++)flakes.push({x:rand(0,sw),y:rand(0,sh),a:rand(0,TAU),z:rand(.2,1.3)})
}
let pendingResize=0;
function fitScreen(){
 if(!pendingResize)pendingResize=requestAnimationFrame(()=>{pendingResize=0;resize()})
}
resize();
for(const e of ['resize','orientationchange','fullscreenchange','pageshow'])addEventListener(e,fitScreen);
window.visualViewport?.addEventListener('resize',fitScreen);
function surface(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c
}
function halo(color,type=0){
 return surface(256,256,(c,w,h)=>{
  let gradient=c.createRadialGradient(128,128,0,128,128,128);
  const pts=type===1?[[0,1],[.12,.62],[.27,.39],[.51,.19],[.78,.057],[1,0]]:
  type===2?[[0,1],[.4,.88],[.67,.67],[1,0]]:
  [[0,1],[.12,.85],[.38,.54],[.7,.16],[1,0]];
  for(let [s,a] of pts)gradient.addColorStop(s,'rgba('+color+','+a+')');
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
 })
}
function prep(){
 art.green=halo('29,255,158',1);art.warm=halo('255,165,83');art.glow=halo('255,121,25',1);art.yellow=halo('255,194,81',1);art.blue=halo('103,197,255',1);
 art.light=halo('198,233,255',1);art.red=halo('255,12,10',1);art.shadow=halo('0,6,20');art.shade=halo('0,5,11',2);
 art.puff=halo('177,205,231');art.snowdot=halo('255,255,255',2);
 art.fog=halo('202,213,233',0);
 for(let warm of [0,1]){
  const hue=warm?'255,207,146':'225,238,255';
  art['cone'+warm]=surface(240,260,(c,w,h)=>{
   let data=c.createImageData(w,h);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    let t=j/h,dx=(i/w-.5)/(.021+t*.47),z=exp(-2.39*dx*dx)*(1-t**4)*min(1,28*t)*(.94-.28*t);
    const o=(j*w+i)*4;
    data.data.set([warm?255:224,warm?205:237,warm?138:255,round(250*z)],o)
   }
   c.putImageData(data,0,0)
  });
  art['pool'+warm]=halo(hue);
  art['aura'+warm]=halo(hue,1)
 }
 art.glint=surface(240,240,(c,w,h)=>{
  c.translate(120,120);
  for(let i=0;i<4;i++){
   let d=c.createLinearGradient(0,0,0,110);d.addColorStop(0,'rgba(255,244,206,.93)');d.addColorStop(.24,'rgba(255,211,132,.3)');d.addColorStop(1,'rgba(250,177,73,0)');
   c.fillStyle=d;c.beginPath();c.moveTo(-5,0);c.lineTo(0,110);c.lineTo(5,0);c.fill();c.rotate(PI/2)
  }
 });
}
function loadImg(src){
 return new Promise((resolve,reject)=>{let b=new Image();b.onload=()=>resolve(b);b.onerror=()=>reject(src);b.src=src})
}
async function start(){
 prep();winterMaterials();
 let names=['jet','engine','carriage','transit','crowd','station','ferry','floes','join','wet','zebra','snowpack','pave','water','ice','sedan'];
 for(let i=0;i<6;i++)names.push('fir'+i);
 for(let i=0;i<5;i++)names.push('block'+i,'wall'+i,'roof'+i);
 for(let i=1;i<=4;i++)names.push('model'+i);
 await Promise.all(names.map(async n=>{art[n]=await loadImg('a/'+n+'.webp')}));
 try{art.gtr=await loadImg('a/gtr.webp')}catch{console.warn('BMW · векторный кузов')}
 winterLight71();
 art.road=art.wet;art.field=art.snowpack;art.cross=art.join;
 // Muted, unlit vehicles in the snow along the street.
 for(let k=0;k<4;k++){
  const n=round(((yaw+PI*k*.5)/TAU)*100)%100;
  paint[k]=surface(256,256,(c,w,h)=>{
   c.drawImage(art.sedan,n%10*256,floor(n/10)*256,256,256,0,0,w,h);
   let data=c.getImageData(0,0,w,h),a=data.data;
   for(let i=0;i<a.length;i+=4){
    let u=(a[i]+a[i+1]+a[i+2])/3;
    if(a[i]>a[i+1]*1.7)u=21;
    a[i]=u*.62+10;a[i+1]=u*.75+14;a[i+2]=u*.85+25
   }
   c.putImageData(data,0,0)
  })
 }
 restoreDrive();ready=true;
 if(location.hash==='#radio'){station=4;openRadio()}
 radioLabel();
 addEventListener('hashchange',()=>{
  // Start with a clean simulation when leaving the test drive, even on Back.
  if(demo81){location.reload();return}
  if(!studioMode){saveDrive();openLink7()}
 });
 openLink7();info();$('load').hidden=true;requestAnimationFrame(frame)
}
function openLink7(){
 const preview=location.hash.slice(1);
 const id=routes10.indexOf(preview);
 if(id>=0){
  demo81=true;$('new').textContent='Выйти из демо';$('saveHint').hidden=true;
  const k=start10+id;model=id===4?9:8;lens=0;engine=true;fuel7=100;far=true;zoomFactor=.86;view.z=.86;
  hourMode=[1,4,7].includes(id)?1:4;climate=1;storm=.23;wet6=.58;
  toSpot(...dests[k].slice(1));arrive10(k);changeHour();report8();$('lens').querySelector('span').textContent=lensNames[lens];announce(dests[k][0]);return
 }
 if(preview==='manhunt'){
  demo81=true;$('new').textContent='Выйти из демо';$('saveHint').hidden=true;
  model=11;lens=0;engine=true;fuel7=100;far=true;zoomFactor=.78;view.z=.8;climate=1;hourMode=1;
  toSpot(-82,59,0);rotateCam(.21);hot6=true;hotLabel6();heat6=5;distance6=70;
  route6.push({x:-82,y:129,d:0},{x:-82,y:59,d:70});
  Object.assign(patrol6[0],{active:true,x:-82,y:81,a:0,v:17,d6:48});
  pos.vy=-15;changeHour();report8();$('lens').querySelector('span').textContent=lensNames[lens];announce('Максимальный розыск');return
 }
 if(['chase','port','forest'].includes(preview)){
  const day=preview==='forest',pursuit=preview==='chase';
  demo81=true;$('new').textContent='Выйти из демо';$('saveHint').hidden=true;
  model=day?8:9;lens=0;engine=true;fuel7=100;far=true;view.z=.77;manualUntil=0;
  climate=1;hourMode=day?3:4;storm=.17;wet6=day?.08:.47;
  Object.assign(air8,{travel:81,rain:0,fog:.045,depth:day?.49:.16,state:1,gust:.12,ice:0,temperature:-6,snow:storm});
  toSpot(...(day?[-420,-831,0]:pursuit?[2,-9,0]:[120,82,-PI/2]));
  rotateCam(pursuit?.33:.65);zoomFactor=.89;
  if(pursuit){
   hot6=true;hotLabel6();heat6=1.5;distance6=44;
   route6.push({x:2,y:35,d:0},{x:2,y:-9,d:44});
   Object.assign(patrol6[0],{active:true,x:2,y:10,a:0,v:22,d6:25});
   const cross=cars.find(c=>c.axis&&c.street===0&&c.dir>0&&!c.bus);
   Object.assign(cross,{x:-2.3,v:11,hidden:false});alignVehicle(cross)
  }
  changeHour();report8();$('lens').querySelector('span').textContent=lensNames[lens];
  announce(day?'Лесной кордон':pursuit?'Погоня · держи газ':'Речной причал');return
 }
 const area=['mall','market','snowballs','arcade','shops','rocks'].indexOf(location.hash.slice(1));
 if(area!==-1){
  const spot=dests[districtStart83+area],day=area===2||area===5;
  demo81=true;$('new').textContent='Выйти из демо';$('saveHint').hidden=true;
  model=5;lens=0;engine=true;fuel7=100;far=false;view.z=1;manualUntil=0;
  climate=1;hourMode=day?3:4;storm=.17;wet6=day?.08:.47;
  Object.assign(air8,{travel:81,rain:0,fog:.045,depth:day?.49:.16,state:1,gust:.12,ice:0,temperature:-6,snow:storm});
  toSpot(...spot.slice(1));zoomFactor=1.05;districtCam83(districtStart83+area);
  changeHour();report8();$('lens').querySelector('span').textContent=lensNames[lens];
  announce(spot[0]+' · пробная поездка');return
 }
 const wet=location.hash==='#slush',powder=location.hash==='#powder';
 if(wet||powder||location.hash==='#sunset'){
  demo81=true;$('new').textContent='Выйти из демо';$('saveHint').hidden=true;
  model=5;lens=6;hourMode=4;climate=1;
  far=false;zoomFactor=1;view.z=1;manualUntil=0;engine=true;fuel7=100;
  storm=.16;wet6=.33;Object.assign(air8,{travel:81,rain:0,fog:.048,gust:.12,ice:0,depth:.19,state:1,temperature:-5,snow:.16});
  if(wet){
   hourMode=4;climate=5;storm=.37;wet6=.91;zoomFactor=1.28;
   Object.assign(air8,{rain:.86,fog:.16,gust:.29,depth:.11,state:5,temperature:-1,snow:.37});
   toSpot(2,45,0);rotateCam(.56)
  }else if(powder){
   hourMode=3;climate=2;storm=.57;wet6=.19;lens=0;zoomFactor=1.19;
   Object.assign(air8,{rain:0,fog:.14,gust:.21,depth:.93,state:2,temperature:-7,snow:.57});
   toSpot(...dests[1].slice(1));rotateCam(.75)
  }else toSpot(142,82,-PI/2);
  if(wet||powder){
   if(!quality){quality=1;labelQuality();resize()}
   Object.assign(fleet[5],{paint:0,spoiler:2,clearance:0,wheels:1})
  }
  changeHour();report8();$('lens').querySelector('span').textContent=lensNames[lens];
  announce((wet?'Мокрый асфальт':powder?'Свежий снег':'Закат на мосту')+' · пробная поездка');return
 }


 if(location.hash==='#gtr'){
  setPause(true);$('menu').hidden=true;$('garage').hidden=false;preview=5;showroom()
 }
 const target={lake:20,winter:21,view:22,parking:23,forest:24,race:25,pass:26,fuel:27}[location.hash.slice(1)];if(Number.isInteger(target))toSpot(...dests[target].slice(1))
}
const propCells=new Map();
for(const o of objects){
 const key=floor(o.x/64)*1000+floor(o.y/64);
 if(!propCells.has(key))propCells.set(key,[]);
 propCells.get(key).push(o)
}
function localProps(r){
 const cells=[];
 for(let i=floor((view.x-r)/64);i<=floor((view.x+r)/64);i++)for(let j=floor((view.y-r)/64);j<=floor((view.y+r)/64);j++){
  const list=propCells.get(i*1000+j);if(list)cells.push(list)
 }
 return cells
}
function near(x,y,extra=0){return abs(x-view.x)<R+extra&&abs(y-view.y)<R+extra}
function visible(x,y,m=10){
 if(project8)return screen8(x,y,m);
 let dx=x-view.x,dy=y-view.y;
 return abs(cs*dx-ss*dy)<sw/(2*sc)+m&&abs(ss*dx+cs*dy)<sh/(1.2*sc)+m
}
function X(x,y,z=0){return project8?px8(x,y,z):ox+sc*(cs*x-ss*y)}
function Y(x,y,z=0){return project8?py8(x,y,z):oy+sc*(pitch*(ss*x+cs*y)-z*lift)}
function base(){g.setTransform(sc*cs,sc*ss*pitch,-sc*ss,sc*cs*pitch,ox,oy)}
function local(x,y,a=0,z=0){
 let ca=cos(a+yaw),sa=sin(a+yaw);
 const s=project8?scale8(x,y,z):sc,p=project8?eye8.p:pitch;
 g.setTransform(s*ca,s*sa*p,-s*sa,s*ca*p,X(x,y,z),Y(x,y,z))
}
function flat(x,y,z=0){const s=project8?scale8(x,y,z):sc;g.setTransform(s,0,0,s,X(x,y,z),Y(x,y,z))}
function sprite(im,x,y,w,h=w,alpha=1){
 g.globalAlpha=clamp(alpha*(g.globalCompositeOperation==='lighter'?(g===mainCtx||baking8?sky.lights:.55):1),0,1);g.drawImage(im,x-w*.5,y-h*.5,w,h);g.globalAlpha=1
}
function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function disc(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function line(x1,y1,x2,y2,width,color){g.lineWidth=width;g.strokeStyle=color;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function strut(x,y,z,x2,y2,z2,w,col){
 g.setTransform(1,0,0,1,0,0);line(X(x,y,z),Y(x,y,z),X(x2,y2,z2),Y(x2,y2,z2),max(w*sc,.7),col)
}
function tileGround(){
 base();g.globalCompositeOperation='source-over';g.globalAlpha=1;
 let r=R+4;
 for(let x=floor((view.x-r)/16)*16;x<=view.x+r;x+=16)
  for(let y=floor((view.y-r)/16)*16;y<=view.y+r;y+=16){
   if(!visible(x+8,y+8,15))continue;
   g.drawImage(art.field,x-.04,y-.04,16.08,16.08)
  }
 if(near(126,view.y,43)){
  for(let y=floor((view.y-R)/24)*24;y<=view.y+R;y+=24){
   if(y< -432||y>=432)continue;
   for(let x=96;x<156;x+=20)g.drawImage(art.water,x-.025,y-.03,20.05,24.06);
   if(!bridges.some(k=>abs(k*block-y-12)<13)){
    sprite(art.floes,107+14*(1+sin(y)),y+12,21,21,.47);
   }
   if(y===48||y===72||y===96){
    if(y===48)sprite(art.floes,132,64,28,21,.94);
    if(y===96)sprite(art.floes,127,101,19,12,.84)
   }
   for(let x of [96,156]){
    box(x-.32,y,.65,24.1,'#243047');box(x-.18,y,.34,24.1,'#95b0c9');
    for(let b=0;b<24;b+=2)box(x-.38,y+b,.8,.42,'#29394c')
   }
  }
 }
 for(let p of parks){
  if(!near(p.x,p.y,36)||!p.winter)continue;
  const {x,y}=p;
  for(let a=-32;a<32;a+=16){
   g.drawImage(art.pave,x+a,y-2.6,16.08,5.2);
   g.drawImage(art.pave,x-2.6,y+a,5.2,16.08)
  }
  disc(x,y,16.9,'#51667a');disc(x,y,16.05,'#c7e6ff');disc(x,y,15.7,'#294a64');
  g.save();g.beginPath();g.arc(x,y,15.35,0,TAU);g.clip();g.drawImage(art.ice,x-15.5,y-15.5,31,31);
  disc(x,y,5.1,'#bcd4dd');disc(x,y,4.7,'#465e71');disc(x,y,4.4,'#accbe1');g.restore();
  for(let i=0;i<60;i++){
   const xx=x+cos(i*TAU/60)*16.22,yy=y+sin(i*TAU/60)*16.22;
   sprite(i%2?art.blue:art.yellow,xx,yy,3,3,.78);disc(xx,yy,.13,i%2?'#bafaff':'#ffe6ad')
  }
 }
 if(near(13,-84,90)){
  base();
  for(let y=-159;y<-9;y++){
   if(abs(view.y-y)>R+3)continue;
   const x=curve(y),dy=curve(y+1)-x,w=Math.sqrt(1+dy*dy);
   g.save();g.transform(w,0,dy,1,x,y);
   g.drawImage(art.road,0,(y+159)%22*art.road.height/22,art.road.width,art.road.height/22,-9,-.055,18,1.12);
   g.restore()
  }
 }
 if(view.y-R<-lim+10){
  for(let i=8;i<532;i++){
   const p=forest[i],q=forest[i+1];
   if(!visible(p.x,p.y,15))continue;
   const d=hypot(q.x-p.x,q.y-p.y);
   local(p.x,p.y,p.a);
   g.drawImage(art.road,0,(539-i)%22*art.road.height/22,art.road.width,art.road.height/22,-9,-d-.13,18,d+.26)
  }
 }
 for(let t of tiles){
  if(t.hor?(abs(t.x-view.x)>R+34||abs(t.y-view.y)>R+15):(abs(t.y-view.y)>R+34||abs(t.x-view.x)>R+15))continue;
  local(t.x,t.y,t.hor?PI/2:0);
  for(let k=-33;k<33;k+=22){
   if(!t.bridge){g.globalAlpha=.44;g.drawImage(art.pave,-10.65,k-.038,21.3,22.076);g.globalAlpha=1}
   if(t.bridge)g.drawImage(art.road,44,0,704,968,-8,k-.035,16,22.07);else g.drawImage(art.road,-9,k-.035,18,22.07)
  }
  if(!t.bridge)for(let k of [-32.2,29.08]){g.globalAlpha=.48;g.drawImage(art.zebra,-7,k,14,2.52);g.globalAlpha=1}
  for(let k of [-1,1]){
   if(!t.bridge)box(k>0?-5.75:.22,k*28.2,5.53,.168,'#ced4d881');
   if(t.bridge){box(k*7.82-.35,-33,.7,66,'#192639');box(k*7.82-.19,-33,.35,66,'#b5ccde')}
  }
 }
 base();
 for(let p of crossings){
  if(!visible(p.x,p.y,16))continue;
  g.drawImage(art.cross,p.x-9.04,p.y-9.04,18.08,18.08)
 }
 frozenStreets();drawProvince();districts6();ground7();ground83();marks90();base();
 for(const cell of localProps(R+34))for(let o of cell){
  if(!visible(o.x,o.y,30))continue;
  if(o.t===0)sprite(art.shadow,o.x+.6,o.y+.85,o.size*10,o.size*10,.69);
  else if(o.t===2){
   box(o.x-o.w*.5-.8,o.y-o.d*.5-.5,o.w+1.6,o.d+1.4,'#14223495');
   sprite(art.shade,o.x,o.y+1,o.w*1.65,o.d*1.69,.58)
  }else sprite(art.shade,o.x,o.y+.3,2.1,1.48,.67)
 }
}
function lighting(){
 base();g.globalCompositeOperation='lighter';
 for(let b of houses){
  if(!visible(b.x,b.y,23))continue;
  for(let s of [-1,1]){
   sprite(art.warm,b.x+10,b.y+s*6,7,9,.09);
   sprite(art.warm,b.x+s*5,b.y+11,8,7,.082)
  }
 }
 for(let l of lamps){
  if(l.fall)continue;
  if(!visible(l.x,l.y,18))continue;
  const {ox:x,oy:y}=l,id=Number(l.warm),pool=art['pool'+id];
  if(l.kind){sprite(art.yellow,x,y,10,10,.25);continue}
  sprite(pool,x,y,23.5,23.5,.327);
  sprite(pool,x,y,11.8,11.8,.4);
  sprite(pool,x,y,6.1,6.1,.19);
  const dx=cos(l.rot),dy=sin(l.rot);
  // Light reflected from the grooved slush on the road
  local(x+dx*2.7,y+dy*2.7,l.rot);
  sprite(pool,0,0,9,15,.113);
  sprite(art.spec,0,0,4.5,12,.37);
  for(let i=0;i<16;i++){
   const k=sin(i*25.36+x+y)*2.65;
   sprite(pool,k,.83*cos(i*24),.036+.22*abs(sin(i*3.13)),6+2*sin(4*i),.123)
  }
  base()
 }
 g.globalCompositeOperation='source-over'
}
function river(){
 if(!near(126,view.y,44))return;
 for(let side of [-1,1]){
  const x=126+side*28;
  if(!near(x,view.y,11))continue;
  for(let y=floor((view.y-R-7)/3)*3;y<view.y+R+7;y+=3){
   if(abs(y)>432||bridges.some(k=>abs(k*block-y)<10.3))continue;
   local(x,y);
   box(-.44,0,.88,3.04,'#27354a');box(-.3,0,.6,3.04,'#53627a');
   strut(x,y,0,x,y,1.1,.2,'#192330');
   strut(x,y,1,x,y+3,1,.11,'#172a43');
   strut(x,y,.5,x,y+3,.5,.068,'#172a43');
   if(y%12===0){
    flat(x,y,1.2);disc(0,0,.12,'#ffd392');
    g.globalCompositeOperation='lighter';
    sprite(art.yellow,0,0,2.4,2.4,.63);
    local(x-side*2.5,y,0);
    sprite(art.warm,0,0,7,2.2,.22);
    g.globalCompositeOperation='source-over'
   }
  }
 }
 for(const b of decks){
  if(!near(b.x,b.y,42))continue;
  for(let d of [-1,1]){
   const y=b.y+7.8*d;
   base();box(b.x-27,y+.28,54,.54,'#192332');
   if(d>0){
    box(b.x-27,y+.6,54,1.5,'#07152292');
    sprite(art.shadow,b.x,y+1,60,8,.53);
   }
   for(let z=-27;z<27;z+=3){
    const x=b.x+z;
    strut(x,y,0,x,y,1.16,.19,'#263345');
    strut(x,y,1.09,x+3,y,1.09,.135,'#96acbc');
    strut(x,y,.61,x+3,y,.61,.09,'#162745');
    flat(x,y,1.2);disc(0,0,.13,'#fffada');
    g.globalCompositeOperation='lighter';
    sprite(art.light,0,0,1.9,1.9,.55);
    local(x,y+d*2.1,PI/2);
    sprite(art.light,0,0,7.44,2.6,.18);
    g.globalCompositeOperation='source-over'
   }
  }
 }
}
function lamp(l,post=false){
 if(l.fall)return fallenPole(l);
 const {x,y,size:h,ox:u,oy:v}=l,id=Number(l.warm);
 const len=h*lift;
 if(!l.kind&&!post){
  local(x,y,l.rot);line(0,0,-4,0,.112,'#14152080')
 }
 strut(x,y,0,x,y,h-.62,.112,'#0d101c');
 strut(x-.035,y,0,x-.035,y,h-.62,.027,'#848286');
 strut(x,y,0,x,y,.81,.19,'#19202d');
 if(!l.kind){
  strut(x,y,h-.64,u,v,h,.089,'#161b25');
  strut(x,y,h-.61,u,v,h+.04,.031,'#6d717a')
 }
 flat(u,v,h);if(sky.night<.025){box(-.38,-.1,.76,.19,'#667281');return}
 g.globalCompositeOperation='lighter';
 if(!post)sprite(art['cone'+id],0,len*.535,len*1.42,len*1.1,.362);
 sprite(art['aura'+id],0,.15,4.35,4.35,.49);
 sprite(art['aura'+id],0,.12,1.54,1.54,.79);
 g.globalCompositeOperation='source-over';
 if(l.kind)disc(0,0,.15,'#fffada');
 else{
  local(u,v,l.rot,h);box(-.49,-.14,.86,.29,'#252432');
  flat(u,v,h);line(-.235,.133,.226,-.012,.086,id?'#fff5cd':'#fff');
  g.globalCompositeOperation='lighter';sprite(art['aura'+id],0,0,1.046,.48,.8);
  g.globalCompositeOperation='source-over'
 }
}
function house(b){
 flat(b.x,b.y,7);sprite(art['block'+b.kind],0,0,38);shop(b)
}
function rail(o){
 let x=o.x,y=o.y-o.size*.5;
 for(let t=0;t<=o.size;t+=2)strut(x,y+t,0,x,y+t,.72,.061,'#202632');
 strut(x,y,.71,x,y+o.size,.71,.097,'#252b37');
 strut(x,y,.772,x,y+o.size,.772,.028,'#a5a9ae');
 strut(x,y,.318,x,y+o.size,.318,.053,'#383d47')
}
function propDraw(o){
 const {t,x,y,size,kind,rot}=o;
 if(t===0){
  flat(x,y);
  const w=size*6.92;
  g.save();g.transform(1,0,.022*storm*sin(x+y+seconds*1.6),1,0,0);pineLight(kind,w);g.restore();
  if(kind===3||kind===5){
   g.globalCompositeOperation='lighter';sprite(art.glow,0,-2.4*size,6*size,6*size,.095);g.globalCompositeOperation='source-over'
  }
 }
 if(t===1)lamp(o);
 if(t===2)house(o);
 if(t===3){
  local(x,y,rot);box(-.39,-1.23,.86,2.58,'#162439');
  local(x,y,rot,.56);
  for(let i=0;i<4;i++)box(-.32+i*.18,-1.16,.135,2.32,i===0?'#abacaf':'#764f3e');
  for(let i of [-.88,.88])box(-.38,i,.81,.11,'#1c2a39')
 }
 if(t===4){
  strut(x,y,0,x,y,2.61,.062,'#151921');flat(x,y,2.45);
  box(-.301,-.36,.62,.714,'#6e768a');box(-.262,-.32,.54,.64,'#152c56');
  g.fillStyle='#92939d';g.beginPath();g.moveTo(0,-.242);g.lineTo(.203,.167);g.lineTo(-.203,.167);g.fill()
 }
 if(t===7){
  strut(x,y,0,x,y,1.07,.135,'#bac9dc');flat(x,y,.91);
  box(-.09,-.09,.18,.27,'#131d30');disc(0,0,.068,kind>0?'#ffd3a0':'#ff7352')
 }
 if(t===5)rail(o);
 if(t===6){
  for(let i of [-1.6,1.6])strut(x+i,y,0,x+i,y,2.6,.076,'#192131');
  g.setTransform(sc*cs,sc*ss*pitch,0,lift*sc,X(x,y),Y(x,y,2.41));
  box(-2.321,-.72,4.642,1.29,'#abb5ba');box(-2.28,-.672,4.56,1.191,'#1b3457');
  g.fillStyle='#dee5e9';g.font='bold .42px Arial';g.textAlign='center';g.fillText('НАБЕРЕЖНАЯ',-.34,.08);line(1.43,.17,1.93,-.33,.073,'#dee5e9');line(1.51,-.33,1.93,-.33,.073,'#dee5e9');line(1.93,.11,1.93,-.33,.073,'#dee5e9');
 }
}
function beams(c,main){
 const k=(main?.76:.44)*(.09+.91*sky.night),len=main?(high?29:18.4):13;
 g.globalCompositeOperation='lighter';
 for(let i of [-1,1]){
  const tx=i*(c.bus?.93:.73),ext=c.bus?1.95:0;
  local(c.x,c.y,c.a,.51);
  g.translate(tx,-2.18-ext);g.rotate(i*.065);
  g.globalAlpha=k*(.87+.12*storm);g.drawImage(art.beam,-4.9,-len,9.8,len);
  local(c.x,c.y,c.a);sprite(art['pool0'],tx,-6-ext,3.2,10.6,k*.137);
  sprite(art['pool0'],tx,-2.7-ext,1.15,2.04,k*.35);
  const b=main?braking:c.braking;reflection(c,tx,ext,b,main);
  sprite(art.red,tx,3.45+ext,b?3.9:2.91,b?6.6:5,k*(b?.66:.43));
  sprite(art.red,tx,3.66+ext,.47,4.35,b?.53:.21)
 }
 g.globalCompositeOperation='source-over'
}
function drawCar(c,main){
 if(c.freight)return truck7(c);
 if(c.bus)return busBody(c);
 if(c===fire10)return fireBody10(c);if(c.special==='plow')plowBlade(c);
 const k=main?1.06:.966;
 local(c.x,c.y,c.a);
 sprite(art.shade,0,.27,k*2.64,k*5.7,.98);sprite(art.shade,0,.18,k*3.45,k*7,.98);sprite(art.shade,0,.16,k*2.96,k*6.4,.956);
 const ang=(c.a+yaw)/TAU,idx=(round(ang*100)%100+100)%100;
 const size=6.4*k;
 const {lum,warm,dx,dy}=lamp71(c);
 flat(c.x,c.y);
 if(c.park){
  const n=(round(c.a*2/PI)%4+4)%4;
  body5(c,c.type90!=null?trafficTile90(c,idx):!c.wreck&&abs(yaw-.754)<.001?paint[n]:paintCar(idx,4),0,-.6*k,size,size,.7+.3*lum);
  carExtras(c);frost6(c);return
 }
 const a=(ang*100-round(ang*100))*TAU/100;g.rotate(a*.8);
 // Desaturate reflections in the gaps between lamps.
 if(!main)body5(c,trafficTile90(c,idx),0,-.6*k,size,size,.74+lum*.26);
 else renderPlayer(idx,k,lum);
 g.globalCompositeOperation='lighter';
 if(main||lum>.08){
  const u=(ss*dy-cs*dx)*.058,v=-(ss*dx+cs*dy)*.03;
  sprite(warm?art.warm:art.light,u,v-1.11,1.82,.83,(main?.08:0)+lum*.32)
 }
 local(c.x,c.y,c.a,.696*k);
 for(let d of [-1,1]){
  if(cos(c.a+yaw)>.2){
   sprite(art.red,d*.68*k,2.41*k,1.56,1.07,(main?braking:c.braking)?.86:.48);
   sprite(art.red,d*.68*k,2.41*k,.76,.26,.7)
  }else sprite(art['aura0'],d*.728*k,-2.32*k,1.59,1.22,.84)
 }
 addLights(c,main);g.globalCompositeOperation='source-over';carExtras(c);livery6(c);custom7(c,main)
}
// The orthographic scene is static between car passes. Cache world-space squares
// with an overlap so subpixel camera motion never exposes tile edges.
const TILE=448, BORDER=3;
function paintTile(i,j,scale){
 const anchorX=(i+.5)*TILE/scale,anchorY=(j+.5)*TILE/(scale*pitch);
 const prevCtx=g,old=[view.x,view.y,sw,sh,sc,R,ox,oy];
 const side=TILE+2*BORDER;
 let c=document.createElement('canvas');c.width=side;c.height=side;
 g=c.getContext('2d',{alpha:false});
 view.x=cs*anchorX+ss*anchorY;view.y=cs*anchorY-ss*anchorX;
 sc=scale;sw=sh=side;R=side*1.04/sc;
 ox=BORDER-i*TILE;oy=BORDER-j*TILE;
 tileGround();river();

 for(const cell of localProps(R+22))for(const o of cell)if(o.t>2&&visible(o.x,o.y,19))propDraw(o)
 g=prevCtx;
 [view.x,view.y,sw,sh,sc,R,ox,oy]=old;
 return c
}
function backdrop(){
 // The far camera covers many blocks. Bound cached tile density to the detail
 // the road texture can display, especially on high-DPI phones.
 const scale=min(res,baking8&&horizon81()?(cpu8?10:17):quality===2?42:quality?34:22,sc<res*.65?res*.66:res);
 const ratio=sc/scale,blockPx=TILE*ratio;
 const ang=yaw,d=cos(ang-.754),e=sin(ang-.754);
 const ex=abs(d)*sw*.51+abs(e)*sh*.57/pitch+5,ey=abs(e)*sw*.51*pitch+abs(d)*sh*.57+5;
 rotateCam(.754);
 const xx=sc*(cs*view.x-ss*view.y),yy=sc*pitch*(ss*view.x+cs*view.y);
 const u0=floor((xx-ex)/blockPx),u1=floor((xx+ex)/blockPx),v0=floor((yy-ey)/blockPx),v1=floor((yy+ey)/blockPx);
 g.setTransform(d,pitch*e,-e/pitch,d,ox,oy);
 g.globalCompositeOperation='source-over';
 stamp++;
 for(let i=u0;i<=u1;i++)for(let j=v0;j<=v1;j++){
  const key=(baking8?'3d':'flat')+scale+'_'+i+','+j;
  let t=cache.get(key);
  if(!t){t={c:paintTile(i,j,scale)};cache.set(key,t)}
  t.stamp=stamp;
  const border=ratio*BORDER;
  g.drawImage(t.c,i*blockPx-border,j*blockPx-border,blockPx+border*2,blockPx+border*2)
 }
 rotateCam(ang);g.resetTransform();
 const limit=max(23,(u1-u0+1)*(v1-v0+1)+9);
 if(cache.size>limit)for(let [k,t] of [...cache].sort((a,b)=>a[1].stamp-b[1].stamp)){
  if(cache.size<=limit)break;
  if(t.stamp!==stamp){t.c.width=t.c.height=1;cache.delete(k)}
 }
}
// Look along the orthographic camera ray. Fade a foreground building before
// its roof can obscure the player. The footprint remains solid and visible.
function houseOpacity(b){
 const dx=b.x-pos.x,dy=b.y-pos.y;
 const a=abs(ss)<.00001?.00001:ss,c=abs(cs)<.00001?.00001:cs;
 const x=dx/a,y=dy/c,hx=(b.w/2+.24)/abs(a),hy=(b.d/2+.24)/abs(c);
 const enter=max(x-hx,y-hy,0),leave=min(x+hx,y+hy,(homeHeight(b))*lift/pitch);
 if(dx*ss+dy*cs<0)return 1;
 const f=clamp((enter-leave-1.6)/4.3,0,1);
 return .075+.925*f*f*(3-2*f)
}
function streetLayers(active){
 const queue=[];for(const part of parts6)if(visible(part.x,part.y,5))queue.push({depth:part.x*ss+part.y*cs,part});
 for(const vent of vents)if(visible(vent.x,vent.y,8))queue.push({depth:vent.x*ss+vent.y*cs,vent});
 for(const cell of localProps(R+34))for(const o of cell){
  if(!visible(o.x,o.y,o.t===2?31:o.t===0?17:11))continue;
  if(o.t!==2&&o.t!==0&&o.t!==1)continue;
  queue.push({depth:o.x*ss+o.y*cs,prop:o})
 }
 const push=o=>queue.push({depth:o.x*ss+o.y*cs,prop:o});
 localTrees(view.x,view.y,R+18,o=>{if(visible(o.x,o.y,16))push(o)});
 for(const o of outposts)if(visible(o.x,o.y,o.h+23))push(o);
 for(const c of parked)if(visible(c.x,c.y,7))queue.push({depth:c.x*ss+c.y*cs,car:c});
 for(const c of [...active,pos])queue.push({depth:c.x*ss+c.y*cs,car:c});
 for(const b of stops)if(visible(b.x,b.y,10))queue.push({depth:b.x*ss+b.y*cs,stop:b});
 life10(queue);props7(queue);queueLake(queue);queue.sort((a,b)=>a.depth-b.depth);
 for(const item of queue){
  if(item.show){item.show();continue}
  if(item.vent){ventSteam(item.vent);continue}
  if(item.part){drawPart6(item.part);continue}
  if(item.car){drawCar(item.car,item.car===pos);continue}
  if(item.stop){drawStops([item.stop]);passengers(item.stop);continue}
  const o=item.prop;
  if(o.t===2||o.t===8){const alpha=houseOpacity(o);
   if(o.retail)retailFlat83(o,alpha);
   else{
    drawBlock(o,alpha);roof10(o,alpha);
    if(o.shops83&&alpha>.72){
     for(const f of o.shops83)if(f.u*cs-f.v*ss>.05)signFlat83(f,f.id,f.span*1.6,f.base+.12,.18,3.54)
    }else neonShop7(o)
   }
  }else if(o.t===0){
   const dx=o.x-pos.x,dy=o.y-pos.y,front=dx*ss+dy*cs;
   const shade=front>0&&front<o.size*13&&abs(dx*cs-dy*ss)<o.size*2.7;
   if(shade)g.globalAlpha=.32;
   propDraw(o);g.globalAlpha=1
  }else lamp(o)
 }
}

function scene(){
 ox=sw*.5-sc*(cs*view.x-ss*view.y)+bump*rand(-3,3);
 oy=sh*.554-sc*pitch*(ss*view.x+cs*view.y)+bump*rand(-3,3);
 R=hypot(sw,sh/pitch)*.535/sc;
 backdrop();lightGround();drawCovers();riverLife();raceTracks();ruts82();
 if(near(126,view.y,35)){
  base();g.globalCompositeOperation='lighter';
  for(let n=0;n<260;n++){
   const x=99+(n*31.29)%54,y=37.221*n%885-440;
   if(!visible(x,y,1)||bridges.some(k=>abs(k*block-y)<10.3))continue;
   const f=.5+.5*sin(lightTime*1.78+n*73);
   sprite(art.light,x+f*.23,y+f*.25,1.9,.26,.45*f)
  }
  g.globalCompositeOperation='source-over'
 }
 const active=cars.filter(c=>!c.hidden&&visible(c.x,c.y,18));
 for(const c of service)if(c.active&&visible(c.x,c.y,25))active.push(c);
 for(const f of iceFields)if(visible(f.x,f.y,9)){
  local(f.x,f.y,f.a);sprite(art.slick,0,0,3.8,14,.62*freeze)
 }
 weather7(active);iceLight71(active);lakeGround();street6(active);localLife(active);festival();
 for(let c of active)if(c.special!=='meet'||abs(c.x-612)>34&&c.y%3<1)beams(c,false);
 beams(pos,true);shadows71(active);barriers();
 ground10(active);drawSignals();drawWalkers();city8();life83();exhaust(active);wheelDust(active);
 outside90();streetLayers(active);over10();chimney83();extra7();sparks5();air6();airport();for(const b of billboards)board(...b);scattering();
 base();
 for(let p of spray){
  let t=seconds-p.t;if(t<0||t>1.3)continue;let s=(t*2.7+.37)*p.s;
  sprite(art.puff,p.x+p.vx*t,p.y+p.vy*t,s,s,(1-t/1.3)*min(p.s,.4))
 }

}
function shop(b){
 const {x,y}=b;
 if(abs(x+20.8)<1&&y<40)return;
 if(abs((x+21)/84-round((x+21)/84))>.05)return;
 const cool=b.kind===2||b.kind===4;
 const u=x+10.25,v=y-2.7;
 const tint=cool?art.blue:art.yellow;
 local(u,v);g.globalCompositeOperation='lighter';
 sprite(tint,1,0,9,13,.44);sprite(tint,1.3,1,3,7,.3);
 g.globalCompositeOperation='source-over';
 // The shopfront runs along the east wall, projected in metres.
 g.setTransform(-ss*sc,cs*pitch*sc,0,lift*sc,X(u,v),Y(u,v));
 box(-4,-3.65,8,3.7,'#101523');
 for(let i=0;i<5;i++){
  const a=-3.84+i*1.55;
  const grd=g.createLinearGradient(0,-2.62,0,0);
  grd.addColorStop(0,cool?'#ceeaff':'#fff0b2');grd.addColorStop(.52,cool?'#5394b0':'#e29752');grd.addColorStop(1,'#443933');
  box(a,-2.52,1.4,2.31,grd);
  box(a,-.88,1.4,.08,'#21182199');
  for(let j=0;j<7;j++){
   let h=.17+.32*abs(sin(i*12+j*32));
   box(a+j*.19,-.88-h,.13,h,'#33242188')
  }
  box(a,-2.4,.04,2,'#fff2dc99');box(a,-2.55,1.38,.13,'#fff8d5')
 }
 box(-4,-3.68,8,.99,cool?'#142d4b':'#512025');
 g.font='bold 0.62px Arial';g.fillStyle='#ffefd6';g.textAlign='center';
 g.save();g.scale(-1,1);g.fillText(cool?'К Н И Г И':'К О Ф Е',0,-2.985);g.restore();
 box(-4.1,-3.8,8.2,.15,'#abbcd4');
 for(let i=0;i<37;i++){
  const a=-4+8*i/36,z=3.78-.29*abs(sin(i*PI/12));
  flat(u+.06,v+a,z);disc(0,0,.052,i%3?'#fffbd9':'#ffd797');
  g.globalCompositeOperation='lighter';sprite(art.yellow,0,0,.72,.72,.57);g.globalCompositeOperation='source-over'
 }
}
function snowAir(dt){
 const wind=air8.wind;
 const dx=(pos.vx*cs-pos.vy*ss)*sc*dt,dy=(pos.vx*ss+pos.vy*cs)*sc*dt*pitch;
 g.setTransform(1,0,0,1,0,0);
 if(storm>.02){
  g.globalAlpha=storm*storm*.19;box(0,0,sw,sh,'#93b7d5');
  for(let i=0;i<5;i++){
   const x=sw*(1.55-((i*.39+seconds*.084)%2.1));
   sprite(art.fog,x,sh*(.5+.47*sin(i*31+seconds*.43)),sw*1.45,sh*.8,.118*storm**2)
  }
 }
 const count=floor(flakes.length*storm**.72*(quality?1:.56));
 const px=X(pos.x,pos.y),py=Y(pos.x,pos.y),ca=cos(pos.a+yaw),sa=sin(pos.a+yaw);
 for(let i=0;i<count;i++){
  const f=flakes[i],q=f.z;
  f.x+=(-14-235*wind+18*cos(f.a+lightTime*1.2))*q*dpr*dt-dx*q*.61;
  f.y+=(27+abs(wind)*77+air8.rain*164+9*sin(f.a+lightTime*.68))*q*dpr*dt-dy*q*.61;
  f.x=(f.x+2*(sw+12))%(sw+12);f.y=(f.y+2*(sh+12))%(sh+12);
  const r=(1.03+q*q*2.26)*dpr;
  const ux=(f.x-px)/sc,uy=(f.y-py)/(sc*pitch);
  const forward=ux*sa-uy*ca,lateral=abs(ux*ca+uy*sa);
  if(quality&&forward>2&&forward<18&&lateral<.81+forward*.193){
   const shine=max(0,sin(f.a*45+seconds*7));
   sprite(art.light,f.x,f.y,r*4,r*4,.23+.5*shine);
   if(quality===2&&shine>.94)sprite(art.glint,f.x,f.y,r*5,r*5,.76);
  }
  g.globalAlpha=min(1,(.149+.223*q+.131*sin(lightTime+f.a*2)));
  if(air8.rain>.42||abs(wind)>.18&&q>.68)line(f.x,f.y,f.x+wind*r*1.85,f.y-r*(air8.rain>.42?4.6:.95),r*.35,'#e0eeff');
  else g.drawImage(art.snowdot,f.x-6-r*.5,f.y-6-r*.5,r,r*1.23)
 }
 g.globalAlpha=1
}
function reflection(c,tx,ext,brake,main){
 const z=c.x*cos(c.a)+c.y*sin(c.a);
 if(quality){
  sprite(art.spec,tx,-6-ext,1.66,7.9,main?.25:.12);
  sprite(art.red,tx,4.06+ext,1.32,5.9,brake?.34:.17)
 }
 for(let i=0;i<(main?11:5);i++){
  const a=sin(i*41.7+z*3.1),f=cos(i*13.94+z*2);
  const k=(main?.17:.11)*(.84+.16*a)*(1-.36*storm);
  sprite(art.light,tx+.41*a,-4.7-ext+f*1.54,.06+.13*abs(f),4.6+1.6*a,k);
  sprite(art.red,tx+.37*f,3.68+ext+.57*a,.052+.08*abs(a),2.6+f,k*(brake?1.86:.9))
 }
}
function frame(ms){
 if(!quality&&!resized&&ms-last<31){requestAnimationFrame(frame);return}
 const dt=last?min((ms-last)/1000,.16):.016;last=ms;
 if(!paused){
  optimise6(dt);dayTick();
  let n=Math.ceil(dt*100);
  for(let i=0;i<n;i++)update(dt/n);
  cameraStep(dt);saveMoment()
 }else if(studioMode==='replay')replayStep(dt);
 if(!paused||resized||studioMode==='replay'){
  sc=renderScale();scene();powder82();cloudDrift90();fogBeams81();shafts81();birds();if(!garage7(pos.x,pos.y))snowAir(paused&&studioMode!=='replay'?0:dt);veil8();atmosphere();
  shoreTalk();vista7();finishLight();if(studioMode==='photo')photoGrade();
  present();resized=false;
  if(capture||writer)captureFrame();
  if(!paused&&(mapTime-=dt)<=0){info();updateSound();mapTime=.082}
 }
 requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e);$('load').innerHTML='<button style="padding:16px" onclick="location.reload()">Загрузить город заново</button>'})
