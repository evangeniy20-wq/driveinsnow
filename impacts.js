'use strict';
// NPCs on rails become independent rigid bodies on impact. Check only a
// neighbourhood of the player, with a larger radius while being pursued.
const chase90={lock:0,lastX:0,lastY:0,lost:0};
let pairClock90=0;
function resetImpacts90(){chase90.lost=chase90.lock=pairClock90=0}
function lostCar90(c){
 if(!hot6||!heat6||!patrol6.includes(c))return;
 c.v90=0;arrest6=0;searchState10.heli=false;searchState10.block=null;
 const remaining=patrol6.filter(o=>o.active&&!o.wreck).length;
 Object.assign(chase90,{lock:10,lastX:c.x,lastY:c.y,lost:remaining?0:.001});
 heat6=max(.2,heat6-1.3);
 announce(remaining?'ДТП у патруля · осталось '+remaining:'Патруль разбит · оторвись на 32 м')
}
function escape90(dt){
 const s=chase90;
 s.lock=max(0,s.lock-dt);
 if(!s.lost)return false;
 s.lost+=dt;
 if(s.lost>6||s.lost>1&&hypot(pos.x-s.lastX,pos.y-s.lastY)>32){
  calm6();cd6=12;announce('Погоня окончена · вы оторвались');return true
 }
 return false
}
function vel90(c){
 if(c.wreck)return [c.vx,c.vy];
 const v=c.v||0;
 return [sin(c.a-(c.racing||0)*.62)*v,-cos(c.a-(c.racing||0)*.62)*v]
}
function hull90(c){
 if(c.bus)return [4.27,1.18,.27];
 const i=c.type90??0,[l,w]=profiles82[i];
 return [l-.094,w-.058,[1,.91,1.07,1.48,1.44,.95,.78,1.24,1.47,.93,1.35,.86][i]**-1]
}
function pair90(a,b){
 if(a===b||a.hidden||b.hidden||a.active===false||b.active===false)return false;
 const dx=b.x-a.x,dy=b.y-a.y;
 if(abs(dx)>9.4||abs(dy)>9.4||dx*dx+dy*dy<.000001)return false;
 const [la,wa,ia]=hull90(a),[lb,wb,ib]=hull90(b);
 const ca=cos(a.a),sa=sin(a.a),cb=cos(b.a),sb=sin(b.a);
 const [ax,ay]=vel90(a),[bx,by]=vel90(b);
 if((ax-bx)*dx+(ay-by)*dy<=0)return false;
 let depth=Infinity,nx,ny;
 // Four separating axes prevent side by side cars from colliding just
 // because the circles enclosing their long sides happen to overlap.
 for(const [x,y] of [[ca,sa],[sa,-ca],[cb,sb],[sb,-cb]]){
  const gap=x*dx+y*dy;
  const overlap=wa*abs(ca*x+sa*y)+la*abs(sa*x-ca*y)+wb*abs(cb*x+sb*y)+lb*abs(sb*x-cb*y)-abs(gap);
  if(overlap<=0)return false;
  if(overlap<depth){depth=overlap;nx=gap<0?-x:x;ny=gap<0?-y:y}
 }
 const closing=(ax-bx)*nx+(ay-by)*ny;
 if(closing<=.05)return false;
 if(closing<2.6&&(!a.wreck||!b.wreck)){
  for(const [c,sign] of [[a,1],[b,-1]])if(!c.wreck&&c.v>0&&(sin(c.a)*nx-cos(c.a)*ny)*sign>.48){
   c.v=max(0,c.v-closing);c.braking=true
  }
  return false
 }
 const leverA=clamp((dx*ny-dy*nx)*.46,-la*.77,la*.77);
 const leverB=clamp((dx*ny-dy*nx)*.46,-lb*.77,lb*.77);
 const impulse=closing*1.22/(ia+ib+.21*(ia*leverA**2+ib*leverB**2));
 const spinA=a.spin||0,spinB=b.spin||0;
 crash5(b,a,nx,ny,closing,impulse*ia,leverA,.41,0);
 crash5(a,b,-nx,-ny,closing,impulse*ib,leverB,.41,0);
 a.spin=clamp(spinA-leverA*impulse*ia*.41,-5.7,5.7);
 b.spin=clamp(spinB-leverB*impulse*ib*.41,-5.7,5.7);
 const split=(min(depth,.94)+.004)/(ia+ib);
 a.x-=nx*split*ia;a.y-=ny*split*ia;b.x+=nx*split*ib;b.y+=ny*split*ib;
 if(closing>5&&hypot(pos.x-a.x,pos.y-a.y)<32&&sound&&audio){
  const t=audio.currentTime;
  hit.gain.setTargetAtTime(min(.74,closing*.026),t,.015);hit.gain.setTargetAtTime(.001,t+.06,.084)
 }
 return true
}
function contacts90(dt){
 if((pairClock90-=dt)>0)return;
 pairClock90=.021;
 const groups=new Map(),radius=heat6?159:78;
 for(const pool of [cars,parked,service])for(const c of pool){
  if(c.hidden||c.active===false||abs(c.x-pos.x)>radius||abs(c.y-pos.y)>radius)continue;
  if(rescue7?.t>3&&(c===tow7||c===rescue7.c))continue;
  const i=floor(c.x/10),j=floor(c.y/10);
  for(let x=i-1;x<=i+1;x++)for(let y=j-1;y<=j+1;y++){
   const bucket=groups.get(x*512+y);if(!bucket)continue;
   for(const b of bucket){
    if(!(c.v>0||b.v>0)||abs(c.x-b.x)>9.4||abs(c.y-b.y)>9.4)continue;
    if((c===tow7&&b===rescue7?.c)||(b===tow7&&c===rescue7?.c))continue;
    pair90(c,b)
   }
  }
  const key=i*512+j;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(c)
 }
}
