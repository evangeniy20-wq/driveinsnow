'use strict';
// Metres, same origin as the original central 840 × 840 m neighbourhoods.
const reach=840,railX=558,arteries=[],outposts=[],junctions=[],drives=[],billboards=[];
const westPass=y=>-752+47*sin((y+672)*PI/1344*9)*sin((y+672)*PI/1344*3);
function highway(x,y,u,v){
 const horizontal=y===v,length=abs(horizontal?u-x:v-y);
 arteries.push({x,y,u,v,horizontal,length});
 for(let j=25;j<length;j+=54){
  const side=j%108>50?-1:1;
  const px=x+(horizontal?j:side*8.6),py=y+(horizontal?side*8.6:j);
  if(abs(px-railX)<14||abs(px-westPass(py))<10)continue;
  const obj=lantern(px,py,horizontal?-side*PI/2:side>0?PI:0,0);
  obj.warm=(j%162===25)
 }
}
for(const x of [-840,-672,672,840])highway(x,-840,x,840);
for(const y of [-840,-672,672,840])highway(-840,y,840,y);
for(const y of [-336,0,336]){
 highway(-840,y,-420,y);highway(420,y,840,y)
}
for(const x of [-420,420]){
 highway(x,-840,x,-420);highway(x,420,x,840)
}
highway(0,420,0,840);
highway(196,656,327,656);highway(196,656,196,672);highway(327,656,327,672);
function roadGap(x,y){
 let d=y>=-672&&y<=672?abs(x-westPass(y)):9999;
 for(const t of arteries){
  if(x<t.x-12||x>t.u+12||y<t.y-12||y>t.v+12)continue;
  d=min(d,t.horizontal?abs(y-t.y):abs(x-t.x))
 }
 return d
}
for(const a of arteries)if(a.horizontal){
 for(const b of arteries)if(!b.horizontal&&a.x<=b.x&&a.u>=b.x&&b.y<=a.y&&b.v>=a.y)junctions.push([b.x,a.y]);
 if(abs(a.y)<=672&&a.x<=-752)junctions.push([westPass(a.y),a.y])
}
function site(x,y,w,d,h,kind){
 const o={x,y,w,d,h,kind,depth:0,t:8};outposts.push(o);return o
}
for(let s of [-1,1]){
 for(let i=0;i<6;i++)site(-672+25*s,-293+48*i,21,30,17,'panel');
 for(let i=0;i<5;i++)site(672+26*s,42+i*52,22,25,26+7*((i+(s>0?1:0))%3),'tower');
 for(let i=0;i<8;i++)site(-365+i*38,672+18*s,10,10,5,'hut');
}
site(470, -362,21,11,5,'cafe');site(470,-350,19,9,4,'fuel');
site(365,650,40,13,9,'terminal');site(390,640,8,7,18,'control');
site(-638,-173,11,10,5,'play');
for(let t of [[445,-327,'24 ЧАСА'],[-660,-87,'СЕВЕР'],[652,290,'СИТИ'],[-189,659,'ОЗЁРЫ'],[311,662,'АЭРОПОРТ'],[515,11,'ВОКЗАЛ']])billboards.push(t);
for(const x of [454,496,616,652]){
 site(x,369,32,28,12,'mill');site(x,436,29,25,9,'mill')
}
for(let j of [-1,1])site(-540+j*49,514,17,56,8,'depot');
billboards.push([483,390,'ТЭЦ • 06'],[-540,478,'ДРИФТ'],[-240,639,'ЛЁД']);
for(const x of [-560,-540,-520])site(x,-562,11,10,5,'hut');
function zone7(x,y){
 if(abs(x-197)<36&&abs(y+520)<38)return 'Площадь звезды';
 if(abs(x-612)<37&&abs(y+166)<31)return 'Паркинг −1';
 if(abs(x+540)<40&&abs(y+546)<37)return 'Лесной приют';
 if(abs(x+730)<18&&abs(y+500)<16)return 'Огни города';
 return ''
}
function cleared6(x,y){return !!zone7(x,y)||abs(x-197)<10&&y>-672&&y<-527||abs(x+540)<10&&y>-545&&y<-336||abs(y+166)<10&&x>610&&x<672||abs(y+500)<10&&x>-778&&x<-730|| hypot((x+231)*.85,y-545)<94||abs(x+231)<14&&y>544&&y<672||x>430&&x<671&&y>340&&y<461||abs(x+540)<59&&y>452&&y<576||abs(x+540)<13&&y>331&&y<510}
function inLot(x,y){
 if(cleared6(x,y))return true;
 return outposts.some(o=>abs(o.x-x)<o.w/2+3&&abs(o.y-y)<o.d/2+3)||x>155&&x<408&&y>540&&y<666||abs(x-railX)<8||abs(x-470)<29&&abs(y+350)<24
}
for(let i=objects.length-1;i>=0;i--){
 const o=objects[i];if(o.t===0&&cleared6(o.x,o.y)){objects.splice(i,1);continue}
 if(o.t===0&&(abs(o.x)>424||abs(o.y)>424)&&roadGap(o.x,o.y)<11)objects.splice(i,1)
}
const wetBank90=(x,y)=>x>94&&x<158&&abs(y)<436||hypot((x+231)/96,(y-545)/81)<1;
for(let i=objects.length-1;i>=0;i--){
 const o=objects[i];if(o.t===0&&wetBank90(o.x,o.y))objects.splice(i,1)
}
const groves=new Map();
for(let k=0;k<13100;k++){
 const x=rnd(-865,865),y=rnd(-865,865);
 if(wetBank90(x,y)||max(abs(x),abs(y))<434||inLot(x,y)||roadGap(x,y)<12||x<westPass(y)&&x>westPass(y)-31&&abs(y)<668)continue;
 if(y<-420&&abs(forestRoad(x,y).dist)<33)continue;
 const tree={x,y,size:rnd(.76,1.52),kind:floor(rnd(0,3)),t:0};
 const key=floor(x/64)+','+floor(y/64);
 if(!groves.has(key))groves.set(key,[]);
 groves.get(key).push(tree)
}
// A deep tree line outside the drivable square, continuous across its corners.
for(let s of [-1,1])for(let axis of [0,1])for(let row=0;row<8;row++){
 for(let i=-886;i<=886;i+=5){
  const t=i+1.9*sin(i+row*14),v=s*(854+row*4+1.46*cos(i+row*7));
  const x=axis?v:t,y=axis?t:v,key=floor(x/64)+','+floor(y/64);
  if(!groves.has(key))groves.set(key,[]);
  groves.get(key).push({x,y,kind:abs(i+row)%3,size:1.36+.32*cos(i*71+row),t:0})
 }
}
function localTrees(x,y,r,visit){
 if(max(abs(x),abs(y))+r<430)return;
 for(let i=floor((x-r)/64);i<=floor((x+r)/64);i++)for(let j=floor((y-r)/64);j<=floor((y+r)/64);j++){
  const group=groves.get(i+','+j);if(group)for(const o of group)visit(o)
 }
}
dests.push(['Северный двор',-670,-172,0],['Сити',674,110,0],['Озёры',-243,674,PI/2],
 ['Перевал',westPass(85)+2,85,-Math.atan((westPass(86)-westPass(84))/2)],
 ['Заправка',457,-334,PI/2],['Переезд',543,2,PI/2],['Аэропорт',286,654,-PI/2],['Полярное шоссе',-302,-838,PI/2]);
dests.push(['Ледовый круг',-231,509,PI/2],['Промзона',481,403,PI/2],['Дрифт-клуб',-540,545,0],['Ночная набережная',82,54,0],['Северный тоннель',-538,443,0]);
function circuit(points){
 let d=0;return points.map(([x,y],i)=>{if(i)d+=hypot(x-points[i-1][0],y-points[i-1][1]);return{x,y,d}})
}
const ring=circuit([[-670,-670],[670,-670],[670,670],[-670,670],[-670,-670]]);
const hairpins=circuit([...Array.from({length:673},(_,i)=>[westPass(672-i*2)+2,672-i*2]),[-838,-670],[-838,670],[westPass(672)+2,672]]);
const airportLoop=circuit([[2,422],[418,422],[418,670],[325,670],[325,654],[198,654],[198,670],[2,670],[2,422]]);
const outer=circuit([[-838,-838],[838,-838],[838,838],[-838,838],[-838,-838]]);
const localLoop=circuit([[422,-334],[670,-334],[670,2],[422,2],[422,-334]]);
// Round the right-angle turns without rounding the winding sections.
function smoothLoop(path){
 let output=[];
 for(let i=0;i<path.length-1;i++){
  const p=path[i],a=path[i===0?path.length-2:i-1],b=path[i+1];
  const r=min(8,hypot(p.x-a.x,p.y-a.y)*.45,hypot(b.x-p.x,b.y-p.y)*.45);
  const x=atan2(a.y-p.y,a.x-p.x),y=atan2(b.y-p.y,b.x-p.x);
  if(r<2){output.push([p.x,p.y]);continue}
  for(let n=0;n<=22;n++){
   const t=n/22;
   output.push([p.x+r*((1-t)**2*cos(x)+t*t*cos(y)),p.y+r*((1-t)**2*sin(x)+t*t*sin(y))])
  }
 }
 return circuit([...output,output[0]])
}
drives.push(...[ring,hairpins,airportLoop,outer,localLoop].map(smoothLoop));
function routeFor(x,y){
 if(y<-lim+6&&y>-620&&x<7&&x>-343)return country;
 if(max(abs(x),abs(y))<=429)return urban;
 if(x<-697&&abs(y)<670)return drives[1];
 if(y>630&&x>172&&x<408)return drives[2];
 let best=Infinity,chosen=drives[0];
 for(const path of drives)for(let i=1;i<path.length;i++){
  let a=path[i-1],b=path[i],u=b.x-a.x,v=b.y-a.y;
  let t=clamp(((x-a.x)*u+(y-a.y)*v)/(u*u+v*v||1),0,1);
  let d=hypot(a.x+t*u-x,a.y+t*v-y);
  if(d<best){best=d;chosen=path}
 }
 return chosen
}
let railOffset=0,flightOffset=0;
function railPhase(y){
 const sec=((seconds+railOffset+9-y/28)%78+78)%78;
 return {sec,closed:sec>=3&&sec<17,lift:clamp(min((sec-3)/2,(17-sec)/2),0,1)}
}
const railStops=[-840,-672,-336,0,336,672,840];
function trainY(){return ((seconds+railOffset+9+25)%78-25)*28-280}
function crossingNow(x,y){
 return abs(x-railX)<28&&railStops.some(r=>abs(y-r)<11&&railPhase(r).closed)
}
function region(x,y){
 if(zone7(x,y))return zone7(x,y);
 if(abs(x+540)<12&&y>370&&y<450)return 'Северный тоннель';
 if(hypot((x+231)*.85,y-545)<97)return y>579?'Замёрзшее озеро':'Ледовый круг';
 if(x>431&&x<671&&y>345&&y<460)return 'Промзона';
 if(abs(x+540)<63&&y>450&&y<570)return 'Дрифт-клуб';
 if(abs(x-railX)<43)return 'Железнодорожный переезд';
 if(y<-785)return 'Полярное шоссе';
 if(x<-700&&abs(y)<670)return 'Снежный перевал';
 if(x<-525&&y<0)return 'Северный двор';
 if(x>600&&abs(y)<332)return 'Деловой центр';
 if(y>534&&x>172&&x<437)return 'Аэропорт';
 if(y>550&&x<0)return 'Озёры';
 if(x>420&&y<-300&&y>-396)return 'Заправка';
 return 'Загородное шоссе'
}

dests.push(['Замёрзшее озеро',-231,586,0]);

dests.push(['Площадь звезды',197,-535,PI],['Огни города',-730,-500,-PI/2],['Паркинг −1',613,-166,-PI/2],['Лесной приют',-540,-540,0],['Спринт 400 м',-580,-838,PI/2],['Серпантин',westPass(-612),-612,PI-Math.atan((westPass(-613)-westPass(-611))/2)],['Мойка и АЗС',470,-347,0]);
