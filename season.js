'use strict';
// Direct sun and the soft light of the sky change independently of electric light.
const sky={sun:0,twilight:0,night:1,dx:0,dy:0};
const smooth01=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const channels=(a,b,u)=>a.map((v,i)=>round(v+(b[i]-v)*u));
const rgb=a=>'rgb('+a.join(',')+')';
function sunPosition(h){
 const day=smooth01((h-6.1)/2.75)*smooth01((19.6-h)/3.2);
 const dusk=exp(-(((h-18.05)/1.32)**2)),dawn=exp(-(((h-7)/1.22)**2));
 sky.twilight=dusk+dawn;sky.sun=day;sky.night=1-smooth01((day-.06)/.64);
 updateSun81(h);
 let ground=channels([65,80,111],[231,237,239],day);
 ground=channels(ground,[201,148,126],dusk*.59);
 ground=channels(ground,[166,154,180],dawn*.56);
 ground=channels(ground,[181,191,209],sun81.cover*day*.63);
 if(sun81.glow>.02)ground=channels(ground,h<12?[190,163,165]:[225,157,120],sun81.beam*sun81.glow*.49);
 sky.ground=rgb(ground);
 sky.lights=(.055+.50*sky.night)*(1-.19*storm);
 sky.windows=clamp(.05+.95*sky.night+.26*sky.twilight,0,1);
 sky.brightness=+$('brightness').value/100
}
$('brightness').oninput=()=>{sky.brightness=+$('brightness').value/100;resized=true;saveDrive()};
function lightGround(){
 freshSnow82();
 g.resetTransform();g.globalCompositeOperation='multiply';
 box(0,0,sw,sh,sky.ground);g.globalCompositeOperation='source-over';
 cloudShade81();
 if(sky.cast>.007){
  base();g.fillStyle='rgba(25,49,82,'+sky.cast+')';
  g.beginPath();
  const cast=o=>{
   const h=o.t===2?homeHeight(o):o.h;
   if(!visible(o.x,o.y,h*2.7+24))return;
   const x=o.x,y=o.y,w=o.w*.5,d=o.d*.5,dx=h*sky.dx,dy=h*sky.dy,s=dx>=0?1:-1,t=dy>=0?1:-1;
   const p=[[x-w*s,y+d*t],[x-w*s,y-d*t],[x-w*s+dx,y-d*t+dy],[x+w*s+dx,y-d*t+dy],[x+w*s+dx,y+d*t+dy],[x+w*s,y+d*t]];
   g.moveTo(...p[0]);for(let k=1;k<6;k++)g.lineTo(...p[k]);g.closePath()
  };
  for(const o of houses)cast(o);
  for(const o of outposts)cast(o);
  g.fill();
  const shade=o=>{
   if(o.fall)return;
   if(!visible(o.x,o.y,23))return;
   const n=o.size*(o.t===1?1:6);
   line(o.x,o.y,o.x+sky.dx*n,o.y+sky.dy*n,o.t===1?.108:1.75*o.size,'rgba(24,49,78,'+sky.cast*.73+')')
  };
  for(const cell of localProps(R+25))for(let o of cell)if(o.t===0||o.t===1)shade(o);
  localTrees(view.x,view.y,R+23,shade)
 }
 sunTrail81();
 if(sky.night>.005)lighting()
}
function finishLight(){
 g.save();g.resetTransform();g.globalCompositeOperation='source-over';
 const level=sky.brightness;
 g.globalAlpha=clamp(1-level*(.995-.075*sky.twilight),0,.62);
 box(0,0,sw,sh,'#040c18');g.restore()
}
// Neighbourhoods retain their original street footprints.
const buildings5=new Map(),finishes=[
 [150,80,61],[160,167,172],[213,184,139],[56,87,105],[102,121,133],[193,157,120],[162,95,71],[81,101,132]
];
for(const o of houses){
 const seed5=abs(round(o.x*7+o.y*31)),id=floor(abs(sin(seed5*17.53))*13879);
 o.design=o.x===-20.8?0:id%8;o.variant=id%4;
 o.sill=[12.5,12.5,9.4,12.5,15.6][o.kind];
 if(o.design>1)o.sill=[12,13,9.6,18.3,15.3,12.4,9.8,21.3][o.design];
 o.store=['БУЛОЧНАЯ','ЦВЕТЫ','АТЕЛЬЕ','МАРКЕТ','КИНО','КАКАО','КНИГИ','КОФЕ'][floor(id/7)%8]
}
function homeHeight(o){return o.sill||o.h}
function facade(o,side,day){
 const id=o.design,v=(o.variant+side)%4;
 const key=id*8+v*2+day;
 if(buildings5.has(key))return buildings5.get(key);
 const W=448,H=round(o.sill*21),glass=id===3||id===7,brick=id===6||id===0;
 const n=glass?11:brick?6:7,rows=max(2,round(o.sill/3.15)-1);
 const tex=surface(W,H,c=>{
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const material=finishes[id].map((w,j)=>round(w*(day?1:[.24,.285,.37][j])+(day?0:8)));
  rect(0,0,W,H,rgb(material));
  const bw=brick?17:glass?W/n:56,bh=brick?6:glass?H/(rows+1):29;
  for(let j=0;j<H/bh;j++)for(let i=-1;i<=W/bw;i++){
   const x=(i+(brick&&j%2?.5:0))*bw;
   rect(x,j*bh,bw-.8,bh-.8,'rgba(18,23,42,'+(.055+.083*(1+sin(i*79+j*13+id)))+')')
  }
  for(let j=0;j<rows;j++){
   const rowH=(H-65)/rows,y=j*rowH;
   if(!brick)rect(0,y,W,1.8,'#c8d7e06e');
   for(let i=0;i<n;i++){
    const lit=sin(j*26+i*7.6+v*54+id*3)>.02,u=W/n,w=u*(glass?.93:id===5?.49:.62),h=rowH*(glass?.84:.62);
    const x=i*u+(u-w)/2,t=y+(rowH-h)*.51;
    if(!day&&lit){
     const glow=c.createRadialGradient(x+w*.5,t+h*.5,0,x+w*.5,t+h*.5,u*.83);
     glow.addColorStop(0,cos(i*13+v*j)>-.55?'#ffb36368':'#90caff50');glow.addColorStop(1,'#96837300');
     rect(x-u*.6,t-u*.6,w+u*1.2,h+u*1.2,glow)
    }
    rect(x-3,t+h,w+7,7,'#06122263');
    rect(x-2,t-2,w+4,h+4,day?'#435067':'#0a1422');
    const shade=c.createLinearGradient(x,t,x+w*.4,t+h);
    const warm=cos(i*13+v*j)>-.55;
    shade.addColorStop(0,day?(glass?'#9abacc':'#839ba9'):lit?(warm?'#efc485':'#98b5cd'):'#24304a');
    shade.addColorStop(1,day?'#324254':lit?(warm?'#895134':'#45586b'):'#0f1825');
    rect(x,t,w,h,shade);
    if(!glass&&(i+j+v)%4===0){
     for(let q=1;q<h*.65;q+=3)rect(x,t+q,w,1.65,'#1c263874')
    }
    if(!day&&lit&&!glass&&i%3===0){
     c.fillStyle='#2d2842b5';c.beginPath();c.arc(x+.31*w,t+.49*h,w*.101,0,TAU);c.fill();
     rect(x+.197*w,t+.6*h,w*.23,.4*h,'#2b2a3aad')
    }
    if(!day&&lit&&!warm){rect(x+w*.16,t+h*.5,w*.55,h*.29,'#80c5f888');rect(x+w*.18,t+h*.59,w*.5,h*.1,'#93b7ed99')}
    if(!glass)for(const edge of [0,.83])for(let f=0;f<3;f++)rect(x+w*(edge+.05*f),t,w*.038,h,'#33283c55');
    rect(x,t,w*.18,h,'#101d3342');rect(x+w*.77,t,w*.23,h,'#09162d47');
    rect(x+w*.52,t,1.6,h,'#172537');rect(x,t+h*.26,w,1.45,'#29394c');
    rect(x-3,t+h,w+6,3,day?'#c9d8e6':'#637590');
    if((id===1||id===4||id===5)&&i%3===1){
     rect(x-9,t+h*.72,w+18,h*.37,'#263949');
     for(let k=-6;k<w+8;k+=7)rect(x+k,t+h*.7,1.6,h*.35,'#849ab1');
     rect(x-10,t+h*.68,w+20,2.4,'#a6b8cd')
    }
   }
  }
  rect(0,H-65,W,65,'#1a283a');
  for(let i=0;i<12;i++){
   const x=i*37.3+2;
   rect(x,H-44,34,41,day?'#55707e':id%2?'#966844':'#537082');
   rect(x,H-43,34,8,'#ffffff25');
   for(let j=0;j<6;j++)rect(x+j*5,H-11,4,7+sin(j*3+i)*4,'#1a263987');
   rect(x,H-32,34,2,'#192e42')
  }
  rect(0,H-65,W,20,['#432824','#15394b','#51342c','#23434b'][v]);
  rect(0,H-66,W,2,day?'#d8e1e6':'#798a9d');
  const falloff=c.createLinearGradient(0,0,0,H);
  falloff.addColorStop(0,'#07162588');falloff.addColorStop(.08,'#10223300');
  falloff.addColorStop(.69,'#10223300');falloff.addColorStop(1,'#04122749');rect(0,0,W,H,falloff);
  for(let i=0;i<4;i++){
   const x=56+i*112;
   rect(x-25,H-46,50,5,'#0e162c99');
   for(let j=0;j<7;j++)rect(x-25+j*7,H-47,7,5,j%2?'#8a4243':'#d6c3a9')
  }
  const noise=c.getImageData(0,0,W,H),p=noise.data;
  for(let i=0;i<p.length;i+=4){const d=rand(-5,5);p[i]+=d;p[i+1]+=d;p[i+2]+=d}c.putImageData(noise,0,0)
 });
 buildings5.set(key,tex);return tex
}
function drawHome(o,alpha){
 const {x,y,w,d}=o,h=homeHeight(o),fx=Math.sign(ss),fy=Math.sign(cs);
 g.save();g.globalAlpha=alpha;
 for(let side of [0,1]){
  const len=side?w:d;
  if(side)wall(x,y+fy*d*.5,h,1,0);else wall(x+fx*w*.5,y,h,0,1);
  if(sky.sun<.999)g.drawImage(facade(o,side,0),-len/2,0,len,h);
  if(sky.sun>.001){
   g.globalAlpha=alpha*sky.sun;g.drawImage(facade(o,side,1),-len/2,0,len,h);g.globalAlpha=alpha
  }
  const shade=side?fy*sky.dy:fx*sky.dx;
  if(shade>.1)box(-len/2,0,len,h,'rgba(8,21,43,'+min(.33,sky.cast*shade)+')');
  if(sky.twilight>.04&&shade<0)box(-len/2,0,len,h,'rgba(246,139,56,'+sky.twilight*.24+')');
  g.save();if(side?cs<0:ss>0)g.scale(-1,1);
  g.textAlign='center';g.fillStyle=sky.sun>.8?'#d8dfe0':'#f3d09e';g.font='600 .62px Arial';
  g.fillText(o.store,0,h-2.37);
  g.restore()
 }
 local(x,y,0,h);g.drawImage(art['roof'+o.kind],-w/2,-d/2,w,d);
 if(sky.sun>.05)box(-w/2,-d/2,w,d,'rgba(196,213,225,'+.37*sky.sun+')');
 if(o.design===5||o.design===6){
  const z=h+2.55;
  for(let i of [-Math.sign(ss)||-1,Math.sign(ss)||1]){
   const u=w*i*.5;
   g.resetTransform();g.beginPath();for(let [a,b,c] of [[0,-d/2,z],[u,-d/2,h],[u,d/2,h],[0,d/2,z]])g.lineTo(X(x+a,y+b),Y(x+a,y+b,c));
   g.closePath();g.fillStyle=rgb(channels(i<0?[89,109,137]:[62,77,102],i<0?[202,215,223]:[158,180,198],sky.sun));g.fill();
   for(let j=-10;j<=10;j+=2)strut(x,y+j,z,x+u,y+j,h,.05,'#55697b70')
  }
  g.resetTransform();g.beginPath();for(let [a,c] of [[-w/2,h],[0,z],[w/2,h]])g.lineTo(X(x+a,y+fy*d/2),Y(x+a,y+fy*d/2,c));
  g.fillStyle='#704741';g.fill()
 }else if(o.design>2){
  prism(x+3,y-2,4,5,1.15,'#455369','#a4b1bf',h);
  prism(x-4,y+3,1.8,2.7,.7,'#46546a','#96aaba',h)
 }
 g.restore()
}
const daylightTrees=[];
function pineLight(kind,w){
 const tree=art['fir'+kind],opacity=g.globalAlpha;
 if(sky.sun<.99)g.drawImage(tree,-w*.5,-w*1.21,w,w*1.526);
 if(sky.sun>.01){
  if(!daylightTrees[kind])daylightTrees[kind]=surface(240,366,c=>{
   c.drawImage(tree,0,0,240,366);
   const img=c.getImageData(0,0,240,366),p=img.data;
   for(let i=0;i<p.length;i+=4){
    const l=p[i]*.32+p[i+1]*.45+p[i+2]*.23;
    p[i]=l*2.35+2;p[i+1]=l*2.26+21;p[i+2]=l*2.18+27
   }
   c.putImageData(img,0,0)
  });
  g.globalAlpha=opacity*sky.sun;g.drawImage(daylightTrees[kind],-w*.5,-w*1.21,w,w*1.526);g.globalAlpha=opacity
 }
}
