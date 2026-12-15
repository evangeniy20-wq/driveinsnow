// Run with Node.js. The simulation does not need a browser, sound device or GPU.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),www=fs.existsSync(path.join(root,'dist','index.html'))?path.join(root,'dist'):root;
const read=file=>fs.readFileSync(path.join(www,file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script defer src="([^"?]+)/g),m=>m[1]);
const noop=()=>{},elements=new Map();
function make(){return {style:{},classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,append:noop,appendChild:noop,setAttribute:noop,querySelector:make,querySelectorAll:()=>[],getContext:()=>({})}}
const document={...make(),body:make(),createElement:make,getElementById(id){if(!elements.has(id))elements.set(id,make());return elements.get(id)}};
const game=vm.createContext({document,art:{},resized:false,sc:21,sw:844,sh:390,window:{addEventListener:noop},assert,console,setTimeout:noop,clearTimeout:noop,addEventListener:noop,localStorage:{getItem:()=>null,setItem:noop},near:()=>true,visible:()=>true});
for(const f of scripts){
 new vm.Script(read(f),{filename:f});
 if(f!=='scene.js')vm.runInContext(read(f),game,{filename:f})
}
vm.runInContext(`
assert.equal(dests.length,43);
assert.equal(hot6,false);
assert.equal(districtStart83,28);
assert.equal(centres83.length,2);
assert(huts83.length>=15&&retail83.length>100);
assert.equal(courts83.length,4);
for(const [name,x,y] of dests.slice(districtStart83))assert.equal(area83(x,y),name);
const current83=$('spots').querySelectorAll,buttons83=dests.map(()=>({}));
$('spots').querySelectorAll=()=>buttons83;
$('areas83').onclick();
assert.equal(buttons83.filter(b=>!b.hidden).length,15);
$('places7').onclick();
assert.equal(buttons83.filter(b=>!b.hidden).length,7);
$('spots').querySelectorAll=current83;
for(const c of courts83){
 let high=0,hits=0;
 for(let i=0;i<248;i++){
  const {players,balls}=fight83(c,i/60);
  assert.equal(players.length,6);
  assert(players.every(p=>Number.isFinite(p.x+p.y+p.h+p.throw83.reach)&&p.h>.55&&p.j>=0&&p.j<4));
  for(const b of balls){
   assert(Number.isFinite(b.x+b.y+b.z+b.r)&&b.r>0&&b.z>0);
   if(b.r>.1)high=max(high,b.z);
   if(b.z<.7&&b.r<.08)hits++
  }
 }
 assert(high>2.9&&hits>0,'Missing snowball arc or burst');
}
for(const o of [...centres83,...huts83]){
 assert(!houses.some(b=>abs(o.x-b.x)<(o.w+b.w)/2&&abs(o.y-b.y)<(o.d+b.d)/2));
 const actor={x:o.x,y:o.y+o.d/2+.92,a:0,vx:0,vy:0};curbs(actor);
 assert(actor.y>o.y+o.d/2+2.48,'Building has no collision');
}
// The curb is visual. Keep the entrances open all the way from the road.
for(const [x,from,to] of [[210,-3,-28],[-210,248,224],[42,248,196],[-378,248,239]]){
 for(let y=from;y>=to;y-=.4){
  const actor={x,y,a:0,vx:0,vy:0};curbs(actor);
  assert(hypot(actor.x-x,actor.y-y)<.02,'Blocked entrance at '+x+','+y)
 }
}
for(const q of [0,1,2]){
 quality=q;cursor8=0;
 for(const o of centres83)mall83(o);
 for(const o of huts83.slice(0,4))cabin83(o);
 for(const f of retail83.slice(0,4))facade83(f);
 snowman83(2,0);
 for(let i=0;i<3;i++)driftSurface83({x:1,y:2,w:1,d:2,seed:.58},1,10);
 assert(buffer8.subarray(0,cursor8).every(Number.isFinite));
}
quality=1;cursor8=0;
const p6={...pos};
for(const [name,x,y,a] of dests.slice(15)){
 const actor={x,y,a,vx:0,vy:0};curbs(actor);assert(hypot(actor.x-x,actor.y-y)<.2,'Blocked spawn: '+name);
}
Object.assign(pos,{x:2,y:24,a:0,vx:0,vy:-25,spin:0});
const struck={x:2,y:19.3,a:0,park:true,v:0},second={x:2,y:13.9,a:0,park:true,v:0};
parked.push(struck,second);contact(pos,struck);
assert(struck.damage>.5);assert(!pos.damage);assert(parts6.length>0);
for(let t=0;t<40;t++){seconds+=.01;stepWrecks(.01);debris6(.01)}
assert(second.damage>0,'Missing secondary impact');assert(!pos.damage);
clearWrecks();parked.splice(-2);reset6();
Object.assign(pos,{x:2,y:24,a:0,vx:0,vy:-25,spin:0});
const sideHit={x:3.2,y:20.7,a:PI/2,v:4};
contact(pos,sideHit);assert(abs(sideHit.spin)>1);assert(!pos.damage);
clearWrecks();reset6();
for(let i=0;i<800;i++)chase6(.01,42,true);
assert.equal(heat6,0);
hot6=true;
for(let i=0;i<800;i++){pos.x=2;pos.y=-.36*i;chase6(.01,36,false)}
assert.equal(heat6,5);assert(patrol6.every(c=>c.active));
for(let i=0;i<1550;i++)chase6(.01,0,false);
assert.equal(heat6,0);assert(patrol6.every(c=>!c.active));
reset6();Object.assign(pos,{x:-231,y:576,speed:14,slip:6,vx:14,vy:0});drift=1;
assert(roadSlip6()>.8);
for(let n=0;n<420;n++)northStep(.01);
assert(chain6>4&&combo6>500);assert.equal(heat6,0);
bank6();assert(best6>500);assert.equal(combo6,0);
Object.assign(pos,p6);hot6=false;reset6();drift=0;held.boost=true;
for(let n=0;n<500;n++)update(.01);
assert(Number.isFinite(pos.x+pos.y+pos.a+pos.vx+pos.vy));assert(!pos.damage);assert(charge5<.2);
assert.equal(guests.length,36);assert.equal(shoreCars.length,14);
assert.equal(meetCars6.length,6);
for(let n=0;n<1800;n++){
 meet6(.01);
 for(const c of meetCars6.slice(2))assert(hypot(c.x+231,c.y-545)>27);
}
for(const pole of [lamps[0],signals[0]]){
 const b=solids.get(floor(pole.x/32)+','+floor(pole.y/32)).find(b=>b.pole===pole);
 const car={x:pole.x,y:pole.y+2.49,vx:0,vy:-5,a:0};
 blockContact(car,b,1,0);assert(!pole.fall&&car.vy>=0);
 Object.assign(car,{y:pole.y+2.49,vx:23,vy:-1});
 blockContact(car,b,1,0);assert(!pole.fall);
 Object.assign(car,{y:pole.y+2.49,vx:0,vy:-15});
 blockContact(car,b,1,0);assert(pole.fall.y===-1&&car.vy<0);
 const after=car.vy;blockContact(car,b,1,0);assert.equal(car.vy,after);
}
assert.equal(models.length,12);
assert.equal(models[5][0],'BMW M3 GTR');
assert.equal(fleet[5].drive,1);
model=5;held.go=held.boost=false;
startSprint();held.go=true;
for(let i=0;i<200&&race7;i++)update(.01);
assert.equal(pos.x,-580);
for(let i=0;i<2200&&race7;i++)update(.01);
assert.equal(race7,null);assert(pos.x>=-180&&abs(pos.y+838)<.3);assert(!pos.damage);
assert(!rival7.active);
held.go=false;
toSpot(...dests[27].slice(1));fuel7=7;dirt7=1;
assert.equal(eventKind(),'fill');$('event7').onclick();
for(let i=0;i<410;i++)update(.01);
assert.equal(fuel7,100);assert.equal(dirt7,0);
toSpot(...dests[22].slice(1));assert.equal(eventKind(),'vista');
$('event7').onclick();assert(panorama);
toSpot(...dests[23].slice(1));assert(!panorama&&garage7(pos.x,pos.y));
let legacy=fleet.slice(0,5).map(({neon,kit,voice,camber,...f})=>f);
legacy[4].paint=6;legacy[4].plate='СЕВЕР';
let saved=JSON.stringify({x:2,y:24,a:0,model:4,fleet:legacy,controlMode:1});
localStorage.getItem=k=>k==='sever.save4'?saved:null;
localStorage.setItem=(k,v)=>{if(k==='sever.save4')saved=v};
restoreDrive();assert.equal(fuel7,100);assert.equal(model,4);assert.equal(fleet[4].plate,'СЕВЕР');
assert.equal(fleet[4].paint,6);assert.equal(fleet[4].neon,0);
assert.equal(fleet[5].spoiler,2);
saved=JSON.stringify({...JSON.parse(saved),fuel7:0});restoreDrive();assert.equal(fuel7,100);
ready=true;model=5;fuel7=35;fleet[5].neon=2;saveDrive();
model=0;fleet[5].neon=0;restoreDrive();
assert.equal(model,5);assert.equal(fleet[5].neon,2);assert.equal(fuel7,35);
fuel7=0;saveDrive();fuel7=100;restoreDrive();assert.equal(fuel7,0);
// The automatic cycle must actually reach all seven weather types.
climate=0;
const seen=new Set();
for(seconds=0;seconds<280;seconds+=.1){
 weather8(.1);seen.add(air8.state);assert(storm>=0&&storm<=1)
}
assert.equal(seen.size,7);
climate=7;for(let i=0;i<200;i++)weather8(.1);
assert(air8.rain>.99&&air8.ice>.8);
saveDrive();climate=1;air8.ice=0;restoreDrive();
assert.equal(climate,7);assert(air8.ice>.8);
climate=4;for(let i=0;i<300;i++)weather8(.1);
assert(air8.rain<.01&&storm<.01&&air8.ice<.05);
for(model=0;model<models.length;model++){
 cursor8=0;car8(pos);
 assert(cursor8>360&&cursor8%36===0);
 assert(buffer8.subarray(0,cursor8).every(Number.isFinite));
}
// The sun goes from east to west. Shadows and incident light follow it.
climate=4;storm=0;air8.fog=air8.rain=0;
sunPosition(6.6);assert(sky.dx<0 && sun81.beam>.6);
const morning=hypot(sky.dx,sky.dy);
sunPosition(13);assert(morning>hypot(sky.dx,sky.dy));assert(sun81.beam>.95);
sunPosition(18.3);assert(sky.dx>0 && sun81.beam>.6);
const beforeWind=air8.travel;weather8(.1);sunPosition(18.3);
assert.notEqual(beforeWind,air8.travel);assert.equal(sun81.x,air8.travel);
storm=1;air8.fog=.7;sunPosition(13);assert(sun81.beam<.02);
storm=0;air8.fog=0;sunPosition(0);assert.equal(sun81.beam,0);assert.equal(sky.cast,0);
model=5;lens=6;$('rays').value=38;$('rays').oninput();
const stored=saved;demo81=true;model=3;rayPower81=0;lens=0;saveDrive();
assert.equal(saved,stored);demo81=false;restoreDrive();
assert.equal(rayPower81,.38);assert.equal(lens,6);assert.equal(model,5);
// Tracks are spatial, not tied to elapsed time or the rendering frame rate.
toSpot(2,32,0);air8.depth=.93;storm=.57;air8.rain=0;climate=2;model=5;
const fresh82=resistance82(pos);
assert(fresh82>.36);
assert(snowCover82(10,32)>snowCover82(2,32));
assert(snowCover82(612,-166)===0);
assert(snowCover82(-231,545)<snowCover82(2,32));
pos.speed=10;
for(let n=0;n<27;n++){pos.y=39-n*.39;seconds+=.039;snowStep82(.039)}
pos.y=32;
assert(snow82.marks.length>15 && snow82.cells.size>30 && snow82.chips.length);
assert(resistance82(pos)<fresh82*.76,'No rolling resistance reduction inside the ruts');
assert(pos.wheel82>0 && pos.wheel82<TAU);
const packed82=resistance82(pos);
snow82.clock+=.24;
assert(resistance82(pos)>packed82);
snow82.clock+=1;
assert.equal(resistance82(pos),fresh82);
const count82=snow82.marks.length;
pos.y=90;seconds+=.01;tyre82(pos,true);
assert.equal(snow82.marks.length,count82,'Teleport must not leave a trail');
resetSnow82();assert(!snow82.cells.size && !snow82.chips.length && !snow82.marks.length);
const plow82={x:2,y:32,a:0,v:5,special:'plow'};
tyre82(plow82,false);plow82.y=31;tyre82(plow82,false);
assert(pressed82(2,32.4)>.9);
quality=0;wet6=.9;assert(!mirrors82());quality=1;assert(mirrors82());
wet6=0;assert(!mirrors82());toSpot(-231,586,0);assert(mirrors82());
for(model=0;model<models.length;model++){
 for(let i=0;i<3;i++){
  Object.assign(fleet[model],{kit:i,camber:i,glass:i,clearance:i,spoiler:i});
  cursor8=0;car8(pos);assert(cursor8/36>1250);assert(buffer8.subarray(0,cursor8).every(Number.isFinite))
 }
}
clearWrecks();reset6();hot6=true;heat6=3;const unit90=patrol6[0];Object.assign(unit90,{x:2,y:36,a:0,v:24,active:true,spin:0});const van90={x:1.55,y:33,a:PI/2,v:10,spin:0,active:true};
Object.assign(pos,{x:2,y:17,a:0,vx:0,vy:-29});assert(pair90(unit90,van90));assert(unit90.wreck&&van90.wreck&&unit90.damage>0&&van90.damage>0&&chase90.lost>0);
for(let k=0;k<120;k++){pos.y-=.29;chase6(.01,29,false)}assert.equal(heat6,0);assert(cd6>0&&!pos.damage);clearWrecks();assert(!unit90.active);hot6=false;reset6();
const lead90={x:0,y:0,a:0,v:4},rear90={x:0,y:4.39,a:0,v:5};assert(!pair90(lead90,rear90));rear90.v=21;assert(pair90(lead90,rear90));assert(lead90.wreck&&rear90.wreck);clearWrecks();
// A second unit continues chasing. The grid must detect a real patrol
// and a crossing civilian without relying on a collision with the player.
hot6=true;heat6=3;resetImpacts90();
Object.assign(pos,{x:720,y:754});Object.assign(unit90,{x:720,y:757,v:24,a:0,active:true});
patrol6[1].active=true;
const civilian90=cars.find(c=>!c.bus);
Object.assign(civilian90,{x:720.4,y:754.31,a:PI/2,v:10,hidden:false});
contacts90(.03);assert(unit90.wreck&&civilian90.wreck);
assert(!chase90.lost&&chase90.lock>0&&heat6>0&&patrol6[1].active);
clearWrecks();reset6();
assert(new Set(cars.map(c=>c.type90)).size>=9);
for(const o of objects)if(o.t===0)assert(!wetBank90(o.x,o.y));
for(const group of groves.values())for(const o of group)assert(!wetBank90(o.x,o.y));
// The classic renderer is the only selectable world.
assert.equal(typeof world8,'undefined');assert.equal(typeof renderer8,'undefined');
toSpot(631,-166,0);assert.equal(eventKind(),'deck');
for(const i of [1,2,0]){$('event7').onclick();assert.equal(deck10,i)}
hot6=true;heat6=5;distance6=40;
route6.push({x:671,y:-166,d:0},{x:631,y:-166,d:40});
Object.assign(unit90,{active:true,d6:19,x:652,y:-166,v:12,a:-PI/2});
for(let i=0;i<720;i++)chase6(.01,0,false);
assert.equal(heat6,0);assert(!unit90.active&&cd6>0);
toSpot(-82,59,0);heat6=5;distance6=70;route6.push({x:-82,y:129,d:0},{x:-82,y:59,d:70});
Object.assign(unit90,{active:true,d6:48,x:-82,y:81,v:17,a:0});
chase6(.01,15,false);assert(searchState10.heli&&searchState10.block);
calm6();assert(!searchState10.heli&&!searchState10.block);
const fence10=fixtures10.find(f=>f.type===2);Object.assign(pos,{x:fence10.x,y:fence10.y+1,a:0,vy:-16,vx:0});
worldStep10(.01);assert(fence10.down);
toSpot(2,27,0);const wreck10=cars.find(c=>!c.bus);
Object.assign(wreck10,{x:2,y:33,a:0,v:10,hidden:false});
crash5(pos,wreck10,0,-1,22,12,1,.41,0);response10(.25);
assert(fire10.active&&medic6.active);clearWrecks();
assert(lines10.length>0);
console.log('OK: deck switching, garage escape, helicopter, roadblock, breakable fence, incident dispatch, patrol crash and escape, minor contact, rear-end crash, river banks, district map, mall access, store collisions, snowballs, retail geometry, snow packing, tyre spin, recovery, plow, wet road and lake reflections, twelve vehicle profiles, daylight, clouds, shadows, test-drive isolation, 3D car meshes, weather transitions, sleet, v6 save migration, M3 GTR, sprint, wash, fuel, vista, parking, lake meet, lamp and traffic light impacts, spawns, chain collision, side impact, player immunity, pursuit, drift, turbo');
`,game,{timeout:15000})
