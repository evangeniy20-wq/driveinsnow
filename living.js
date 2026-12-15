'use strict';
// Classic world simulation. Elevated details use the same projection as the roofs.
const eye8={p:pitch,l:lift,d:34,cx:0,cy:0};
const prints10=[],fixtures10=[],blocks10=[...houses,...outposts],lines10=[];
let deck10=0,wind10,beat10=-1,voices10=0,buried10=0,scan10=0;
const fire10=unit6('fire'),searchState10={};
function clearSearch10(){
 Object.assign(searchState10,{blind:0,check:0,block:null,heli:false,x:0,y:0});
 for(const c of patrol6)c.side10=0
}
clearSearch10();
function resetTown10(){
 deck10=buried10=scan10=0;prints10.length=0;fire10.active=false;
 for(const f of fixtures10)f.down=0
}
function arrive10(k){
 rotateCam([.42,.43,.65,.36,.25,.48,.27,.54,.42][k-start10]);
 if(k===start10+3)flightOffset=18-seconds
}
for(const [key,trees] of groves)groves.set(key,trees.filter(({x,y})=>!(
 x>-682&&x<-550&&y>698&&y<800||abs(x+540)<23&&y<-566&&y>-673||
 x>-667&&x<-627&&y>342&&y<670||abs(x-648)<17&&abs(y-315)<18||
 x>450&&x<551&&y>385&&y<420)));
for(let i=0;i<blocks10.length;i++){
 const a=blocks10[i];
 if(!a.sill&&a.kind!=='panel')continue;
 const b=blocks10.find(b=>b!==a&&b.x>a.x&&abs(b.y-a.y)<6&&b.x-a.x-(b.w+a.w)/2>4&&b.x-a.x-(b.w+a.w)/2<36);
 if(b&&(i%3===0||a.kind==='panel'))lines10.push([a,b]);
 if(i%3===0)fixtures10.push({x:a.x,y:a.y+a.d/2+1.6,type:i%2});
}
for(const x of [-330,-300,-266,-226,-198,-156])for(let i=0;i<4;i++)fixtures10.push({x:x+i*2.7,y:662,type:2});
for(const t of tiles.filter((_,i)=>!(i%4)))fixtures10.push({x:t.x+(t.hor?21:7.7),y:t.y+(t.hor?7.7:21),type:1});
function foot10(x,y,j,animal){
 if(paused||!quality||floor(seconds*5)===voices10&&prints10.length>280)return;
 const t=floor(seconds*5);
 if(voices10!==t){voices10=t;while(prints10.length>240||prints10.length&&seconds-prints10[0].s>21)prints10.shift()}
 const d=t%2?.11:-.11;
 x+=j%2?0:d;y+=j%2?d:0;
 if(prints10.slice(-48).some(o=>abs(o.x-x)+abs(o.y-y)<.26))return;
 if(lane82(x,y)>6&&!wetBank90(x,y))prints10.push({x,y,j,s:seconds,animal})
}
function carry10(kind,j,h){
 if(!kind)return;
 const x=(j===3?-1:1)*.39*h;
 if(kind===3){box(x,-1.34,.114,.24,'#0c182b');line(0,-.8,x,-1.17,.114,'#485575')}
 else{
  const w=kind===2?.55:.35;
  box(x-w/2,-.77,w,kind===2?.51:.43,kind===2?'#e49537':'#bd9371');
  box(x-w/2,-.71,w,.051,'#ffdea4')
 }
}
function roof10(o,opacity){
 if(opacity<.74||o.kind&& !['panel','tower','hut'].includes(o.kind))return;
 const {x,y,w,d}=o,h=homeHeight(o),a=x-w*.21,b=y+d*.16;
 if(w>8){
  strut(a,b,h,a,b,h+3,.069,'#2a384a');
  for(let i=0;i<5;i++)strut(a-.74+i*.07,b,h+2+i*.19,a+.74-i*.07,b,h+2+i*.19,.052,'#9babb7');
  strut(a,b,h,a+2,b+1,h+2,.029,'#323b45');
  local(a+2,b+1,0,h+2);disc(0,0,.62,'#71859a');disc(.07,.08,.51,'#b8c5d6');
  strut(a+2,b+1,h,a+2,b+1,h+2,.09,'#444f63')
 }
 const front=y+Math.sign(cs)*d*.5;
 for(let i=0;i<w;i++){
  const u=x-w/2+i,z=h-.24-.19*sin(PI*i/5)**2;
  strut(u,front,h,u,front,h-.16-.66*cos(i*78+x)**6,.062,'#ddf8ffac');
  if(i%2||sky.sun>.74)continue;
  flat(u,front,z);disc(0,0,.092,['#ffaa56','#a1def2','#f87763'][i%3]);sprite(art.warm,0,0,1.3,1.3,.24)
 }
 if(sky.windows>.35&&quality&&w>9){
  for(let j=0;j<3;j++){
   const k=x+(j-1)*w*.29;
   flat(k,front,h*.54);sprite(art.warm,0,0,3.8,4.7,sky.windows*(.069+.028*cos(j+x+seconds*.7)))
  }
 }
 if(sky.cast>.02){
   strut(a,b,h,a+sky.dx*3,b+sky.dy*3,h,.087,'#0e203550');
   strut(a+sky.dx*2-.55,b+sky.dy*2,h,a+sky.dx*2+.55,b+sky.dy*2,h,.082,'#0e203550')
  }
 if(o.kind==='hut')smoke(x+2,y,h+1)
}
function laundry10(a,b){
 const x=a.x+a.w/2,u=b.x-b.w/2,h=min(homeHeight(a),homeHeight(b))*.71;
 const p=t=>[x+t*(u-x),a.y+(b.y-a.y)*t,h-1.42*sin(PI*t)];
 for(let i=1;i<=16;i++)strut(...p((i-1)/16),...p(i/16),.044,'#303949');
 for(let i=2;i<=14;i+=2){
  const [v,y,z]=p(i/16),w=min(1.37,(u-x)*.095);
  wall(v,y,z,1,0);g.transform(1,.08*sin(i),.21*sin(seconds*2+i),1,0,0);
  box(-w/2,0,w,.7+.47*sin(i)**2,['#9daaba','#c6bdad','#944f54','#527299'][i/2%4]);
  box(-w/2,.12,w,.05,'#ffffff6b');box(-w*.4,-.08,.063,.17,'#503828')
 }
}
function hidden10(c){
 if(garage7(pos.x,pos.y))return true;
 const dx=pos.x-c.x,dy=pos.y-c.y;
 if(hypot(dx,dy)>83)return true;
 return blocks10.some(b=>{
  if(abs(b.x-pos.x)>abs(dx)+b.w/2||abs(b.y-pos.y)>abs(dy)+b.d/2)return false;
  const x=(b.x-c.x)/(dx||1e-8),y=(b.y-c.y)/(dy||1e-8),w=b.w*.5/abs(dx||1e-8),h=b.d*.5/abs(dy||1e-8);
  return max(0,x-w,y-h)<min(1,x+w,y+h)
 })
}
function search10(dt,speed){
 if(!heat6)return false;
 const s=searchState10,units=patrol6.filter(c=>c.active&&!c.wreck);
 s.heli=heat6>=4.8&&!garage7(pos.x,pos.y)&&!inTunnel6();
 if(!units.length||route6.length<2){s.heli=false;return false}
 s.check-=dt;
 if(s.check<=0){
  s.check=.14;s.seen=s.heli||units.some(c=>!hidden10(c));
  if(s.seen&&s.blind<=.65){s.x=pos.x;s.y=pos.y}
 }
 if(garage7(pos.x,pos.y))s.seen=false;
 if(s.seen){
  if(s.blind>.65){
   route6.push({x:pos.x,y:pos.y,d:distance6+=hypot(pos.x-s.x,pos.y-s.y)});
   announce('Вас заметили')
  }
  s.blind=0;
  if(!s.block&&heat6>=3&&speed>10){
   const hor=abs(sin(pos.a))>.94,vert=abs(cos(pos.a))>.94;
   const x=pos.x+(hor?Math.sign(sin(pos.a))*46:0),y=pos.y-(vert?Math.sign(cos(pos.a))*46:0);
   if((hor||vert)&&lane82(x,y)<5&&abs(x)<405&&abs(y)<405&&!wetBank90(x,y)){
    s.block={x,y,hor,until:seconds+18};announce('Впереди перекрытие')
   }
  }
  if(s.block&&seconds>s.block.until)s.block=null;
  return false
 }
 s.blind+=dt;
 if(s.blind<.65)return false;
 if(s.blind-dt<.65)announce('Патруль потерял след · идёт поиск');
 for(const c of units){
  c.d6=min(distance6,c.d6+dt*min(9,c.v));
  const q=location6(c.d6);c.x=q.x;c.y=q.y;c.a=q.a;c.v=max(0,c.v-dt*3)
 }
 arrest6=0;
 if(s.blind>7){calm6();cd6=12;announce('Поиск прекращён')}
 return true
}
function flank10(c,i){
 if(heat6<2.1||c.wreck)return;
 const q=location6(min(distance6,c.d6+4));
 if(abs(sin(q.a-c.a))>.12)return;
 const k=(i%2?1:-1)*min(1,max(0,(heat6-2)*.7));
 const x=c.x+cos(c.a)*k,y=c.y+sin(c.a)*k;
 if(lane82(x,y)<5.4){c.x=x;c.y=y}
 if(hypot(c.x-pos.x,c.y-pos.y)<5.1&&abs(pos.speed)>5){
  pos.vx-=cos(c.a)*k*.026;pos.vy-=sin(c.a)*k*.026
 }
}
function response10(dt){
 if(fire10.active&&!fire10.wreck){
  const c=fire10;c.v=min(14,c.run*1.6,avoidPlayer(c));c.run-=c.v*dt;
  c.x+=sin(c.a)*c.v*dt;c.y-=cos(c.a)*c.v*dt;
  if(seconds>c.until)c.active=false
 }
 if((scan10-=dt)>0)return;scan10=.21;
 for(const [c] of wrecks){
  if(c.reported10||c.damage<.29||!near7(c.x,c.y,68)||lane82(c.x,c.y)>6)continue;
  c.reported10=true;
  const a=round(c.a/(PI/2))*PI/2;
  for(const [m,d] of [[fire10,53],[medic6,35]]){
   if(m.active||m.wreck)continue;
   const x=c.x-sin(a)*d,y=c.y+cos(a)*d;
   if(lane82(x,y)>6||abs(x)>836||abs(y)>836)continue;
   Object.assign(m,{x,y,a,v:10,active:true,run:d-(m===fire10?16:8),until:seconds+24,wait:0});
   if(m===medic6)accident6=seconds+.45
  }
 }
}
function worldStep10(dt){
 const v=hypot(pos.vx,pos.vy),s=searchState10.block;
 if(s&&hypot(pos.x-s.x,pos.y-s.y)<5){
  const x=s.hor?pos.y-s.y:pos.x-s.x,y=s.hor?pos.x-s.x:pos.y-s.y;
  if(abs(x)<3.6&&abs(y)<2){pos.vx*=.34;pos.vy*=.34;s.block=null;impact(v)}
 }
 if(deck10&&!garage7(pos.x,pos.y)){deck10=0;announce('Выезд на улицу')}
 if(deck10){
  for(const x of deck10===1?[593,624]:[604,637])blockContact(pos,{x,y:-167,hx:.64,hy:.64},cos(pos.a),sin(pos.a))
 }
 for(const f of fixtures10){
  if(f.down||abs(f.x-pos.x)>3||abs(f.y-pos.y)>3)continue;
  const x=f.x-pos.x,y=f.y-pos.y,a=pos.a;
  if(abs(x*cos(a)+y*sin(a))>1.18||abs(x*sin(a)-y*cos(a))>2.42)continue;
  if(v>4){f.down=seconds;f.a=a;impact(v*.48);pos.vx*=.92;pos.vy*=.92}
  else blockContact(pos,{...f,hx:.21,hy:.21},cos(a),sin(a))
 }
 if(v>3)nearby83(pos.x,pos.y,3,o=>{
  if(o.rock||o.broken10>seconds||hypot(o.x-pos.x,o.y-pos.y)>o.w+1.22)return;
  o.broken10=seconds+46;susp6.v+=.43;
  for(let i=0;i<13;i++)spray.push({x:o.x,y:o.y,t:seconds,vx:rand(-4,4)+pos.vx*.31,vy:rand(-4,4)+pos.vy*.31,s:rand(.46,1.27)})
 });
 if(snow82.depth>.81&&v<2.2&&held.go&&!held.boost&&fleet[model].drive!==2){
  buried10+=dt;
  if(buried10>.77){pos.vx*=.77;pos.vy*=.77;if(buried10-dt<=.77)announce('Сугроб · задний ход или турбо')}
 }else buried10=max(0,buried10-dt*4)
}
function ground10(active){
 base();
 for(const o of prints10){
  if(!visible(o.x,o.y,1))continue;
  const r=o.animal?.07:.094;
  g.globalAlpha=clamp(.42-(seconds-o.s)*(.018+.02*storm),0,.42);
  disc(o.x,o.y,r,'#33455b');
  if(o.animal)for(const d of [-1,0,1])disc(o.x+d*.061,o.y-.092,.031,'#435163');
  else disc(o.x+(o.j%2?.103:0),o.y+(o.j%2?0:.103),r*.79,'#475970')
 }
 g.globalAlpha=1;
 if(wet6>.07){
  g.globalCompositeOperation='lighter';
  for(const c of [pos,...active]){
   const k=c===pos?1:.52;
   local(c.x,c.y,c.a);
   for(const s of [-1,1]){
    sprite(art.light,s*.72,-4.47,.86,6.83,k*wet6*.55);
    sprite(art.red,s*.73,3.54,.9,4.52,k*wet6*(c.braking?.89:.35))
   }
  }
  for(const o of retail83)if(visible(o.x,o.y,12)){
   local(o.x-o.v*o.base,o.y+o.u*o.base,atan2(o.v,o.u));sprite(o.id%2?art.warm:art.blue,0,3.7,6,9,wet6*.28)
  }
  g.globalCompositeOperation='source-over'
 }
 if(near(-615,751,68)){
  local(-615,751);
  for(const [w,col] of [[15,'#b3c3cf'],[12,'#414858'],[10,'#505363'],[.17,'#b7b29b']]){
   g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.ellipse(0,0,45,24,0,0,TAU);g.stroke()
  }
  g.save();g.beginPath();g.ellipse(0,0,50,29,0,0,TAU);g.ellipse(0,0,40,19,0,0,TAU);g.clip('evenodd');
  g.globalAlpha=.55;for(let i=-54;i<55;i+=18)for(let j=-31;j<31;j+=22)g.drawImage(art.road,i,j,18,22.2);
  g.restore();
  for(let i=0;i<80;i++){
   const a=i*TAU/80;disc(45*cos(a),24*sin(a),.19,'#43424a')
  }
  box(-38,-26,11,5,'#505363');line(-45,0,-57,0,11,'#505363');
  for(let i=0;i<11;i++)box(3,-29+i,.83,.5,'#b6b5b1')
 }
 if(near(-649,500,178)){
  base();g.save();g.beginPath();
  for(let s of [1,-1])for(let i=0;i<=315;i+=3){
   const y=s===1?350+i:665-i,x=-646+6*sin(y*.043);
   g.lineTo(x+s*(10.3+.38*sin(y*.78)),y)
  }
  g.closePath();g.fillStyle='#849ab6';g.fill();g.clip();g.globalAlpha=.54;
  for(let y=350;y<665;y+=36)g.drawImage(art.ice,-664,y,36,36.1);
  g.globalAlpha=.78;
  for(let i=350;i<665;i++){
   const x=-646+6*sin(i*.043);
   for(let s of [-1,1])disc(x+10*s,i,.6+.63*cos(i)**2,'#ced8e2');
   if(i%9===0)line(x-6,i,x+sin(i)*8,i+3,.094,'#bad0de')
  }g.restore()
 }
 if(garage7(pos.x,pos.y)){
  local(612,-166);box(-33,-25,66,50,['#1935534d','#60504977','#22364b66'][deck10]);
  g.font='bold 5px Arial';g.fillStyle='#ffde9799';g.fillText('P'+(deck10+1),-6,9)
 }
 if(near(490,400,55)){
  base();box(505,380,43,82,'#1b3851');g.globalAlpha=.48;g.drawImage(art.water,505,380,43,82);g.globalAlpha=1;
  for(let i=0;i<14;i++){prism(505,383+i*6,1,6,.45,'#495267','#9a9da1');flat(505,383+i*6,.48);disc(0,0,.35,'#272d36')}
  base();
  for(let i=0;i<52;i++)box(506+34*abs(sin(i*47)),380+i*1.52,6,.17,'#a8c9da52')
 }
}
function fireBody10(c){
 local(c.x,c.y,c.a);box(-1.19,-3.18,2.38,6.36,'#9a2c25');
 local(c.x,c.y,c.a,1.65);box(-1.19,-3.18,2.38,6.36,'#d33c31');
 box(-1.1,-2.83,2.2,.52,'#304658');box(-1,-1.62,2,.22,'#eff0ed');
 for(let s of [-1,1])box(s*.57,-1.19,.114,4.18,'#afc3cf');
 for(let j=0;j<12;j++)box(-.52,-1+j*.33,1.1,.089,'#cee0eb');
 if(!c.wreck)sprite(art.blue,.72*Math.sign(sin(seconds*13)),-1.97,3.9,3.9,.98)
}
function fixture10(f){
 const {x,y,type}=f,t=f.down?clamp((seconds-f.down)*3,0,1):0;
 if(t){
  local(x,y,f.a);box(-.12,-2.4*t,.24,2.4*t,'#4e5565');
  for(let i=0;i<5;i++)box(sin(i)*t*1.4,-t*i*.47,.45,.28,type===1?'#bd534e':'#625547');
  if(t===1)return
 }
 if(type===0)prism(x,y,.88,.92,.99,'#28464b','#738d85');
 if(type===1){
  strut(x,y,0,x,y,2.36,.083,'#708395');flat(x,y,2.36);disc(0,0,.49,'#b24033');disc(0,0,.38,'#ebe6dc');
  g.font='bold .42px Arial';g.fillStyle='#192837';g.textAlign='center';g.fillText('40',0,.14)
 }
 if(type===2)for(let i=0;i<7;i++)prism(x-1.25+i*.39,y,.32,.16,1.17,'#886748','#e7eff4')
}
function crane10(x,y){
 const a=seconds*.21,dx=cos(a),dy=sin(a),z=14;
 for(const d of [-.61,.61]){
  strut(x+d,y,0,x+d,y,z,.19,'#cf872c');
  strut(x-dx*5,y-dy*5,z+d,x+dx*17,y+dy*17,z+d,.17,'#e1a443')
 }
 for(let i=0;i<14;i++){
  const s=i%2?.61:-.61;
  strut(x+s,y,i,x-s,y,i+1,.116,'#e4ab58');
  strut(x+dx*i,y+dy*i,z+s,x+dx*(i+1),y+dy*(i+1),z-s,.093,'#dda85f')
 }
 prism(x,y,2,2,1.77,'#815323','#f5bd58',z-2);
 const u=x+dx*12,v=y+dy*12,h=5+3*sin(seconds*.6);
 strut(u,v,z,u,v,h,.062,'#223345');prism(u,v,3,1.7,1.25,'#934b33','#b8a886',h-1);
 flat(x,y,z+1);sprite(art.red,0,0,2,2,.7)
}
function life10(q){
 const put=(x,y,show)=>q.push({depth:x*ss+y*cs,show});
 for(const f of fixtures10)if(visible(f.x,f.y,4))put(f.x,f.y,()=>fixture10(f));
 for(const b of blocks10){
  if(!visible(b.x,b.y,24)||b.kind&&b.kind!=='panel'&&b.kind!=='hut')continue;
  const side=b.kind==='panel'?(b.x<-672?1:-1):0;
  const t=(seconds+abs(b.x+b.y))%28,u=10-abs(t-10);
  if(u<0)continue;
  const x=b.x+(side?side*(b.w/2+.6+u*.36):u*.74),y=b.y+(side?u*.86:b.d/2+.6+u*.36);
  const job=abs(round(b.y))%4;
  put(x,y,()=>{
   pedestrian(x,y,1,job%3,t<10?1:3,floor(seconds*9)%12,job);
   if(!job){
    strut(x,y,.97,x+.62,y+.39,.05,.067,'#9e7b5e');local(x+.62,y+.39,sin(seconds*6)*.6);box(-.45,0,.9,.16,'#a4552b');
    sprite(art.puff,.36,.25,1.37,.68,.42)
   }
  })
 }
 for(const o of retail83){
  if(!visible(o.x,o.y,24))continue;
  const t=(seconds+abs(o.x+o.y))%18,d=7-abs(t-7);
  if(d<0)continue;
  const [x,y]=o.pt(d*.58,o.base+.55+d*.36);
  put(x,y,()=>{
   if(o.u*cs-o.v*ss>.05&&houseOpacity(o.owner)>.72){
   const [u,v]=o.pt(0,o.base+.14);
   wall(u,v,2.47,o.u,o.v);box(-.74,0,1.48,2.47,'#382f2a');
   const gap=clamp(1-d/2,0,1);
   box(-.68,0,1.36,2.4,'#dbaf71');box(-.68,0,1.36*(1-gap),2.4,'#24364a');
   }
   pedestrian(x,y,1,1,t<7?(o.j+2)%4:o.j,floor(seconds*10)%12,t<7?1:2)
  })
 }
 if(near(-540,-606,86)){
  for(const x of [-550,-547]){
   strut(x,-567,5,x,-664,13,.072,'#313b49');
   for(let i=0;i<7;i++){
    const u=((seconds*.047+i/7)%1),t=x===-550?u:1-u,y=-567-97*t,h=5+t*8;
    put(x,y,()=>{
     strut(x,y,h,x,y,h-2,.07,'#3b495d');prism(x,y,1.74,1.47,1.49,'#a63829','#e6e9ed',h-3.36);prism(x,y,1.79,1.51,.71,'#293948','#9a4c41',h-2.95)
    })
   }
  }
  for(let i=0;i<=4;i++){
   const y=-567-24.25*i,h=5+2*i;
   strut(-548.5,y,0,-548.5,y,h,.3,'#4b596a');strut(-551,y,h,-546,y,h,.23,'#354554')
  }
  for(let i=0;i<8;i++){
   const t=(seconds*.076+i/8)%1,x=-534+5*sin(t*16+i),y=-659+t*88;
   pedestrian(x,y,1,i%3,2,2);local(x,y,.35*cos(t*16+i));
   for(const s of [-1,1])box(s*.19,-.98,.089,2.15,'#c3432a')
  }
 }
 if(near(645,314,46)){
  for(let i=0;i<4;i++)prism(643,308,15,12,.42,'#767b86','#969ba5',i*3);
  for(const x of [636,650])for(const y of [303,313])prism(x,y,.61,.61,10,'#6f7072','#b1bcc6');
  crane10(658,319)
 }
 if(near(490,400,62)){
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
   const x=461+i*8,y=392+j*3.2;
   put(x,y,()=>{
    const h=(i+j)%2?2.49:4.96;
    prism(x,y,7.1,2.8,h,['#9d4432','#254664','#446d6b'][i%3],'#b3c1cd');
    for(let n=0;n<12;n++)strut(x-3+n*.54,y+1.41,0,x-3+n*.54,y+1.41,h,.06,'#15233988')
   })
  }
  crane10(502,398);solid90(()=>sail90(525,405,true))
 }
 if(near(318,643,50)){
  for(const x of [305,309,313,317,321])prism(x,654,3.22,1.86,1.25,'#b49d68','#d9c394');
  for(let i=0;i<5;i++)pedestrian(323+i*2+sin(seconds),651,1,i%3,1,floor(seconds*7)%12,1)
 }
 if(near(-615,751,70)){
  for(let i=0;i<27;i++){
   const x=-615+36*cos(i*.23),y=751+16*sin(i*.23);
   local(x,y);disc(0,0,.75,'#1b2533');disc(0,0,.39,'#707887')
  }
  board(-610,743,'КОЛЬЦО • 1986')
 }
 if(deck10)for(const x of deck10===1?[593,624]:[604,637])prism(x,-167,1.28,1.28,3.67,deck10===1?'#9c513c':'#37689b','#b0c1d3')
}
for(let i=0;i<5;i++)for(let j=0;j<2;j++)addSolid(461+i*8,392+j*3.2,7.1,2.8);
addSolid(643,308,15,12);addSolid(658,319,1.4,1.4);addSolid(502,398,1.4,1.4);
for(let y=385;y<462;y+=7)addSolid(505,y,.6,7);
for(let x=505;x<549;x+=6){addSolid(x,380,6,.6);addSolid(x,462,6,.6)}
for(let y=380;y<463;y+=6)addSolid(548,y,.6,6);
function over10(){
 for(const [a,b] of lines10)if(visible(a.x,a.y,56)){g.save();g.globalAlpha=max(.33,min(houseOpacity(a),houseOpacity(b)));laundry10(a,b);g.restore()}
 if(quality&&air8.fog>.03)for(let i=0;i<7;i++){
  const x=view.x+sin(seconds*.047+i*71)*32,y=view.y+cos(seconds*.084+i*39)*25;
  flat(x,y,i%3*3);sprite(art.fog,0,0,36,8,.039+air8.fog*.29)
 }
 const s=searchState10;
 if(s.block){
  const {x,y,hor}=s.block;local(x,y,hor?PI/2:0);box(-3.3,-.25,6.6,.5,'#edf4ff');
  for(let i=-3;i<=3;i++)box(i,-.25,.48,.5,'#be372d');
  for(const i of [-3,3])sprite(i>0?art.red:art.blue,i,0,3.5,3.5,.7)
 }
 if(s.heli){
  const angle=seconds*.49,dx=14*cos(angle),dy=5*sin(angle);
  const x=pos.x+dx*cs+dy*ss,y=pos.y-dx*ss+dy*cs;
  local(pos.x,pos.y);sprite(art.light,0,0,12,12,.56);
  g.resetTransform();g.beginPath();g.moveTo(X(x,y,11),Y(x,y,11));
  g.lineTo(X(pos.x,pos.y)-sc*2.7,Y(pos.x,pos.y));g.lineTo(X(pos.x,pos.y)+sc*2.7,Y(pos.x,pos.y));
  g.fillStyle='#ffefb928';g.fill();
  local(x,y,-seconds*.49,11);box(-.27,0,.54,6,'#233047');box(-1,5,2,.43,'#151921');disc(0,0,1.44,'#1d2938');disc(0,-.8,.93,'#476484');
  g.rotate(seconds*18);for(let i=0;i<2;i++){g.rotate(PI/2);box(-5,-.11,10,.22,'#18212daa')}
 }
}
function soundscape10(t){
 const forest=max(abs(pos.x),abs(pos.y))>430;
 wind10.gain.setTargetAtTime(forest?.048+.079*storm:.007,t,.3);
 const step=floor(seconds*4);if(step===beat10)return;beat10=step;
 function tone(f,end,d,v,type='sine'){
  const o=audio.createOscillator(),a=audio.createGain();o.type=type;o.frequency.value=f;
  o.frequency.exponentialRampToValueAtTime(end,t+d);a.gain.value=.0001;a.gain.linearRampToValueAtTime(v,t+.024);a.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(a);a.connect(gain);o.start(t);o.stop(t+d+.03)
 }
 if(abs(pos.x-railX)<85&&abs(trainY()-pos.y)<100&&step%15===0){tone(311,300,1,.11);tone(393,381,1,.07)}
 if((abs(pos.x-126)<50||near7(505,400,60))&&step%65===0){tone(104,96,2,.14);tone(157,146,2,.075)}
 if(step%43<2&&blocks10.some(b=>hypot(b.x-pos.x,b.y-pos.y)<24)){tone(251,108,.19,.034,'triangle');tone(490,235,.16,.026)}
 let d=21;
 for(const c of cars)if(!c.hidden&&!c.wreck&&c.id%6===0&&c.v>1)d=min(d,hypot(c.x-pos.x,c.y-pos.y));
 if(d<21){const f=[73,110,87,98][floor(step/4)%4];tone(f,f*.97,.31,(21-d)*.004,'triangle');if(step%2===0)tone(96,42,.14,.08*(1-d/21))}
}
