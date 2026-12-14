'use strict';
const stalls7=[],pillars7=[],signs7=['КОФЕ 24','КИНО','ПЕКАРНЯ','ЦВЕТЫ','ОТЕЛЬ'];
for(const s of [-1,1]){
 for(let i=0;i<4;i++){
  const x=197+s*13,y=-534+i*9;
  stalls7.push([x,y]);addSolid(x,y,4.4,4);
  const u=588+i*16,v=-166+s*9;
  pillars7.push([u,v]);addSolid(u,v,1.15,1.15)
 }
 for(let i=0;i<6;i++)Object.assign(unit6('meet'),{x:591+7*i,y:-166+s*19,a:s>0?0:PI,color:(i+2)%5,active:true,show7:i%3===0});
 for(let i=0;i<3;i++)Object.assign(unit6('meet'),{x:-739+8*i,y:-500+s*10,a:s>0?0:PI,color:i+1,active:true});
 for(const y of [-192,-140])addSolid(612+s*16,y,32,1);
 addSolid(646,-166+s*16,1,20)
}
addSolid(578,-166,1,52);addSolid(197,-520,4,4);
shoreCars.forEach((c,i)=>c.show7=i%3===0);
function ground7(){
 base();
 if(near(197,-567,122)){
  for(let i=0;i<6;i++)g.drawImage(art.road,188,-670+i*23,18,23.1);
  disc(197,-520,28,'#96abc5');disc(197,-520,23,'#738eae');disc(197,-520,20,'#a5bacf');
  g.save();g.beginPath();g.arc(197,-520,27.96,0,TAU);g.clip();g.globalAlpha=.44;
  for(let i=-2;i<2;i++)for(let j=-2;j<2;j++)g.drawImage(art.field,197+i*16,-520+j*16,16,16);
  g.restore();
  for(let i=0;i<80;i++)disc(197+20*cos(i*TAU/80),-520+20*sin(i*TAU/80),.27,'#dde7eb')
 }
 if(near(-540,-440,140))for(let i=0;i<10;i++)g.drawImage(art.road,-549,-546+i*21,18,21.1);
 if(near(-740,-500,63)){
  local(-730,-500,PI/2);for(let i=0;i<2;i++)g.drawImage(art.road,-9,i*21,18,21.1);
  base();box(-748,-515,36,30,'#849bb1');for(let x=-746;x<-713;x+=4)for(let y of [-514,-492])box(x,y,.08,6,'#ebdcbd')
 }
 if(near(612,-166,78)){
  base();box(642,-172,26,12,'#58697e');for(let i=0;i<17;i++)box(647+i,-172,.35,12,'#34445c');
  box(577,-193,70,54,'#192639');
  for(let i=0;i<14;i++)for(let j=0;j<11;j++)box(578+i*4.86,-192+j*4.73,4.82,4.69,(i+j)%3?'#29354a':'#2b384f');
  for(const s of [-1,1]){
   for(let x=581;x<644;x+=3.5)box(x,s>0?-150:-188,.09,6,'#a5b5c6');
   box(579,-166+s*6,65,.14,'#dcac5c')
  }
  for(let x=581;x<644;x+=6)box(x,-166,3,.12,'#bbccdc');
  g.textAlign='center';g.fillStyle='#be9663';g.font='bold 3px Arial';g.fillText('P  −1',633,-169)
 }
 if(near(-380,-840,235))for(const x of [-580,-180]){
  base();for(let i=0;i<2;i++)for(let j=0;j<16;j++)box(x+i*.65,-845.2+j*.65,.65,.65,(i+j)%2?'#172436':'#e0ebf0')
 }
}
function weather7(active){
 base();
 for(const p of plowed7)if(visible(p.x,p.y,5)){
  local(p.x,p.y,p.a);g.globalAlpha=.72*(1-(seconds-p.t)/25);box(-1.85,-1.7,3.7,3.4,'#1d293b');sprite(art.ridge,2.1,0,.7,3);g.globalAlpha=1
 }
 for(const p of snow7){
  const t=seconds-p.t;if(t<0)continue;
  flat(p.x-t,p.y,max(0,p.h-5*t*t));sprite(art.puff,0,0,1.1+t,1.4+t,.6*(1-t/1.5))
 }
 if(near(612,-166,46)){
  base();g.globalCompositeOperation='lighter';
  for(const [x,y] of pillars7)sprite(art.blue,x,y,23,17,.24);
  g.globalCompositeOperation='source-over'
 }
 const f=fleet[model];
 if(f.neon){local(pos.x,pos.y,pos.a);g.globalCompositeOperation='lighter';sprite(neon7(f),0,0,5.9,9,.78);g.globalCompositeOperation='source-over'}
 if(quality&&wet6>.06){
  g.globalCompositeOperation='lighter';
  for(const c of [pos,...active]){
   if(!visible(c.x,c.y,13))continue;
   local(c.x,c.y,c.a);
   for(const s of [-1,1]){sprite(art.spec,s*.81,-6,1.8,11,wet6*.27);sprite(art.red,s*.73,4,.65,6,wet6*.35)}
  }
  g.globalCompositeOperation='source-over'
 }
}
function custom7(c,main){
 const {x,y,a}=c;
 if(main){
  if(dirt7>.04){
   local(x,y,a,.79);
   for(let i=0;i<36;i++)disc((i%2?1:-1)*(.87+.09*sin(i*5)),2.22*cos(i*3.79),.05+.042*sin(i*1.6),'rgba(112,91,74,'+dirt7*.75+')')
  }
  if(shiftDip>.38&&engine&&abs(pos.speed)>8){
   local(x,y,a,.36);g.globalCompositeOperation='lighter';
   for(const d of [-1,1]){sprite(art.glow,d*.64,2.81,1.22,2.56*shiftDip,.95);sprite(art.blue,d*.64,2.55,.47,.94,.9)}
   g.globalCompositeOperation='source-over'
  }
  if(task7)for(let i=0;i<22;i++){
   const k=seconds*3+i;flat(x+sin(i*32)*1.6,y+cos(k)*2,1.3+sin(k));sprite(art.puff,0,0,1.8,1.8,.42)
  }
 }
 if(c===tow7){
  local(x,y,a,1.55);box(-.74,-.41,1.48,.24,'#ed8729');sprite(art.glow,.5*sin(seconds*11),-.33,4,4,.85);
  if(rescue7?.t)strut(x,y,1,rescue7.c.x,rescue7.c.y,.4,.06,'#d7c097')
 }
 if(c.show7&&!c.wreck){
  const d=c.color%2?-1:1;
  local(x,y,a,.99);box(-.83,d*1.64-.42,1.66,.84,'#101623');
  for(let j=0;j<9;j++){local(x,y,a,1+j*.104);box(-.92,d*(1.15+j*.061),1.84,.13,j===8?'#d7e3ef':'#3e4f69')}
  if(d>0){local(x,y,a,1.19);for(let s of [-1,1]){disc(s*.42,2,.31,'#151921');disc(s*.42,2,.21,'#57617b')}}
 }
}
function truck7(c){
 const {x,y,a}=c;local(x,y,a);sprite(art.shade,0,0,4.3,12,.87);
 const d=Math.sign(a);
 prism(x-d*.98,y,6.1,2.45,2.84,'#4e637d','#95a7b9');
 for(let i=0;i<14;i++)strut(x+d*(1.9-i*.43),y+Math.sign(cs)*1.23,.54,x+d*(1.9-i*.43),y+Math.sign(cs)*1.23,2.7,.06,'#33455d');
 prism(x+d*3.1,y,2,2.42,2.32,'#914532','#cd7356');local(x,y,a,2.33);box(-1,-4.08,2,.62,'#14283c');
 for(const s of [-1,1]){local(x,y,a,.78);disc(s*.89,-4.16,.144,'#ffecb6');disc(s*.89,4.11,.12,'#ff3e32')}
}
function fir7(){
 const x=197,y=-520;
 local(x,y);sprite(art.shadow,0,0,16,12,.8);
 flat(x,y);pineLight(0,10.6);
 for(let i=0;i<8;i++){
  const r=1.04+.48*i,n=7+i*2;
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,u=(2*t-1)*r,v=-11.17+1.36*i+.71*sin(PI*t)+.21*cos(10*t+i);
   const red=(j+i)%4===0;
   disc(u,v,.1,red?'#f75c44':'#ffe6a3');
   g.globalCompositeOperation='lighter';
   sprite(red?art.red:art.warm,u,v,1.65,1.65,.62+.24*sin(seconds*2+i+j));
   g.globalCompositeOperation='source-over'
  }
 }
 g.globalCompositeOperation='lighter';sprite(art.warm,0,-12.1,6,6,.86);g.globalCompositeOperation='source-over';
 g.beginPath();for(let i=0;i<10;i++){
  const r=i%2?.32:.84;g.lineTo(r*sin(i*PI/5),-12.1-r*cos(i*PI/5))
 }
 g.fillStyle='#ffdc87';g.fill()
}
function kiosk7(x,y,i){
 prism(x,y,4.4,4,2.5,'#693e36','#9caec8');wall(x,y+Math.sign(cs)*2.02,2.14,1,0);
 for(let j=0;j<10;j++)box(-2.2,-.33+j*.24,4.4,.03,'#29162288');
 box(-1.93,-.09,3.86,1.28,'#422a25');box(-1.8,0,3.6,1.07,'#e49c59');
 for(let j=0;j<14;j++)box(-1.72+j*.25,.82,.16,.24,j%3?'#652e28':'#f3d09e');
 box(-2,1.04,4,.09,'#f3efe0');box(-.07,0,.14,1.1,'#482b21');
 for(let j=0;j<10;j++)box(j*.47-2.35,-.65,.47,.59,j%2?'#ae3935':'#e2dac7');
 flat(x,y,3);box(-1.96,-.41,3.92,.8,'#392330');g.font='bold .44px Arial';g.textAlign='center';g.fillStyle='#ffe0a2';g.fillText(['КАКАО','ПРЯНИКИ','ЧАЙ','ВАФЛИ'][i%4],0,.15);
 local(x,y);g.globalCompositeOperation='lighter';sprite(art.warm,0,0,12,11,.48);g.globalCompositeOperation='source-over'
}
function props7(q){
 const put=(x,y,show)=>{if(visible(x,y,12))q.push({depth:x*ss+y*cs,show})};
 if(view.x< -650)deer7(put);
 if(near(197,-520,44)){
  put(197,-520,fir7);
  stalls7.forEach(([x,y],i)=>put(x,y,()=>kiosk7(x,y,i)));
  for(let i=0;i<32;i++){
   const a=i*2.39+seconds*(i%2?.13:-.09),x=197+(6+i%5)*cos(a),y=-520+12*sin(a);
   put(x,y,()=>pedestrian(x,y,1,i%5,i%4,floor(seconds*8+i)%12))
  }
 }
 if(near(612,-166,52)){
  for(const [x,y] of pillars7)put(x,y,()=>{
   prism(x,y,1.15,1.15,3.66,'#626e82','#97a4b9');
   for(let i=0;i<3;i++)prism(x,y,1.18,1.18,.32,i%2?'#121b27':'#e1ac50','#263044',.6+i*.32);
   local(x,y,0,3.7);box(-2.44,-.11,4.88,.22,'#c7eaff')
  });
  for(const y of [-192,-140])for(let x=582;x<=642;x+=10)put(x,y,()=>prism(x,y,10,.84,3.9,'#354362','#7b8fa3'));
  for(let i=0;i<11;i++){const x=598+i*2.4,y=-180+sin(i)*1.4;put(x,y,()=>pedestrian(x,y,1,i%5,i%4,0))}
  put(647,-166,()=>board(647,-166,'P   −1'))
 }
 if(near(-540,-546,51)){
  put(-548,-547,()=>firePit(-548,-547));
  for(let i=0;i<9;i++){
   const x=-548+2.35*cos(i*2.4),y=-547+2.35*sin(i*2.4);put(x,y,()=>pedestrian(x,y,1,i%5,i%4,0))
  }
  for(let i=0;i<2;i++){
   const a=seconds*.5+i*PI,x=-540+29*cos(a),y=-543+9*sin(a);
   put(x,y,()=>{
    local(x,y,atan2(-29*sin(a),-9*cos(a)));box(-.51,-1,1.02,2,'#182431');box(-.4,-1.03,.8,.99,'#df5f30');
    for(let d of [-1,1])box(d*.58,-1.58,.11,1.49,'#202632');
    pedestrian(x,y,.89,2+i,1,0);flat(x,y,.42);sprite(art.puff,1,0,2,1,.48)
   })
  }
 }
 if(near(-730,-500,29))for(let i=0;i<9;i++){
  const x=-740+i*3,y=-494+sin(i);put(x,y,()=>pedestrian(x,y,1,i%5,0,0))
 }
 if(near(-380,-840,228))for(const x of [-580,-180])put(x,-846,()=>board(x,-846,x===-580?'СТАРТ':'ФИНИШ'));
 if(near7(-231,586,32)||garage7(pos.x,pos.y)){
  for(let i=0;i<2;i++){
   const x=garage7(pos.x,pos.y)?609+i*7:-236+10*i,y=garage7(pos.x,pos.y)?-161:587;
   put(x,y,()=>{
    pedestrian(x,y,1,i+1,i?3:1,0);
    const dx=pos.x-x,dy=pos.y-y,d=max(1,hypot(dx,dy));
    strut(x,y,1.22,x+.49*dx/d,y+.49*dy/d,1.56,.14,'#45526c');
    flat(x+.49*dx/d,y+.49*dy/d,1.56);box(-.16,-.1,.32,.2,'#d4f1ff');
    if(d<15&&(seconds+i*3)%6<.14)sprite(art.light,0,0,2,2,.84)
   })
  }
 }
 if(near(-231,580,59))for(let i=0;i<2;i++){
  const x=-250+i*38,y=582;
  put(x,y,()=>{pedestrian(x,y,1,i,0,0);if(cheer7>seconds)for(const d of [-1,1])strut(x,y,1.27,x+d*.52,y,1.92+.19*sin(seconds*14),.15,i?'#bd8e29':'#b52522')})
 }
}
function neonShop7(o){
 if(o.t!==2||o.x===-20.8||sky.night<.13||abs(o.x-pos.x)>50||abs(o.y-pos.y)>50)return;
 const i=abs(round(o.x+o.y))%13;if(i>=5)return;
 const x=o.x,y=o.y+Math.sign(cs)*(o.d*.5+.05);
 wall(x,y,3.8,cs>0?1:-1,0);box(-3.9,0,7.8,1.13,'#0c182b');g.font='bold .8px Arial';g.textAlign='center';g.fillStyle=i%2?'#ff9086':'#8ee7ff';g.fillText(signs7[i],0,.83);
 flat(x,y,3.16);g.globalCompositeOperation='lighter';sprite(i%2?art.red:art.blue,0,0,11,3,.28);g.globalCompositeOperation='source-over'
}
let skyline7,skyKey7;
function vista7(){
 if(!panorama)return;
 const key=[sw,sh,round(sky.sun*10)].join(':');
 if(key!==skyKey7){
  skyKey7=key;
  skyline7=surface(sw,sh,(c,w,h)=>{
   const day=sky.sun,rand7=i=>abs(sin(i*47.727)*754.31)%1;
   let bg=c.createLinearGradient(0,0,0,h*.67);bg.addColorStop(0,day>.6?'#547aa4':'#061126');bg.addColorStop(.7,day>.6?'#e1eaf2':'#54466a');bg.addColorStop(1,'#eaaa85');
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   for(let i=0;i<230;i++){c.fillStyle='rgba(236,245,255,'+(.6*(1-day)*rand7(i))+')';c.fillRect(w*rand7(i+411),h*.4*rand7(i+600),1.4,1.4)}
   c.fillStyle='#ffefcf';c.beginPath();c.arc(w*.76,h*.23,h*.046,0,TAU);c.fill();
   for(let j=0;j<4;j++){
    c.fillStyle=['#625775','#434869','#283750','#16243a'][j];
    for(let i=0;i<w;i+=2){const y=h*(.41+.043*j+.041*sin(i*.011+j*2)+.012*sin(i*.026+j*3)+.008*rand7(i));c.fillRect(i,y,2,h-y)}
   }
   for(let k=0;k<4;k++)for(let i=0;i<85-k*12;i++){
    const u=(i+rand7(i+k)) / (85-k*12),x=w*u,b=h*(.59+.084*k+.03*rand7(i+3)),d=(.028+.17*rand7(i*4+k+1)**3+.16*exp(-((u-.39)**2)*519))*h;
    const a=w*(.008+.017*rand7(38+i));
    c.fillStyle=['#404361','#2b3652','#1b2b45','#101d31'][k];c.fillRect(x,b-d,a,d);
    for(let r=1;r<d/5;r++)for(let j=1;j<a/4;j++){
     if(rand7(i*17+j*64+r*5)<.51)continue;
     c.fillStyle=(j+r)%3?'#ffc989':'#8cb8e4';c.globalAlpha=.72-.5*day;c.fillRect(x+j*4,b-r*5,1.8,2.1)
    }c.globalAlpha=1
   }
   c.fillStyle='#17253a';c.fillRect(0,h*.825,w,h*.175);
   for(let i=0;i<840;i++){c.fillStyle=i%2?'#ffcd8d66':'#799fcb55';c.fillRect(w*rand7(300+i),h*(.83+.14*rand7(i)),1+rand7(4+i)*7,1)}
   for(let i=0;i<26;i++){const x=w*i/25;c.fillStyle='#0a1525';c.fillRect(x,h*.85,4,h*.15)}
   c.fillRect(0,h*.85,w,6);c.fillStyle='#adbfd5';c.fillRect(0,h*.85,w,2)
  })
 }
 g.save();g.resetTransform();g.drawImage(skyline7,0,0);
 for(let i=0;i<75;i++)sprite(art.snowdot,(sw*2+i*31+seconds*12)%sw,(i*631+seconds*(16+i%20))%sh,4,4,.65);
 g.restore()
}
// A small herd crosses the road at different points on the pass.
function deer7(put){
 for(let j=0;j<14;j++){
  const y=-614+j*91;
  if(abs(view.y-y)>R+6)continue;
  const u=(seconds+9*j+2)%36;
  if(u>9)continue;
  for(let n=0;n<3;n++){
   const k=u-n*.7;if(k<0||k>7)continue;
   const x=westPass(y)+(k-3.5)*5.6,v=y+n*1.67;
   put(x,v,()=>{
    const h=.98+.11*sin(k*13);
    local(x,v);sprite(art.shadow,0,0,2.4,1.52,.62);
    for(const d of [-1,1])for(const f of [-1,1])strut(x+d*.45,v+f*.14,h,x+d*.45+f*.27*sin(k*13+d),v+f*.14,.06,.085,'#443933');
    strut(x-.57,v,h,x+.52,v,h,.45,'#9b7955');strut(x+.43,v,h,x+.68,v,h+.54,.23,'#ad895f');
    strut(x+.61,v,h+.53,x+1,v,h+.48,.19,'#785642');
    for(let d of [-1,1])strut(x+.64,v,h+.58,x+.47,v+d*.17,h+.83,.086,'#745739')
   })
  }
 }
}
function extra7(){
 if(near(612,-166,48)){
  const inside=garage7(pos.x,pos.y);
  for(let i=0;i<4;i++)prism(578,-185+i*12.7,.74,12.7,3.8,'#465369','#778599');
  if(!inside){
   g.save();g.globalAlpha=clamp((abs(pos.x-612)-34)/13,0,.94);
   if(abs(pos.y+166)>26)g.globalAlpha=.88;
   prism(612,-166,68,52,.57,'#667281','#9aaec3',4.2);g.restore()
  }
  for(const s of [-1,1])for(let i=0;i<6;i++)prism(647+i*3,-166+s*6,.83,.62,3.71-i*.53,'#34425a','#9bb6cb')
 }
 if(near(-540,-562,42))for(let x of [-560,-540,-520]){
  wall(x,-556.9,2.4,1,0);box(-.94,0,1.88,1.94,'#412721');box(-.72,.38,1.44,1.38,'#1b1924');
  for(let j=0;j<6;j++)box(-.63+.21*j,1.36-.34*sin(seconds*11+j),.19,.56+.34*sin(seconds*11+j),j%2?'#ff8b38':'#ffce61');
  flat(x,-556.9,1.15);g.globalCompositeOperation='lighter';sprite(art.warm,0,0,8,7,.6);g.globalCompositeOperation='source-over'
 }
 if(near(197,-520,40)){
  for(const x of [187,207]){
   for(let j=0;j<4;j++)strut(x,-534+j*9,0,x,-534+j*9,4,.09,'#263141');
   const h=i=>4-.73*abs(sin(i*PI/12));
   for(let i=1;i<=36;i++){
    const y=-534+.75*i;
    strut(x,y-.75,h(i-1),x,y,h(i),.036,'#283444');
    flat(x,y,h(i));disc(0,0,.084,'#ffe294');
    g.globalCompositeOperation='lighter';sprite(art.warm,0,0,1.52,1.52,.55);g.globalCompositeOperation='source-over'
   }
  }
 }
 if(quality&&storm>.37&&!garage7(pos.x,pos.y)){
  g.save();g.resetTransform();g.globalCompositeOperation='screen';
  for(let j=0;j<4;j++){
   const a=seconds*.16+j*1.49;
   sprite(art.fog,sw*(1.45-(a%2)),sh*(.58+.22*sin(j*12.2)),sw*1.23,sh*.34,storm**2*.14)
  }
  g.restore()
 }
}
