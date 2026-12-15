'use strict';
// The same wind field drives the cloud deck, its shadow and scattered sunlight.
// All angles use game coordinates (+Y south), with east on the right at dawn.
const sun81={hour:0,elevation:0,bearing:0,x:0,y:0,beam:0,cover:0,west:0,glow:0,occlusion:1};
let cloud81=null,ray81=null,rayPower81=.68,demo81=false;
function horizon81(){return lens===6&&!!gpu8&&enabled8}
function updateSun81(h){
 const v=sun81,span=clamp((h-6.15)/12.6,0,1);
 v.hour=h;v.elevation=Math.sin(span*PI);v.bearing=PI*(1+.47*cos(PI*span));
 v.west=smooth01((h-12)/3);
 v.glow=max(0,min(1,sky.twilight));
 v.cover=clamp(.05+storm*.69+air8.rain*.43+air8.fog*.39,0,1);
 v.x=air8.travel??0;v.y=v.x*.36+sin(seconds*.047)*2.1;
 const direct=smooth01((h-5.98)/.55)*smooth01((18.94-h)/.56);
 v.beam=direct*(1-smooth01((v.cover-.12)/.77))*(1-air8.fog*.62);
 const slope=1.96-1.23*v.elevation;
 sky.dx=sin(v.bearing)*slope;sky.dy=cos(v.bearing)*slope;
 sky.cast=(.055+.246*v.beam)*direct;
}
function solarPower81(){
 return sun81.beam*(.118+.282*sky.sun+.042*sun81.glow)
}
function makeCloud81(){
 if(cloud81)return cloud81;
 const w=512,h=256,a=new Float32Array(w*h),random=new Float32Array(65536);
 let seed=812743;
 for(let i=0;i<random.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;random[i]=seed/4294967296
 }
 // Periodic interpolated value noise. No per-frame random shimmer at the seams.
 for(let octave=0;octave<7;octave++){
  const n=4<<octave,m=n*.5,amplitude=.38*.64**octave;
  for(let y=0;y<h;y++){
   const sy=y*m/h,j=sy|0,j2=(j+1)%m;
   let v=sy-j;v=v*v*(3-2*v);
   for(let x=0;x<w;x++){
    const sx=x*n/w,i=sx|0,i2=(i+1)%n;
    let u=sx-i;u=u*u*(3-2*u);
    const r=octave*1543;
    a[y*w+x]+=amplitude*((random[(r+j*n+i)&65535]*(1-u)+random[(r+j*n+i2)&65535]*u)*(1-v)
             +(random[(r+j2*n+i)&65535]*(1-u)+random[(r+j2*n+i2)&65535]*u)*v)
   }
  }
 }
 const paint=(kind)=>surface(w,h,c=>{
  const im=c.createImageData(w,h),p=im.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,k=i*4,t=a[i];
   const edge=clamp((t-a[((y+5)%h)*w+(x+3)%w])*5+.45,0,1);
   const softness=smooth01((t-.358)*4.1);
   if(kind===0){
    p[k]=84;p[k+1]=111;p[k+2]=148;p[k+3]=softness*255
   }else{
    const b=clamp(.4+.56*edge-.25*softness+.16*(1-y/h),0,1);
    const dark=kind===1?[66,90,128]:kind===2?[52,53,88]:[12,20,36];
    const rim=kind===1?[238,243,247]:kind===2?[255,176,125]:[67,88,121];
    for(let n=0;n<3;n++)p[k+n]=dark[n]+(rim[n]-dark[n])*b;
    p[k+3]=255*smooth01((t-.377)*4.35)*smooth01(y/18)*smooth01((h-y)/18)
   }
  }
  c.putImageData(im,0,0)
 });
 return cloud81={a,mask:paint(0),day:paint(1),gold:paint(2),night:paint(3)}
}
function cloudShade81(){
 const s=sun81;
 if(s.beam<.025||inTunnel6()||garage7(pos.x,pos.y))return;
 const tex=makeCloud81().mask,W=165,H=97;
 const u=s.x+sky.dx*17,v=s.y+sky.dy*17;
 g.save();base();g.globalCompositeOperation='multiply';
 g.globalAlpha=s.beam*(.185+.19*s.cover);
 for(let x=u+floor((view.x-u-R)/W)*W;x<view.x+R;x+=W)
  for(let y=v+floor((view.y-v-R)/H)*H;y<view.y+R;y+=H)g.drawImage(tex,x,y,W+.024,H+.024);
 g.restore()
}
function solarColor81(night,day,gold){
 return rgb(channels(channels(night,day,sky.sun),gold,sun81.glow))
}
function lightSpot81(x,y,r,center,middle){
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,center);grad.addColorStop(.31,middle);grad.addColorStop(1,'#ffb07000');
 box(x-r,y-r,2*r,2*r,grad)
}
function celestial81(vista){
 const s=sun81;
 const angle=yaw-s.bearing,delta=atan2(sin(angle),cos(angle));
 const horizon=vista?.43:eye8.cy/sh-eye8.p*eye8.d*sc/(eye8.l*sh);
 const x=vista?sw*(.23+s.west*.51):sw*.5+sh*1.32*Math.tan(clamp(delta,-1.3,1.3));
 return {x,y:sh*(horizon-.072-s.elevation*(vista?.27:.181)),horizon,visible:vista||abs(delta)<1.29}
}
function paintSky81(vista=false){
 const v=sun81,tex=makeCloud81(),p=celestial81(vista),h=sh*p.horizon,w=sw;
 const top=solarColor81([4,9,24],[56,113,169],[63,76,125]);
 const middle=solarColor81([14,27,51],[119,171,210],[210,124,111]);
 const low=solarColor81([53,66,95],[206,221,233],[253,184,122]);
 g.save();g.resetTransform();g.globalCompositeOperation='source-over';g.globalAlpha=1;
 let grad=g.createLinearGradient(0,0,0,h*1.36);
 grad.addColorStop(0,top);grad.addColorStop(.48,middle);grad.addColorStop(.76,low);
 grad.addColorStop(1,solarColor81([24,37,56],[139,167,196],[130,119,145]));
 box(0,0,sw,sh,grad);
 const night=sky.night*(1-v.glow)*(1-v.cover);
 if(night>.08){
  for(let i=0;i<175;i++){
   const x=((i*.618034+1+(vista?0:yaw/TAU))%1+1)%1;
   g.globalAlpha=night*(.44+.32*sin(seconds*.86+13*i));disc(x*w,h*(.05+.68*(.5+.5*cos(i*543))),max(.5,sh/1120)*(1+i%3*.26),'#cdddf6')
  }
  const x=vista?w*.72:w*.5+Math.sin(yaw-.72)*sh*.63;
  g.globalAlpha=night;lightSpot81(x,h*.43,sh*.16,'#c7e6ff85','#a4ccff21');disc(x,h*.43,sh*.026,'#e1e9fa')
 }
 if(p.visible&&v.beam>.005){
  g.globalAlpha=Math.sqrt(v.beam);
  lightSpot81(p.x,p.y,sh*.61,'#ffe7bece','#ffbd7349');
  lightSpot81(p.x,p.y,sh*.165,'#fff5cdcc','#ffc4755b');
  disc(p.x,p.y,sh*(.025+v.glow*.01),v.glow>.31?'#ffe9b9':'#fff7e2')
 }
 function layer(image,alpha,W,H,top,shift){
  if(alpha<.005)return;
  g.globalAlpha=min(1,alpha);
  for(let x=(shift%W+W)%W-W;x<w;x+=W)g.drawImage(image,x,top,W+.42,H)
 }
 v.occlusion=1;
 for(let i=0;i<2;i++){
  const W=sh*(i?1.83:2.86),H=h*(i?.84:1.6);
  const x=W*((vista?0:yaw*(i?5:3)/TAU)+v.x*(i?.0017:.0031)+.26*i);
  const top=h*(i?.29:-.58)+sh*.026*sin(v.y*.06+2*i);
  const alpha=(i?.63:.94)*(.61+v.cover*.55);
  // Sample the opacity at the projected disc, in the same UVs as the clouds.
  const row=(p.y-top)/H*256;
  if(row>0&&row<256){
   const col=(p.x-x)/W*512;
   const field=tex.a[(floor(row)<<9)+(floor(col)&511)];
   const opacity=smooth01((field-.377)*4.35)*smooth01(row/18)*smooth01((256-row)/18);
   v.occlusion*=1-opacity*alpha
  }
  layer(tex.night,alpha*(1-sky.sun)*(1-v.glow),W,H,top,x);
  layer(tex.day,alpha*sky.sun*(1-v.glow),W,H,top,x);
  layer(tex.gold,alpha*v.glow,W,H,top,x)
 }
 if(p.visible&&v.beam>.005){
  g.globalAlpha=v.beam*(.12+.85*v.occlusion);
  lightSpot81(p.x,p.y,sh*.27,'#ffecbbdb','#ffbc7068');
  disc(p.x,p.y,sh*(.025+v.glow*.01),'#ffedc5')
 }
 g.globalAlpha=v.cover*v.cover*.73;
 box(0,0,w,sh,solarColor81([34,44,65],[132,154,177],[141,123,128]));
 // The distant ridges cover the join between the finite road plane and the sky.
 for(let i=0;i<3;i++){
  const z=vista?0:yaw;
  g.globalAlpha=.31+i*.155;
  g.fillStyle=solarColor81([10,22,44],[83,116,152],[69,67,103]);g.beginPath();g.moveTo(0,sh);
  for(let x=0;x<w+5;x+=4){
   const t=Math.atan((x-w*.5)/(sh*1.32))-z;
   g.lineTo(x,h+sh*(i*.033-.023+.033*sin(t*9+i*5)+.011*sin(t*23+4*i)+.004*sin(t*93)+.002*cos(t*251)))
  }
  g.lineTo(w,sh);g.fill()
 }
 if(!vista)distanceCity81(h);
 g.restore()
}
function rayTexture81(){
 if(ray81)return ray81;
 ray81=surface(512,256,(c,w,h)=>{
  const im=c.createImageData(w,h),p=im.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(y*w+x)*4,t=y/h,u=(x/w-.5)/(.031+t);
   const r=cos(17*u+.32)*.46+cos(41*u+2.35)*.27+sin(93*u)*.13+.14*sin(173*u);
   const strength=clamp(.41+r*.76,0,1)*smooth01(t*14)*smooth01((1-t)*1.3)*exp(-2.2*u*u);
   p[k]=255;p[k+1]=218;p[k+2]=165;p[k+3]=strength*255
  }
  c.putImageData(im,0,0)
 });
 return ray81
}
// The directional source is hidden as it passes behind a roof or a tree.
function visibility81(){
 const s=sun81,l=eye8.l,d=eye8.d;
 const x=horizon81()?view.x+ss*l*d:pos.x,y=horizon81()?view.y+cs*l*d:pos.y;
 const z=horizon81()?eye8.p*d:1.6,ux=-sin(s.bearing),uy=-cos(s.bearing);
 const rise=horizon81()?.038+s.elevation*.17:1/hypot(sky.dx,sky.dy);
 let vis=1;
 function test(o,tree){
  const u=o.x-x,v=o.y-y,along=ux*u+uy*v;
  if(along<.3||along>91)return;
  const half=tree?o.size*2.7:(abs(ux)*o.d+abs(uy)*o.w)*.5;
  const across=abs(uy*u-ux*v);
  if(across>half+3)return;
  const height=(tree?o.size*9:homeHeight(o))-z-along*rise;
  if(height< -1.5)return;
  const f=smooth01((height+1.5)/3)*smooth01((half+2-across)/3);
  vis*=1-f*(tree?.51:.97)
 }
 for(const o of houses)test(o,false);
 for(const o of outposts)test(o,false);
 for(const cell of localProps(67))for(const o of cell)if(o.t===0)test(o,true);
 localTrees(x,y,65,o=>test(o,true));
 return vis
}
function shafts81(vista=false){
 const s=sun81;
 if(!rayPower81||s.beam<.012||!vista&&(inTunnel6()||garage7(pos.x,pos.y)))return;
 let x,y,angle,strength,L;
 if(vista||horizon81()){
  const p=celestial81(vista);if(!p.visible)return;
  x=p.x;y=p.y;
  if(x<-sh*.45||x>sw+sh*.45)return;
  angle=atan2(x-sw*.5,sh*1.45);
  L=sh*1.09;strength=.45*(.29+.71*s.occlusion)
 }else{
  const p=project8?eye8.p:pitch,l=project8?eye8.l:lift;
  const u=cs*sky.dx-ss*sky.dy,v=p*(ss*sky.dx+cs*sky.dy)+l;
  const n=max(.22,hypot(u,v));
  x=sw*.5-u/n*(sw*.69);y=sh*.49-v/n*(sw*.69);
  angle=atan2(-u,v);L=sw*1.65;strength=.35
 }
 const vis=vista?1:visibility81();
 const field=makeCloud81().a;
 const u=((view.x-s.x)*3.1+10240)%512,v=((view.y-s.y)*2.64+5120)%256;
 const f=field[(floor(v)&255)*512+(floor(u)&511)];
 const k=rayPower81*s.beam*(.37+.63*vis)*(.82+.21*sin(seconds*.51))*(1.32-f);
 g.save();g.resetTransform();g.globalCompositeOperation='screen';g.translate(x,y);
 g.rotate(angle+sin(seconds*.22)*.023);
 g.globalAlpha=strength*k;
 g.drawImage(rayTexture81(),-L*.87,0,L*1.74,L);
 if(quality){
  g.rotate(.08*sin(seconds*.18)+.21);g.globalAlpha=.47*strength*k;
  g.drawImage(rayTexture81(),-L*.6,0,L*1.2,L*.94)
 }
 g.globalAlpha=.32*k;
 lightSpot81(0,0,sh*.6,'#ffeac695','#ffce8844');
 g.restore()
}
$('rays').oninput=()=>{rayPower81=+$('rays').value/100;resized=true;saveDrive()};
// Distant districts wrap across north. Store unlit silhouettes separately
// from lit windows so sunset changes them without redrawing the buildings.
let cityBand81;
function distanceCity81(h){
 const fade=(1-smooth01((max(abs(view.x),abs(view.y))-322)/220))*(1-air8.fog*.9);
 if(fade<.01)return;
 if(!cityBand81){
  const rand=i=>abs(sin(i*87.457+8.37)*12174)%1;
  cityBand81=[0,1,2].map(n=>surface(2048,154,c=>{
   for(let j=0;j<2;j++)for(let i=0;i<148;i++){
    const seed=134*j+i,x=i*2048/148,w=7+rand(4*seed)*17;
    const h=(16+rand(3*seed+1)*35+77*Math.pow(.5+.5*cos(i*.231),15)*rand(17*seed))*(j?.74:1);
    const y=154-h;
    if(n===j){
     c.fillStyle=j?'#192740':'#364160';c.fillRect(x,y,w,h);
     c.fillRect(x+w*.26,y-3,w*.51,4);
     if(h>66){c.fillRect(x+w*.5,y-11,1,11);c.fillRect(x+w*.43,y-6,3,7)}
    }else if(n===2&&j){
     for(let r=5;r<h-2;r+=4)for(let k=2;k<w-2;k+=3){
      if(rand(i*397+r*9+k)>.54)continue;
      c.fillStyle=k%2?'#f7b76b':'#9bc7e4';c.fillRect(x+k,y+r,1.35,1.64)
     }
    }
   }
  }))
 }
 for(let j=0;j<3;j++){
  const w=sh*2.7;
  g.globalAlpha=fade*(j===2?.14+.48*sky.night:j===1?.71:.56);
  for(let x=(yaw*3/TAU%1+1)%1*w-w;x<sw;x+=w)
   g.drawImage(cityBand81[j],x,h-.092*sh,w+.22,sh*.203)
 }
}
let reflections81;
function sunTrail81(){
 const s=sun81;
 if(s.beam<.02||!rayPower81||inTunnel6()||garage7(pos.x,pos.y))return;
 const sunset=s.glow,wet=onLake6(pos.x,pos.y)?.79:.17+.74*wet6;
 const intensity=s.beam*rayPower81*(.23+sunset*.92)*wet;
 if(intensity<.016)return;
 if(!reflections81)reflections81=surface(224,512,(c,w,h)=>{
  const random=i=>abs(sin(i*157.721+6.84)*57139)%1;
  for(let i=0;i<970;i++){
   const x=random(i)*2-1;
   c.fillStyle='rgba(255,217,154,'+(.059+.28*random(i*3+9))*exp(-x*x*4.8)+')';
   c.fillRect((x+1)*w*.5,h*random(i+5),.4+random(i+18)*4,4+111*random(i+29))
  }
 });
 const a=s.bearing,ca=cos(a),sa=sin(a);
 g.save();g.globalCompositeOperation='screen';
 for(let i=0;i<4;i++){
  const dist=4+i*12;
  local(pos.x-sa*dist,pos.y-ca*dist,-a);
  g.globalAlpha=intensity*(1-i*.17);
  g.drawImage(reflections81,-2.35,-7,4.7,14);
  if(near(126,view.y,36)){
   // Scattered light on the river to either side of the bridge.
   for(const sign of [-1,1]){
    const x=pos.x-sa*dist+sign*ca*15,y=pos.y-ca*dist-sign*sa*15;
    if(x<101||x>151||bridges.some(k=>abs(k*block-y)<10))continue;
    local(x,y,a+PI*.5);
    g.globalAlpha=s.beam*rayPower81*.32;
    g.drawImage(reflections81,-6,-2.3+.33*sin(seconds+i),12,5)
   }
  }
 }
 g.restore()
}
function fogBeams81(){
 if(!rayPower81||sky.night<.05||garage7(pos.x,pos.y))return;
 const f=(.21+.53*air8.fog+.28*storm)*sky.night*rayPower81;
 const a=pos.a+pos.steer*.085,sa=sin(a),ca=cos(a);
 // Split the frustum into short slices so each follows the perspective.
 g.save();g.globalCompositeOperation='screen';
 for(const side of [-1,1]){
  const x=pos.x+sin(pos.a)*2.29+cos(pos.a)*side*.69,y=pos.y-cos(pos.a)*2.29+sin(pos.a)*side*.69;
  const length=high?24:15;
  for(let i=0;i<10;i++){
   const t=(i+.5)*.1,d=t*length;
   const u=x+(sa+side*ca*.063)*d,v=y+(-ca+side*sa*.063)*d;
   if(!visible(u,v,1.71))continue;
   local(u,v,a,.65+.16*t);
   const w=.43+t*4.45;
   const opacity=f*(1-t)*(.56+.1*sin(seconds*2.4+i*.88));
   g.globalAlpha=opacity;g.drawImage(art.light,-w*.5,-length*.14,w,length*.28)
  }
 }
 g.restore()
}
