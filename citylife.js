'use strict';
// Traffic lanes follow the same street geometry as the player, including the forest bend.
const lanes=[],stops=[],walks=[],signals=[];
const cycle=24;
let tourLimit=15,nextThink=0;
function signal(i,j,axis){
 const phase=((seconds+i*3.86+j*5.52+axis*12)%cycle+cycle)%cycle;
 return phase<8.55?0:phase<10.38?1:2
}
function litJunction(i,j){
 return abs(i)<edge&&abs(j)<edge&&!(i===0&&j===-1)
}
for(const {x,y} of crossings){
 const i=x/block,j=y/block;
 if(!litJunction(i,j))continue;
 for(let axis=0;axis<2;axis++)for(let d of [-1,1]){
  const adj=axis?i-(d===1?1:0):j-(d===1?1:0);
  if(axis&&adj===1&&!bridges.includes(j))continue;
  if(axis&&j===-1&&[-1,0].includes(adj))continue;
  signals.push({i,j,axis,d,x:x+(axis?-10.3:6.96)*d,y:y+(axis?6.96:10.3)*d})
 }
}
for(const t of tiles){
 if(t.bridge)continue;
 const {x,y,hor}=t,first=x===0&&y===42;
 if(!hor&&((x===0&&[42,210,378,-294].includes(y))||x!==0&&abs((x/84*7+(y-42)/84*3)%4)===0)){
  stops.push({x:x-9.16,y:y-8,street:x})
 }
 const n=first?6:2+floor(rnd(0,4));
 for(let k=0;k<n;k++){
  const side=k%2?1:-1;
  let start=first?[28,41,49,21,59,57][k]-15:rnd(0,108);
  if(first&&k===2)start=108-start;
  walks.push({x,y,hor,side,offset:start,lane:7.63+(k%3)*.35,pace:rnd(.87,1.56),kind:floor(rnd(0,5)),h:rnd(.91,1.07)})
 }
}
function alignVehicle(c){
 let {axis,dir,street}=c;
 if(axis){
  c.a=dir*PI/2;c.y=street+dir*2.08
 }else{
  c.x=street+dir*2.08;
  c.a=dir===1?0:PI;
  if(street===0){c.x+=curve(c.y);c.a-=Math.atan(slope(c.y))}
  if(c.bus){
   const b=c.target||c.last;
   if(b){
    const t=clamp(1-abs(b.y-c.y)/16,0,1);
    c.x-=1.12*t*t*(3-2*t);
    c.a+=Math.sign(b.y-c.y)*.42*t*(1-t)
   }
  }
 }
}
for(let axis=0;axis<2;axis++)for(let i=-edge;i<=edge;i++){
 if(axis&&!bridges.includes(i))continue;
 for(const dir of [-1,1]){
  let count=i===0?9:abs(i)<4?6:4,street=block*i,group=[];
  let phase=rnd(-46,46);
  if(!axis&&i===0)phase=dir<0?34:-32;
  if(axis&&i===0)phase=dir>0?-37:28;
  for(let k=0;k<count;k++){
   let coord=phase+k*span/count+(k?rnd(-9,9):0);
   if(coord>lim)coord-=span;
   const bus=!axis&&dir<0&&((!i&&[3,6,8].includes(k))||(i!==0&&k===3&&stops.some(o=>o.street===street)));
   const speed=bus?8.7:rnd(8.7,12.5);
   const c={x:axis?coord:street,y:axis?street:coord,axis,dir,street,bus,half:bus?4.3:2.38,v:speed,goal:speed,cruise:speed,color:!i&&!k?1:floor(rnd(0,5)),id:cars.length};
   alignVehicle(c);cars.push(c);group.push(c)
  }
  lanes.push(group)
 }
}
function resetLocalTraffic(x,y){
 nextThink=0;tourLimit=14;mist.length=0;lastMist=0;
 for(const c of cars){
  if(hypot(c.x-x,c.y-y)>c.half+4)continue;
  const key=c.axis?'x':'y';
  c[key]-=15*(c.axis?1:-1)*c.dir;c.v=0;c.wait=0;c.target=null;c.last=null;alignVehicle(c)
 }
}
function clearance(v,dist){
 return min(Math.sqrt(max(0,dist)*7.4),max(0,dist*1.45+v*.93))
}
function lightLimit(x,y,axis,dir,speed,half){
 const val=axis?x:y,flow=axis?dir:-dir;
 const next=floor((val*flow+block-.001)/block)*flow;
 const dist=(next*block-val)*flow;
 if(dist>39||dist<12.15+half)return 20;
 const i=axis?next:round(x/block),j=axis?round(y/block):next;
 if(!litJunction(i,j))return 20;
 const state=signal(i,j,axis);
 const gap=dist-13.28-half;
 if(!state||state===1&&gap<speed*speed/9)return 20;
 // Commit to clearing the crossing when the light changes at the stop line.
 if(gap<speed*speed/13-.2&&speed>2)return 20;
 return clearance(0,gap)
}
function trafficPlan(){
 for(const lane of lanes){
  const key=lane[0].axis?'x':'y',flow=(key==='x'?1:-1)*lane[0].dir;
  for(const c of lane){
   if(c.wreck)continue;
   let target=min(c.cruise*(1-.28*air8.fog-.14*air8.ice),lightLimit(c.x,c.y,c.axis,c.dir,c.v,c.half));
   if(c.bus){
    if(c.target&&c.y>c.target.y+1)c.target=null;
    if(!c.target)c.target=stops.find(b=>b.street===c.street&&b.y>c.y&&b.y-c.y<31&&c.last!==b);
    if(c.target){
     const gap=c.target.y-c.y;
     if(gap<.15&&c.v<.35&&!c.wait)c.wait=seconds+3.8;
     if(c.wait&&seconds>=c.wait){c.wait=0;c.last=c.target;c.target=null}
     else target=min(target,clearance(0,gap))
    }
   }
   for(const other of lane){
    if(c===other||other.hidden)continue;
    let dist=(other[key]-c[key])*flow;
    if(dist<0)dist+=span+12;
    if(dist<39){
     let gap=dist-c.half-other.half-1.6;
     target=min(target,max(0,other.v*.88+gap*.79))
    }
   }
   const dx=pos.x-c.x,dy=pos.y-c.y;
   let along=(pos[key]-c[key])*flow;
   if(along>0&&along<38){
    const lateral=abs(c.axis?dy:dx),v=(c.axis?pos.vx:pos.vy)*flow;
    const sameRoad=!c.axis&&!c.street&&abs(pos.x-curve(pos.y)-c.dir*2.08)<2.16;
    if(lateral<2.2||sameRoad){
     const gap=along-c.half-4.1;
     target=min(target,max(0,max(0,v)*.84+gap*.91))
    }
   }
   for(const o of service){
    if(!o.active||o.special==='road'||abs(o.x-c.x)>31||abs(o.y-c.y)>31)continue;
    const ahead=(o[key]-c[key])*flow;
    if(ahead>0&&abs(key==='x'?o.y-c.y:o.x-c.x)<2.06)target=min(target,max(0,o.v*.79+(ahead-c.half-4.1)*.84))
   }
   c.goal=target
  }
 }
 if(!cruise)return;
 const axis=abs(sin(pos.a))>abs(cos(pos.a))?1:0,dir=(axis?sin(pos.a):cos(pos.a))>0?1:-1;
 tourLimit=lightLimit(pos.x,pos.y,axis,dir,rideSpeed,2.52);
 for(const c of cars){
  if(c.hidden||abs(c.x-pos.x)>35||abs(c.y-pos.y)>35||cos(c.a-pos.a)<.46)continue;
  const along=(axis?c.x-pos.x:pos.y-c.y)*dir;
  if(along<=0)continue;
  let lateral=axis?abs(c.y-pos.y):abs(c.x-pos.x);
  if(!axis&&c.street===0&&pos.y<0)lateral=abs(pos.x-curve(pos.y)-c.dir*2.08);
  if(lateral<2.16)tourLimit=min(tourLimit,max(0,c.v*.88+(along-c.half-4.14)*.76))
 }
}
function tickCars(dt){
 nextThink-=dt;
 if(nextThink<=0){trafficPlan();nextThink=.06}
 for(const c of cars){
  if(c.wreck)continue;
  if(!c.bus&&abs(c.x-pos.x)+abs(c.y-pos.y)>120)c.hidden=((c.id*71)%100)>density;
  c.braking=c.v>c.goal+.38||c.goal<.45;
  c.v+=clamp(c.goal-c.v,-7.2*dt,(c.bus?1.85:2.65)*dt);
  const key=c.axis?'x':'y';
  c[key]+=c.v*dt*c.dir*(c.axis?1:-1);
  if(abs(c[key])>lim+6){c[key]-=Math.sign(c[key])*(span+12);c.last=null;c.target=null}
  alignVehicle(c)
 }
}

const mist=[],paints=new Map();
let lastMist=-1;
for(let i=objects.length-1;i>=0;i--){
 const o=objects[i];
 if((o.t===0||o.t===3)&&stops.some(b=>abs(o.x-b.x)<2.1&&abs(o.y-b.y)<4.4))objects.splice(i,1)
}
for(let i=parked.length-1;i>=0;i--){
 let o=parked[i];
 if(stops.some(b=>abs(o.x-b.x)<4.5&&abs(o.y-b.y)<8))parked.splice(i,1)
}
function drawStops(list=stops){
 for(const {x,y} of list){
  if(!visible(x,y,12))continue;
  local(x,y);sprite(art.shade,0,0,3.8,7.9,.8);
  g.globalCompositeOperation='lighter';
  sprite(art.light,1,0,7,10,.5);sprite(art.warm,1,-1.7,4,5,.28);
  g.globalCompositeOperation='source-over';
  const a=(round(yaw*64/TAU)%64+64)%64;flat(x,y);g.drawImage(art.station,a%8*176,floor(a/8)*176,176,176,-4.5,-5.57,9,9)
 }
}
function drawSignals(){
 for(const pole of signals){
  const {x,y,i,j,axis,d}=pole;
  if(pole.fall){if(visible(x,y,7))fallenPole(pole);continue}
  if(!visible(x,y,7))continue;
  const s=signal(i,j,axis),gl=[art.green,art.yellow,art.red][s];
  local(x,y,axis?PI/2:0);
  g.globalCompositeOperation='lighter';
  sprite(gl,-d*1.6,d*.48,2.4,6,.22);
  sprite(gl,-d*1.61,d*.55,.39,4.7,.32);
  g.globalCompositeOperation='source-over';
  sprite(art.shadow,0,0,1.3,1,.65);
  strut(x,y,0,x,y,3.45,.115,'#121c2c');
  strut(x,y,0,x,y,.55,.215,'#263142');
  flat(x,y,3.49);
  box(-.32,-.8,.64,1.54,'#0c1421');box(-.34,-.81,.68,.069,'#b3c2d5');
  for(let n=0;n<3;n++){
   const h=(n-1)*.47-.03;
   disc(0,h,.209,'#030916');disc(0,h,.153,'#263140');
   if(n===2-s){
    disc(0,h,.175,['#84ffbf','#ffda6d','#ff4b3b'][s]);
    g.globalCompositeOperation='lighter';sprite(gl,0,h,2.5,2.5,.78);sprite(gl,0,h,.79,.79,.87);
    g.globalCompositeOperation='source-over'
   }
  }
 }
}
function pedestrian(x,y,h,kind,j,f,bag90=0){
 const dx=x-pos.x,dy=y-pos.y,d=hypot(dx,dy);
 if(d<5&&d>.01&&hypot(pos.vx,pos.vy)>2){
  const skip=smooth01((5-d)/3)*1.62;
  x+=dx/d*skip;y+=dy/d*skip;f=floor(16*seconds)%12
 }
 if(!visible(x,y,4))return;
 foot10(x,y,j,false);if(baking8){crowd8.push({x,y,h,kind,j,f,bag90});return}
 local(x,y);sprite(art.shadow,.14,.12,1.2,1.5,.66);
 flat(x,y);g.globalAlpha=.87;g.drawImage(art.crowd,f*96,(kind*4+j)*96,96,96,-1.15*h,-1.91*h,2.3*h,2.3*h);g.globalAlpha=1;carry10(bag90,j,h)
}
function drawWalkers(){
 for(let w of walks){
  if(!near(w.x,w.y,33))continue;
  let t=(seconds*w.pace+w.offset)%108,u=t<54?t-27:81-t;
  const v=w.side*(w.x===0&&w.y===42&&w.side<0?7.53:w.lane+.15);
  pedestrian(w.x+(w.hor?u:v),w.y+(w.hor?v:u),w.h,w.kind,w.hor?(t<54?1:3):(t<54?2:0),floor(9*t)%12,w.kind===0&&w.side>0?1:w.kind===2?2:0)
 }
}
function passengers(b){
  pedestrian(b.x+1,b.y+1.23,1+.009*sin(seconds*2),0,1,0);
  pedestrian(b.x+.91,b.y-.77,.96+.007*sin(seconds*2.7),2,sin(seconds*.57)>.8?0:1,0)
}
function paintCar(idx,color){
 let key=idx*5+color;
 if(!paints.has(key)){
  let pic=surface(180,180,c=>{
   c.drawImage(art.sedan,idx%10*256,floor(idx/10)*256,256,256,0,0,180,180);
   const img=c.getImageData(0,0,180,180),p=img.data;
   let [r,g,b]=[[.36,.51,.85],[1.34,1.42,1.5],[1.59,1.08,.32],[1.21,.32,.34],[.51,.59,.63]][color];
   for(let i=0;i<p.length;i+=4){
    let u=p[i+2]-p[i];
    if(u<6||!p[i+3])continue;
    p[i]+=u*r;p[i+1]=p[i]+u*(g-r);p[i+2]=p[i]+u*(b-r)
   }
   c.putImageData(img,0,0)
  });
  paints.set(key,pic)
 }
 return paints.get(key)
}
function busBody(c){
 local(c.x,c.y,c.a);sprite(art.shade,0,.1,4,11,.95);
 flat(c.x,c.y);
 const frame=(round((c.a+yaw)*64/TAU)%64+64)%64;
 g.save();if(c.damage){g.scale(1-.12*c.damage,1-.08*c.damage)}
 g.drawImage(art.transit,frame%8*200,floor(frame/8)*200,200,200,-5.5,-6.482,11,11);g.restore();if(c.damage>.4)smoke(c.x,c.y,3.2)
}
function exhaust(active){
 if(seconds-lastMist>.076){
  lastMist=seconds;
  for(let c of [...active,pos]){
   if(c===pos&&!engine||!visible(c.x,c.y,6))continue;
   const a=sin(c.a),b=cos(c.a),len=c.bus?4.37:c===pos?2.54:2.34;
   const speed=c===pos?hypot(c.vx,c.vy):c.v;
   const offset=-.69+rand(-.08,.08),q=rand(.72,1.4);
   mist.push({t:seconds,x:c.x-a*len+b*offset,y:c.y+b*len+a*offset,vx:-a*q+.05,vy:b*q+.13,w:rand(.8,1.25),life:rand(.98,1.53)*clamp(1-air8.temperature*.044,.4,2),alpha:clamp(.65-air8.temperature*.054,.18,1.3)*(c.bus?.43:.34)/(1+speed*.072)})
  }
 }
 for(let i=mist.length-1;i>=0;i--){
  const m=mist[i],t=seconds-m.t,k=t/m.life;
  if(k>=1||t<0){mist.splice(i,1);continue}
  flat(m.x+t*m.vx+.32*t*t,m.y+m.vy*t,.22+t*t*.63);
  const w=(.35+k*2.35)*m.w;
  sprite(art.puff,0,0,w,w*.84,m.alpha*(1-k))
 }
}
function birds(){
 const pass=floor(seconds/17),p=(seconds%17-1.6)/5.7;
 if(p<0||p>1)return;
 const dir=pass%2?-1:1;
 for(let k=0;k<6;k++){
  const n=Math.ceil(k/2),x=sw*(dir>0?p:1-p)+dir*sc*(12*p-6-n*1.35);
  const y=sh*(.31+.087*sin(pass*5)+.095*cos(p*PI))+sc*((k%2?1:-1)*n*.92+.18*sin(seconds*3+k));
  const size=sc*(.86+.15*cos(k*4));
  g.setTransform(size*dir,0,0,size,x,y);g.rotate(-.43);
  const f=sin(seconds*16+k*2.5),bend=.22*f;
  for(let s of [-1,1]){
   g.beginPath();g.moveTo(-.12,0);g.quadraticCurveTo(-.14,s*.27-bend,-.33,s*(.45+.12*f)-bend);
   g.quadraticCurveTo(.12,s*.34-bend,.068,0);g.fillStyle='#101725';g.fill();
   g.lineWidth=.024;g.strokeStyle='#a5b4ce88';g.stroke()
  }
  line(-.24,0,.15,0,.091,'#111827');disc(.14,0,.056,'#101827')
 }
}

// Objects with a real footprint, leaving the full corner pavement open.
for(const b of stops)addSolid(b.x,b.y,1.42,5.25);
for(const o of objects){
 if(o.t===0)addSolid(o.x,o.y,.43*o.size,.43*o.size,null,o);
 if(o.t===1)addSolid(o.x,o.y,.16,.16,o)
}
