'use strict';
const baking8=false,project8=false,cpu8=false,crowd8=[],scale8=()=>sc,screen8=(...a)=>visible(...a);
const $=id=>document.getElementById(id), PI=Math.PI,TAU=PI*2, {cos,sin,abs,min,max,hypot,round,floor,atan2,exp}=Math;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)),rand=(a,b)=>a+Math.random()*(b-a);
const block=84, edge=5, lim=edge*block, span=lim*2, pitch=.60, lift=Math.sqrt(1-pitch*pitch); let yaw=.754, cs=cos(yaw),ss=sin(yaw);
function rotateCam(a){yaw=a;cs=cos(a);ss=sin(a)}
const east=['Лесное шоссе','Тихая улица','Улица Мира','Белый бульвар','Театральная улица','Северный проспект','Набережная','Речной проспект','Пихтовая улица','Проспект Звёзд','Восточное шоссе'],
south=['Полярная улица','Площадь Маяка','Аллея Славы','Улица Инея','Улица Огней','Дворцовая улица','Садовая улица','Мостовая улица','Площадь Победы','Сосновая улица','Зимнее шоссе'];
const bridges=[-5,-2,0,1,5],park=(i,j)=>(i===-2&&j===1)||(i===3&&j===-2)||(i===0&&j===0)||((i*15+j*7+6)%13===0)||i===-5&&j!==0||j===4&&i<0;
const dests=[
 ['Северный проспект',2,45,0],['Лесной поворот',2+curve(-65),-65,Math.atan(slope(-65))*(-1)],['Ледовый каток',278,-126,PI/2],['Речной мост',block+42,82,-PI/2],['Старый город',-2*block-24,-2*block+2,PI/2],['Зимний парк',-144,126,PI/2]
];
function curve(y){return 29*sin(PI*clamp((-y-14)/136,0,1))**2}
function slope(y){return (curve(y+.05)-curve(y-.05))/.1}
function road(x,y){
 let i=clamp(round(x/block),-edge,edge),j=clamp(round(y/block),-edge,edge);
 const off=curve(y);
 if(off>0&&x> -42&&x<(84+off)*.5)i=0;
 const dx=x-i*block-(i===0?off:0),dy=y-j*block;
 let v=abs(dx),h=abs(dy);
 if(j===-1&&abs(x)<block-6.8)h=1e3;
 if(x>block+7.7&&x<2*block-7.7&&!bridges.includes(j))h=1e3;
 if(abs(y)>lim+7.7)v=1e3;
 if(abs(x)>lim+7.7)h=1e3;
 return {i,j,dx,dy,v,h};
}
const pos={x:2,y:45,a:0,vx:0,vy:0,steer:0,rev:0,slip:0,speed:0},view={x:2,y:45,z:1},
  cars=[], parked=[],objects=[],tiles=[],decks=[],lamps=[], houses=[], crossings=[],parks=[],spray=[];
let sd=59488;
function rnd(a,b){sd=(Math.imul(sd,1664525)+1013904223)>>>0;return a+(sd/4294967296)*(b-a)}
function prop(t,x,y,size,kind=0,rot=0){let obj={t,x,y,size,kind,rot,depth:ss*x+cs*y};objects.push(obj);return obj}
function pine(x,y,f,id){return prop(0,x,y,f,id??floor(rnd(0,3)))}
function lantern(x,y,ang,style){
 const l=prop(1,x,y,style?3.9:7.25,style,ang);
 l.ox=x+cos(ang)*(style?0:1.38);l.oy=y+sin(ang)*(style?0:1.38);l.warm=style||((floor(x*7)+floor(y/19))%3!==0);lamps.push(l);return l
}
function building(x,y,w,d,h,k){
 const b=prop(2,x,y,1,k);
 Object.assign(b,{w,d,h});b.depth+=min(w,d)*.38; houses.push(b)
}
function parkZone(u,v,i,j){
 const winter=i===0&&j===0||i===-2&&j===1||i===3&&j===-2;
 parks.push({x:u,y:v,winter});
 for(let k=0;k< (winter?52:121);k++){
  let x=rnd(-29,29),y=rnd(-29,29);
  if(winter&&(hypot(x,y)<20||abs(x)<3||abs(y)<3))continue;
  pine(u+x,v+y,rnd(.67,1.42),floor(rnd(0,winter&&i===0?3:4.7)))
 }
 if(winter){
  for(let k=0;k<12;k++){
   let x=u+18*cos(k*TAU/12),y=v+18*sin(k*TAU/12);
   if(k%3===0)lantern(x,y,0,1);else pine(x,y,rnd(.74,1.2),k%2&&i!==0?3:2)
  }
  pine(u,v,1.68,3)
 }
}
for(let i=-edge;i<=edge;i++)for(let j=-edge;j<=edge;j++){
 const u=i*block,v=j*block;
 if(i||j!==-1)crossings.push({x:u,y:v});
 if(i<edge&&j<edge&&i!==1){
  if((i===0||i===-1)&&(j===-2||j===-1)){
   for(let p=0;p<120;p++){
    let xx=u+rnd(2,70),yy=v+rnd(1,83);
    if(abs(xx-curve(yy))<rnd(12,21)||abs(yy+84)>70||abs(xx)>71)continue;
    pine(xx,yy,rnd(.85,1.66),floor(rnd(0,3)))
   }
  }else if(park(i,j))parkZone(u+42,v+42,i,j);
  else{
   for(let p=0;p<2;p++)for(let q=0;q<2;q++){
    let x=u+(p?61:23),y=v+(q?60.5:23.5),kind=floor(rnd(0,5));
    if(i===-1&&j===0&&p){kind=q?0:1;x=-20.8;y=q?55:31.2}
    if((p===0||q===0)&&kind===4)kind=2;
    building(x,y,20,22,12.5,kind)
   }
   for(let p=0;p<4;p++)pine(u+42+rnd(-3,3),v+17+p*15,rnd(.75,1.24),floor(rnd(0,3)))
  }
 }
 for(let hor=0;hor<2;hor++){
  if((hor&&i===edge)||(!hor&&j===edge))continue;
  if(hor&&i===1&&!bridges.includes(j))continue;
  if(hor&&j===-1&&(i===0||i===-1))continue;
  if(!hor&&i===0&&(j===-1||j===-2))continue;
  const bridge=hor&&i===1;
  tiles.push({x:u+hor*42,y:v+(!hor)*42,hor,bridge})
  if(bridge)decks.push({x:u+42,y:v});
  for(let side of [-1,1]){
   const point=(along,across)=>hor?[u+along,v+across*side]:[u+across*side,v+along];
   const start=!hor&&i===0&&j===0;
   if(start){
    if(side<0){
     lantern(-7.98,39,0,0).warm=false;lantern(-8,66,0,0).warm=true;
     prop(5,-7.2,46,16);prop(5,-7.2,26,10);
     parked.push({x:-5.4,y:45,a:PI-.012,color:1,park:true});
     pine(-8.98,57,.76,1);pine(-9.24,18,.68,4)
    }else{
     lantern(8,19,PI,0).warm=true;lantern(8,63,PI,0).warm=true;
     for(let [x,y,z,k] of [[12,28,.76,0],[12,37,.62,4],[12,59,1.1,2],[9,70,.76,0]])pine(x,y,z,k)
    }
    continue
   }
   if(bridge){
    if(j!==1)lantern(...point(22+(side+1)*20,7.71),side===1?-PI/2:PI/2,0)
    continue
   }
   const river=!hor&&((i===1&&side===1)||(i===2&&side===-1))
   for(let k=0;k<2;k++){
    let t=13+36*k+(side<0?14:0);
    lantern(...point(t,7.54),hor?(side===1?-PI/2:PI/2):(side===1?PI:0),0)
    pine(...point(t+6,10.6),rnd(.72,1.05),choiceTree());
    if(!river&&k<1){
     pine(...point(t+15,11.2),rnd(.61,1.07),choiceTree());
     prop(3,...point(t+10,9.42),1,0,hor?PI/2:0)
    }
    if(river)lantern(...point(t+10,11.4),0,1)
   }
   let pt=point(12.1,7.8);prop(4,...pt,1,0,hor?PI/2:0);
   if(rnd(0,1)<.43){
    const cnt=rnd(0,1)>.38?2:1,first=rnd(18,52);
    for(let k=0;k<cnt;k++){
     const [x,y]=point(first+k*6.4,5.46);
     const a=hor?(side===1?PI/2:-PI/2):(side===1?0:PI);
     parked.push({x,y,a:a+rnd(-.032,.032),color:1+floor(rnd(0,4)),park:true})
    }
   }
  }
 }
}
function choiceTree(){return [0,0,1,1,2,2,4,4,5][floor(rnd(0,9))]}
for(let y=-18,k=0;y>-159;y-=18,k++){
 let x=curve(y),side=k%2?-1:1,wide=Math.sqrt(1+slope(y)**2);
 lantern(x+side*7.65*wide,y,side===1?PI:0,0).warm=k%3!==1;
}
prop(6,curve(-67)+10,-67,1);
for(let t=-lim-60;t<lim+65;t+=5)for(let s of [-1,1]){
 pine(s*rnd(lim+12,lim+53),t,rnd(1,1.8));pine(t,s*rnd(lim+12,lim+44),rnd(1,1.8))
}
// North bypass. Sample the same centreline for asphalt, collision and the tour.
const forest=[],forestR=t=>168+12*sin(5*t)*sin(t)**2;
for(let i=0;i<=540;i++){
 const t=PI*i/540,r=forestR(t);
 forest.push({x:-168+r*cos(t),y:-lim-r*sin(t)})
}
for(let i=0;i<=540;i++){
 const u=forest[max(0,i-1)],v=forest[min(540,i+1)];
 forest[i].a=atan2(v.x-u.x,u.y-v.y)
}
function forestPoint(i,side=0){
 const {x,y,a}=forest[i];
 return {x:x+side*cos(a),y:y+side*sin(a),a}
}
function forestRoad(x,y){
 const i=clamp(round(540/PI*atan2(-lim-y,x+168)),0,540);
 const u=forest[i],nx=cos(u.a),ny=sin(u.a);
 return {nx,ny,dist:(x-u.x)*nx+(y-u.y)*ny,i}
}
const entry=forestPoint(85,2);
dests.push(['Сосновый тракт',entry.x,entry.y,entry.a]);
for(let i=objects.length-1;i>=0;i--){
 const p=objects[i];
 if(p.y<-lim&&p.t===0&&abs(forestRoad(p.x,p.y).dist)<14)objects.splice(i,1)
}
for(let i=10;i<532;i+=3)for(let sign of [-1,1]){
 for(let row=0;row<3;row++){
  const p=forestPoint(i,sign*rnd(12+row*9,19+row*10));
  if(p.y<-lim-6)pine(p.x+rnd(-1,1),p.y,rnd(.85,1.52),floor(rnd(0,3)))
 }
 if(i%36===10){
  const p=forestPoint(i,sign*7.9);
  if(sign===(i%72===10?1:-1))lantern(p.x,p.y,p.a+(sign>0?PI:0),0).warm=i%108===10
 }
 if(i%12===10){
  const p=forestPoint(i,sign*6.9);prop(7,p.x,p.y,1,sign)
 }
}
objects.sort((a,b)=>a.depth-b.depth);
// Continuous sightseeing circuit. All segments lie on streets reachable in free drive.
let route=[];
function addPoint(x,y){
 let p=route.at(-1),d=p?p.d+hypot(x-p.x,y-p.y):0;
 if(p&&d===p.d)return;
 route.push({x,y,d})
}
function bend(x,y,ang){
 for(let i=0;i<=40;i++)addPoint(x+10.5*cos(ang+PI*.5*i/40),y+10.5*sin(ang+PI*.5*i/40))
}
for(let y=45;y>=-155;y--)addPoint(2+curve(y),y);
bend(12.5,-155.5,PI);bend(239.5,-155.5,1.5*PI);
bend(239.5,71.5,0);bend(12.5,71.5,.5*PI);addPoint(2,45);
const urban=route;
route=[];
for(let i=9;i<=531;i++){
 const p=forestPoint(i,2);addPoint(p.x,p.y)
}
// South to east and east to north, both left turns
for(let i=0;i<=40;i++)addPoint(-327.5-10.5*cos(i*PI/80),-428.5+10.5*sin(i*PI/80));
for(let i=0;i<=40;i++)addPoint(-8.5+10.5*sin(i*PI/80),-428.5+10.5*cos(i*PI/80));
addPoint(route[0].x,route[0].y);
const country=route;
route=urban;
let tripLength=route.at(-1).d;
function atDist(d){
 d=(d%tripLength+tripLength)%tripLength;
 let a=0,b=route.length-1;
 while(a<b-1){let i=(a+b)>>1;if(route[i].d<=d)a=i;else b=i}
 const p=route[a],q=route[b],t=(d-p.d)/(q.d-p.d);
 return {x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t}
}
const iceFields=tiles.filter(t=>t.bridge||((t.x+2*t.y)/42)%3!==0).map(t=>({
 x:t.x+(t.hor?0:1.9),y:t.y+(t.hor?1.9:0),a:t.hor?PI/2:0
}));
for(let k=45;k<530;k+=68)iceFields.push(forestPoint(k,2));
function iceAt(x,y){
 for(const f of iceFields){
  const u=x-f.x,v=y-f.y;
  if(abs(u)>9||abs(v)>9)continue;
  const dx=u*cos(f.a)+v*sin(f.a),dy=v*cos(f.a)-u*sin(f.a);
  const influence=1-dx*dx/5.3-dy*dy/68;
  if(influence>0)return influence
 }
 return 0
}
