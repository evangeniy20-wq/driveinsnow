'use strict';
// Sparse, half-metre cells. Fall distance is integrated once per physics tick,
// so a long clear spell never erases a rut as fast as a passing snow front.
const snow82={cells:new Map(),marks:[],traffic:[],chips:[],last:new Map(),clock:0,tick:0,depth:0};
function resetSnow82(){
 const a=snow82;
 a.cells.clear();a.last.clear();a.clock=a.tick=a.depth=0;
 a.marks.length=a.traffic.length=a.chips.length=0;pos.wheel82=0
}
function lane82(x,y){
 if(abs(y-751)<40&&abs(x+615)<63)return min(abs(hypot((x+615)/45,(y-751)/24)-1)*31,x<-650?abs(y-751):99);
 if(x>450&&x<505&&abs(y-404)<9)return abs(y-404);
 if(abs(x)<428&&abs(y)<428){
  const r=road(x,y);return min(r.h,r.v)
 }
 if(y<-420&&y>-620&&x>-356&&x<18)return abs(forestRoad(x,y).dist);
 if(abs(x+540)<31&&y>370&&y<553)return 0;
 if(abs(x-197)<10&&y>-672&&y<-521)return abs(x-197);
 if(abs(x+540)<10&&y>-546&&y<-334)return abs(x+540);
 if(garage7(x,y))return 0;
 return roadGap(x,y)
}
function snowCover82(x,y){
 if(garage7(x,y)||abs(x+540)<8.7&&y>376&&y<435)return 0;
 const a=air8;
 if(onLake6(x,y))return (.038+.18*a.depth)*(1-a.rain*.73);
 const edge=smooth01((lane82(x,y)-5.25)/3.2);
 const wind=.92+.08*sin(.63*x+.26*y)*cos(.44*y-.17*x);
 return clamp((.04+a.depth*.51+storm*.09+edge*(.47+.25*a.depth))*wind*(1-.79*a.rain),0,1)
}
function pressed82(x,y){
 const c=snow82.cells.get(round(x*2)*4096+round(y*2));
 return c?max(0,c.pack-(snow82.clock-c.t)):0
}
function press82(x,y,amount){
 const cells=snow82.cells,key=round(x*2)*4096+round(y*2);
 const old=pressed82(x,y);
 if(old)cells.delete(key);
 cells.set(key,{pack:min(.96,old+(1-old)*amount),t:snow82.clock});
 if(cells.size>14000)cells.delete(cells.keys().next().value)
}
function resistance82(c){
 const sa=sin(c.a),ca=cos(c.a);
 let snow=0;
 for(const side of [-.88,.88])for(const axle of [-1.4,1.4]){
  const x=c.x+ca*side+sa*axle,y=c.y+sa*side-ca*axle;
  snow+=snowCover82(x,y)*(1-.88*pressed82(x,y))
 }
 return snow*.25
}
function tyre82(c,hero){
 const a=snow82,last=a.last.get(c),sa=sin(c.a),ca=cos(c.a);
 const axle=c.bus||c.freight?2.8:1.4;
 const x=c.x-sa*axle,y=c.y+ca*axle;
 if(!last){a.last.set(c,{x,y,ca,sa,t:seconds});return}
 const dx=x-last.x,dy=y-last.y,dist=hypot(dx,dy);
 const jump=dist>5||seconds<last.t||seconds-last.t>.45;
 if(!jump&&dist<(hero?.36:.86))return;
 if(!jump){
  const speed=abs(hero?c.speed:c.v||0),slip=hero?pos.slip:c.special==='racer'?speed*.21:0;
  const skid=hero&&(braking||drift>.12||slip>2);
  const virgin=snowCover82(x,y),ice=onLake6(x,y);
  const radius=c.bus||c.freight?1.09:.88,plow=c.special==='plow'&&!c.wreck;
  let loose=0;
  const n=Math.ceil(dist/.32);
  for(const s of [-1,1]){
   const u=last.x+s*radius*last.ca,v=last.y+s*radius*last.sa;
   const ex=x+s*radius*ca,ey=y+s*radius*sa;
   loose+=virgin*(1-.84*pressed82(ex,ey))*.5;
   if(virgin>.016)for(let k=1;k<=n;k++){
    const t=k/n;
    press82(u+(ex-u)*t,v+(ey-v)*t,hero?.69:.48)
   }
  }
  if(plow)for(let k=1;k<=n;k++)for(let j=-1.75;j<=1.75;j+=.36)
   press82(last.x+dx*k/n+ca*j,last.y+dy*k/n+sa*j,1);
  const list=hero?a.marks:a.traffic;
  if(virgin>.015||skid)list.push({x,y,ca,sa,px:last.x,py:last.y,pc:last.ca,ps:last.sa,
   t:seconds,clock:a.clock,loose,ice,radius,skid,wide:clamp(slip*.025,0,.19)});
  if(list.length>(hero?880:520))list.splice(0,40);
  if(speed+slip>2&&loose>.028&&quality&&(!cpu8||hero||dist>.95)){
   const count=hero?min(7,1+floor(10*loose+slip*.26)):1;
   for(const s of [-1,1]){
    const px=x+s*ca*radius,py=y+s*sa*radius;
    const jet=min(1,(speed+.8*slip)/15)*(.43+loose);
    for(let i=0;i<count;i++){
     const out=s*rand(.52,3.8)*jet-(hero?pos.vx*ca+pos.vy*sa:0)*.32;
     const back=-Math.sign(hero?pos.speed:c.v)*rand(.43,3.65)*jet;
     a.chips.push({x:px,y:py,z:.085,vx:out*ca+back*sa+air8.wind,vy:out*sa-back*ca,
      vz:rand(.8,2.4)+jet*1.6,t:seconds,size:rand(.019,.065)*(.7+loose),mist:i===0,jet})
    }
   }
   if(a.chips.length>420)a.chips.splice(0,a.chips.length-400)
  }
 }
 Object.assign(last,{x,y,ca,sa,t:seconds})
}
function snowStep82(dt){
 const a=snow82;
 a.clock+=dt*(.0075+.058*storm*storm+.13*air8.rain);
 pos.wheel82=((pos.wheel82||0)+dt*pos.speed/.373)%TAU;
 tyre82(pos,true);
 if((a.tick-=dt)<=0){
  a.tick=.096;
  for(const arr of [cars,service])for(const c of arr){
   if(c.hidden||c.active===false||abs(c.x-pos.x)>36||abs(c.y-pos.y)>36||!(abs(c.v)>1))continue;
   tyre82(c,false)
  }
  while(a.chips.length&&seconds-a.chips[0].t>1.3)a.chips.shift()
 }
}
// A fresh layer covers old asphalt gradually. The river stays open except
// on the bridges. The parking garage, tunnel and lake have their own surface.
function freshSnow82(){
 const density=smooth01((air8.depth-.08)/.88)*(1-.9*air8.rain);
 if(density<.019||garage7(pos.x,pos.y)||inTunnel6())return;
 g.save();base();
 g.beginPath();g.rect(view.x-R-1,view.y-R-1,2*R+2,2*R+2);
 if(abs(view.x-126)<R+32){
  let y=-900;
  for(const k of bridges){
   g.rect(96,y,60,k*block-8-y);y=k*block+8
  }
  g.rect(96,y,60,900-y)
 }
 g.rect(578,-192,68,52);g.rect(-548.7,376,17.4,59);
 g.moveTo(-138,545);g.ellipse(-231,545,93,77,0,0,TAU);
 g.clip('evenodd');
 g.globalAlpha=.52*density;
 for(let i=floor((view.x-R)/24);i<=(view.x+R)/24;i++)for(let j=floor((view.y-R)/24);j<=(view.y+R)/24;j++){
  if(visible(i*24+12,j*24+12,21))g.drawImage(art.field,i*24,j*24,24.03,24.03)
 }
 g.restore()
}
// Quantize the strength of the stroke instead of submitting several draws
// for every pair of wheels. Batches retain direction changes during a drift.
const grooves82=new Map();
function ruts82(){
 const a=snow82;
 g.save();base();g.lineCap='round';
 for(const list of [a.traffic,a.marks]){
  const hero=list===a.marks;
  for(const m of list){
   if(m.t>seconds||!visible(m.x,m.y,3))continue;
   const fade=clamp(1-(a.clock-m.clock)*(hero?1:2.1),0,1);
   if(!fade)continue;
   const deep=min(1,m.loose*2.35);
   const op=(hero?.93:.54)*fade;
   const tone=m.ice?1:m.skid?2:0,w=round(m.wide*15);
   const amount=round(op*(m.skid?.8:.26+.4*deep)*10),ridge=round(deep*op*6);
   if(!amount)continue;
   const key=(((tone*4+w)*12+amount)*7+ridge)*2+Number(hero);
   let batch=grooves82.get(key);
   if(!batch){batch={tone,wide:w/15,amount,ridge,hero,items:[]};grooves82.set(key,batch)}
   batch.items.push(m)
  }
 }
 for(const {items,tone,wide,amount,ridge,hero} of grooves82.values()){
  if(!items.length)continue;
  const stroke=(offset,width,col,alpha)=>{
   g.globalAlpha=alpha;g.lineWidth=width;g.strokeStyle=col;g.beginPath();
   for(const m of items){
    const r=m.radius+offset;
    g.moveTo(m.px+r*m.pc,m.py+r*m.ps);g.lineTo(m.x+r*m.ca,m.y+r*m.sa);
    g.moveTo(m.px-r*m.pc,m.py-r*m.ps);g.lineTo(m.x-r*m.ca,m.y-r*m.sa)
   }
   g.stroke()
  };
  if(quality&&ridge){
   const shade=.52+.48*sky.sun;
   stroke(.165+wide*.5,.118,'#acbfd2',ridge*.116*shade);
   stroke(-.16-wide*.5,.07,'#c7dce9',ridge*.057*shade)
  }
  stroke(0,.224+wide,tone===1?'#6d91a9':tone===2?'#0c111d':'#1f2e43',amount*.1);
  if(quality&&hero){
   stroke(.07,.058,'#0e1828',amount*.061);stroke(-.076,.05,'#0e1828',amount*.061)
  }
  items.length=0
 }
 g.restore()
}
function powder82(){
 if(!quality)return;
 g.save();g.resetTransform();g.globalCompositeOperation='source-over';
 const light=sky.sun;
 for(const q of snow82.chips){
  const t=seconds-q.t;
  if(t<0||t>1.12)continue;
  const x=q.x+q.vx*t,y=q.y+q.vy*t;
  if(!visible(x,y,1.7))continue;
  const z=q.mist?.12+t*(.4+q.jet*.47):q.z+q.vz*t-4.905*t*t;
  if(z<0)continue;
  const size=project8?scale8(x,y,z):sc,u=X(x,y,z),v=Y(x,y,z);
  if(q.mist){
   const w=size*(.35+2.32*t)*(.54+q.jet);
   sprite(art.puff,u,v,w,w*.69,(1-t/1.12)*(.13+.22*q.jet))
  }else{
   const r=clamp(size*q.size,.62,3.8);
   g.globalAlpha=min(1,z*6)*(.54+.24*light);
   line(u,v,u+size*.013*(q.vx*cs-q.vy*ss),v-size*.013*(q.vz-9.81*t),r,'#e1f1ff')
  }
 }
 g.restore()
}
function mirrors82(){
 return quality>0&&(wet6>.086||abs(pos.x+231)<145&&abs(pos.y-545)<129)&&!garage7(pos.x,pos.y)
}
// Software renderer. Use the same meshes below the ground plane. Work in
// short spans to share the world coordinates and roughness calculation.
function blendWet82(dst,W,H,src,mw,mh,S,cx,cy,p,l,d){
 const wet=smooth01((wet6-.04)/.73)*(1-.49*air8.depth);
 const xs=mw/W,ys=mh/H;
 const step=cpu8&&quality===1?6:4;
 for(let y=0;y<H;y++){
  const t=(y+.5-cy)/(S*p),inv=1+t*l/d;
  if(inv<.21)continue;
  const along=t/inv,u=1/(S*inv);
  const rx=view.x+along*ss,ry=view.y+along*cs;
  const row=clamp(floor(y*ys),1,mh-2),offset=y*W;
  for(let x=0;x<W;x+=step){
   const lateral=(x+.5*step-cx)*u;
   const wx=rx+cs*lateral,wy=ry-ss*lateral;
   const ice=((wx+231)/93)**2+((wy-545)/77)**2;
   let amount;
   if(ice<1)amount=.47*smooth01((1-ice)*9);
   else{
    if(!wet)continue;
    const lane=lane82(wx,wy);
    if(lane>7.38)continue;
    const pool=.56+.24*sin(wx*1.6+sin(wy*.78))+.19*sin(wy*1.15+sin(wx*2.7));
    amount=wet*smooth01((7.38-lane)/2.3)*(.16+.44*smooth01((pool-.18)/.61))
   }
   const end=min(x+step,W);
   for(let j=x;j<end;j++){
    const ripple=(((j*173+y*317)^(y*43+j*7))&127);
    const v=row+(ripple<20?-1:ripple>106?1:0);
    const k=(v*mw+min(mw-1,floor(j*xs)))*4;
    if(!src[k+3])continue;
    const m=(offset+j)*4;
    const f=amount*(.84+.0021*ripple),q=(clamp(v+(ripple<63?-1:1),0,mh-1)-v)*mw*4;
    const b=src[k+q+3]?.26:0;
    for(let n=0;n<3;n++){
     const c=src[k+n]*(1-b)+src[k+q+n]*b;
     dst[m+n]=dst[m+n]*(1-f)+f*(c*(.87+.065*n)+max(0,c-135)*.35)
    }
   }
  }
 }
}
