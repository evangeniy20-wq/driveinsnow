'use strict';
// Metres, +Y south. Retail fronts use a local axis along the shop and
// a normal pointing out of the doorway, both aligned to the city grid.
const centres83=[],huts83=[],retail83=[],courts83=[],land83=new Map(),edges83=[];
const shops83=[
 ['ПЕКАРНЯ','#8b432e','#ffd89e'],['ЦВЕТЫ','#205249','#f1cbcc'],['КНИГИ','#613040','#ffd399'],
 ['СПОРТ','#1a415c','#b2efff'],['КОФЕ','#184942','#ffeead'],['АПТЕКА','#19565b','#93f3d9'],
 ['ОДЕЖДА','#503145','#f1dec8'],['ИГРУШКИ','#885137','#ffeaaa'],['ЧАЙ','#643737','#ffdea0'],
 ['ВАФЛИ','#97412b','#ffdc9a'],['КАКАО','#254a59','#f6ddbe'],['ЁЛКИ','#145040','#ccebb2'],
 ['ПОЛЮС','#192f46','#a0e9ff'],['МЕРИДИАН','#602f2f','#ffd080'],['КИНО','#652b41','#ffb9a2'],
 ['ЗИМНЯЯ ЯРМАРКА','#802e2c','#ffe6ab']
];
const districtStart83=dests.length;
dests.push(['ТЦ «Полюс»',210,-3.6,PI/2],['Зимняя ярмарка',42,228,0],
 ['Снежный двор',-378,243,PI/2],['ТЦ «Меридиан»',-210,248.4,PI/2],
 ['Улица витрин',-250,-192.8,0],['Скальный поворот',westPass(-228)+1.85,-228,-Math.atan((westPass(-227)-westPass(-229))*.5)]);
const start10=dests.length,routes10=['ski','village','docks','airfield','decks','circuit','iceway','yard','build'];
dests.push(['Курорт «Пик»',-544,-574,PI],['Деревня Сосны',-330,674,PI/2],['Контейнерный порт',488,404,PI/2],['Авиагавань',318,646,PI/2],['Паркинг • 3 уровня',631,-166,-PI/2],['Старое кольцо',-615,775,PI/2],['Ледяная река',-672,563,0],['Уютный двор',-670,-223,0],['Новая стройка',674,315,0]);
function area83(x,y){
 for(let i=start10;i<dests.length;i++)if(hypot(x-dests[i][1],y-dests[i][2])<17)return dests[i][0];
 if(abs(x-210)<35&&abs(y+42)<49)return 'ТЦ «Полюс»';
 if(abs(x+210)<35&&abs(y-210)<49)return 'ТЦ «Меридиан»';
 if(abs(x-42)<34&&abs(y-210)<46)return 'Зимняя ярмарка';
 if(abs(x+378)<23&&abs(y-230)<26)return 'Снежный двор';
 if(abs(x+252)<14&&abs(y+210)<38)return 'Улица витрин';
 if(abs(x-westPass(y))<14&&abs(y+228)<42)return 'Скальный поворот';
 return ''
}
function clearLot83(x,y,w,d,housesToo=false){
 const inside=o=>abs(o.x-x)<w/2&&abs(o.y-y)<d/2;
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i];
  if(inside(o)&&(o.t===0||o.t===3||housesToo&&o.t===2))objects.splice(i,1)
 }
 if(housesToo){
  for(let i=houses.length-1;i>=0;i--)if(inside(houses[i]))houses.splice(i,1);
  for(let i=parks.length-1;i>=0;i--)if(inside(parks[i]))parks.splice(i,1)
 }
}
function front83(x,y,j){
 const u=[1,0,-1,0][j],v=[0,1,0,-1][j];
 return {x,y,j,u,v,pt:(a,b,h=0)=>[x+u*a-v*b,y+v*a+u*b,h]}
}
function hut83(x,y,j,id){
 clearLot83(x,y,6.6,6.6);
 const shop=site(x,y,j%2?3.48:4.7,j%2?4.7:3.48,3.83,'kiosk');
 Object.assign(shop,front83(x,y,j),{id,retail:true});
 huts83.push(shop)
}
function court83(x,y,j,scale){
 clearLot83(x,y,(j%2?14:23)*scale+2,(j%2?23:14)*scale+2);
 courts83.push({...front83(x,y,j),scale})
}
for(const [x,y,id] of [[210,-42,12],[-210,210,13]]){
 clearLot83(x,y,65,66,true);
 const mall=site(x,y-8,50,36,id===12?10.4:11.2,'mall');
 Object.assign(mall,{id,retail:true,front:y+10});
 centres83.push(mall);
 // No parked vehicles or conifers blocking the plaza entrance.
 clearLot83(x,y+31,35,5);
 for(let i=parked.length-1;i>=0;i--)if(abs(parked[i].x-x)<19&&abs(parked[i].y-y-36.5)<2)parked.splice(i,1);
 for(const side of [-1,1]){
  lantern(x+side*12.7,y+16,side<0?0:PI,1);
  lantern(x+side*23.4,y+29,side<0?0:PI,1);
  for(let n=0;n<3;n++)if(n!==Number(side>0)){
   parked.push({x:x+side*(15.9+3.16*n),y:y+23.4,a:n===2?PI:0,color:(n+id+side)%5,park:true})
  }
 }
}
clearLot83(42,210,65,65,true);
clearLot83(42,241,16,6);
for(const s of [-1,1]){
 for(let k=0;k<4;k++)hut83(42+s*10,191+10*k,s===1?1:3,8+(k+Number(s>0)*2)%4);
 hut83(42+s*5.2,185,0,s===1?0:7);
 for(let k=0;k<3;k++)pine(42+s*(17+k*5),189+k*14,.9+k*.2,k);
 for(let k=0;k<2;k++)lantern(42+s*13.4,204+k*22,0,1)
}
pine(42,192,1.22,3);
court83(-378,229,0,1.11);
clearLot83(-378,244,23,11);
hut83(-388.6,219.7,0,10);hut83(-382,219.7,0,9);
for(const s of [-1,1])lantern(-378+s*11.7,227,s>0?PI:0,1);
court83(16.7,43,1,.76);
court83(-126,151,0,.81);
court83(294,-100,0,.78);
hut83(15,18,1,4);hut83(15,65,1,0);
hut83(-144,148,0,10);hut83(315,-107,0,7);
for(const [k,t] of tiles.entries()){
 if(t.bridge)continue;
 const {x,y,hor}=t;
 // Keep the walkways and the corners at pedestrian crossings open.
 for(const side of [-1,1]){
  const ox=x+(hor?0:side*6.79),oy=y+(hor?side*6.79:0);
  const gap=hor&&side<0&&((x===210&&y===0)||(y===252&&(x===42||x===-210||x===-378)));
  edges83.push({x:ox,y:oy,hor,side,gap,key:k*3+side});
 }
 if(k%5!==1||!hor||abs(x-126)<52)continue;
 const hx=x,hy=y+(k%2?13.5:-13.5);
 if(area83(hx,hy)||abs(hx)<84&&hy<0&&hy>-168)continue;
 if(houses.some(b=>abs(b.x-hx)<b.w/2+3&&abs(b.y-hy)<b.d/2+3))continue;
 if(parks.some(b=>abs(b.x-hx)<39&&abs(b.y-hy)<39))continue;
 hut83(hx,hy,hy<y?0:2,[4,8,7,9,0,10][k%6])
}
// Keep the shape of residential buildings and replace just their street-level shops.
for(const o of houses){
 const snapX=round(o.x/block)*block,snapY=round(o.y/block)*block;
 const key=abs(round(o.x*7+o.y*19));
 for(const j of [o.x>snapX?1:3,o.y>snapY?2:0]){
  const axis=j%2,dist=axis?abs(o.x-snapX)-o.w/2:abs(o.y-snapY)-o.d/2;
  if(dist<9||dist>15||key%3===0&&axis===0&&snapX!==-252)continue;
  const f=front83(o.x,o.y,j);f.owner=o;
  f.base=(axis?o.w:o.d)/2;
  f.span=(axis?o.d:o.w)/2;
  f.id=(key+j*7+floor((o.x+420)/32)+floor((o.y+420)/42))%8;
  if(o.x===-20.8&&j===3)f.id=o.y>40?0:1;
  (o.shops83??=[]).push(f);
  retail83.push(f)
 }
}
// Local deterministic detail never consumes the traffic or weather random stream.
let seed83=156537;
function rand83(){seed83=(Math.imul(seed83,1664525)+1013904223)>>>0;return seed83/4294967296}
function mound83(x,y,w,d,h,rock=false){
 const key=floor(x/32)*1024+floor(y/32);
 if(!land83.has(key))land83.set(key,[]);
 const obj={x,y,w,d,h,rock,seed:rand83()*31};
 land83.get(key).push(obj);
 return obj
}
function nearby83(x,y,r,visit){
 for(let i=floor((x-r)/32);i<=floor((x+r)/32);i++)for(let j=floor((y-r)/32);j<=floor((y+r)/32);j++){
  const group=land83.get(i*1024+j);if(!group)continue;
  for(const o of group)if(abs(o.x-x)<r&&abs(o.y-y)<r)visit(o)
 }
}
function shoulder83(x,y,dx,dy,s,cliff=false){
 const t=rand83(),w=.61+1.1*t;
 const along=(x,y,n)=>[x+dx*n*s,y+dy*n*s];
 const nx=abs(dx),ny=abs(dy);
 mound83(...along(x,y,8.66+t*1.6),.84+ny*w,.84+nx*w,.51+.55*t);
 if(cliff||t>.46){
  const high=cliff?2.75+t*3.1:.88+t*1.26;
  mound83(...along(x,y,14.4+t*2),3.7+ny*2.7,3.9+nx*2.7,high*.9);
  mound83(...along(x,y,12.25+t*1.78),1.85+ny,1.7+nx,high,true);
  mound83(...along(x-dy*1.64,y+dx*1.64,10.48),.64+t*.7,.71+t*.47,.52+t*.53,true);
  if(cliff)mound83(...along(x,y,21.6),6.2+ny*3,6.2+nx*3,high*1.42)
 }
}
for(const e of edges83)for(let k=0;k<5;k++){
 const t=-28.3+k*13.8+rand83()*3.32;
 const u=e.side*(.34+rand83()*.67);
 if(e.gap&&abs(t)<13||rand83()<.25)continue;
 const x=e.x+(e.hor?t:u),y=e.y+(e.hor?u:t);
 const n=.78+rand83()*2.2,b=.37+rand83()*.38;
 mound83(x,y,e.hor?n:b,e.hor?b:n,.17+rand83()*.32);
 if(k%2===0)mound83(x+rand83()-.5,y+rand83()-.5,.2,.26,.18,true)
}
for(let y=-155;y<-17;y+=5.8)for(const s of [-1,1]){
 const m=slope(y),l=hypot(1,m);shoulder83(curve(y),y,1/l,-m/l,s)
}
for(let k=18;k<526;k+=6)for(const s of [-1,1]){
 const v=forest[k];shoulder83(v.x,v.y,cos(v.a),sin(v.a),s,k>113&&k<232&&s>0)
}
for(let y=-653;y<652;y+=5.12)for(const s of [-1,1]){
 if(abs(y+500)<43||abs(y)<15||abs(abs(y)-336)<15)continue;
 const m=(westPass(y+1)-westPass(y-1))*.5,l=hypot(1,m);
 shoulder83(westPass(y),y,1/l,-m/l,s,s<0&&abs(y+228)<113)
}
for(const o of parks)for(let j=0;j<12;j++){
 const t=j*TAU/12;
 const x=o.x+27*cos(t),y=o.y+26*sin(t);
 if(courts83.some(c=>abs(x-c.x)<14&&abs(y-c.y)<10))continue;
 mound83(x,y,1.1+rand83()*2.5,1.2+rand83()*2,.59+rand83()*.89);
 if(j%2)mound83(x+1.2,y-.4,.86,.61,.79,true)
}
