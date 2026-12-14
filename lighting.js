'use strict';
// Bake material details once. Keep the simulation's random stream independent.
const lampGrid71=new Map();
function winterLight71(){
 let seed=217;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function coat(name,paint){
  const src=art[name];
  art[name]=surface(src.width,src.height,(c,w,h)=>{
   c.drawImage(src,0,0);c.globalCompositeOperation='source-atop';paint(c,w,h)
  })
 }
 coat('wet',(c,w,h)=>{
  // Salt along the centre seam, polished wheel tracks and worn paint.
  for(const s of [-1,1]){
   for(const offset of [62,133,227]){
    const x=w/2+s*offset;
    for(let i=0;i<320;i++){
     c.fillStyle=r()<.61?'#08152a16':'#c6def415';
     c.fillRect(x+(r()-r())*29,r()*(h+100)-100,1+r()*6,9+r()*100)
    }
   }
   for(let i=0;i<3700;i++){
    const x=w/2+s*(214+Math.sqrt(r())*132);
    c.fillStyle=r()<.6?'#ebf3ff47':'#101d2c37';c.fillRect(x,r()*h,1+r()*4,1+r()*7)
   }
  }
  for(let i=0;i<4;i++)for(let j=0;j<110;j++){
   c.fillStyle='rgba(241,230,206,'+(.08+r()*.43)+')';
   c.fillRect(w/2-3+r(),i*h/4+68+j,4+r()*2,1)
  }
 });
 coat('snowpack',(c,w,h)=>{
  for(let i=0;i<870;i++){
   let x=r()*w,y=r()*h,size=1+r()**4*25;
   c.fillStyle='#374d6f18';c.fillRect(x,y,size,1+r()*2);
   c.fillStyle='#ffffff55';c.fillRect(x,y-1,size*.8,1)
  }
 });
 coat('ice',(c,w,h)=>{
  const crack=(x,y,a,count,width)=>{
   c.beginPath();c.moveTo(x,y);
   for(let k=0;k<count;k++){
    a+=(r()-.5)*.8;x+=cos(a)*7;y+=sin(a)*7;c.lineTo(x,y);
    if(width>1&&r()<.13){crack(x,y,a+(r()>.5?1:-1),6,.66);c.beginPath();c.moveTo(x,y)}
    c.strokeStyle='#d2f3ff9e';c.lineWidth=width;c.stroke();c.beginPath();c.moveTo(x,y)
   }
  };
  for(let j=0;j<17;j++)crack(r()*w,r()*h,r()*TAU,25,1.29);
  for(let j=0;j<140;j++){
   const x=r()*w,y=r()*h;c.strokeStyle='#e2ffff66';c.lineWidth=.65;
   for(let i=0;i<7;i++){c.beginPath();c.arc(x+r()*12,y+r()*9,.45+r()*1.7,0,TAU);c.stroke()}
  }
 });
 for(let n=0;n<6;n++)coat('fir'+n,(c,w,h)=>{
  const im=c.getImageData(0,0,w,h),p=im.data;
  for(let y=h-1;y>=4;y--)for(let x=1;x<w;x++){
   const k=(y*w+x)*4;if(!p[k+3])continue;
   const above=k-4*(w*4+1);
   const frost=Math.max(0,p[k+1]-p[above+1]*.83)*(1.12-.78*x/w);
   p[k]+=frost*.86;p[k+1]+=frost;p[k+2]+=frost*1.14
  }
  c.putImageData(im,0,0)
 });
 art.beam=surface(180,420,(c,w,h)=>{
  const im=c.createImageData(w,h),p=im.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const t=1-j/h,u=(i+.5)/w*2-1,k=(j*w+i)*4;
   const core=u/(.05+.43*t),spill=u/(.17+.75*t);
   const l=(.69*Math.exp(-core*core)+.31*Math.exp(-spill*spill*1.8))*
    (1-smooth01((t-.18)/.82))*(1-smooth01((Math.abs(u)-.8)*5));
   p[k]=255;p[k+1]=247;p[k+2]=223+30*t;p[k+3]=l*(202+15*r())
  }
  c.putImageData(im,0,0)
 });
 for(const l of lamps){
  const key=floor(l.ox/16)*1000+floor(l.oy/16);
  if(!lampGrid71.has(key))lampGrid71.set(key,[]);
  lampGrid71.get(key).push(l)
 }
}
function lamp71(c){
 const key=floor(c.x/16)*1000+floor(c.y/16);
 let best=225,dx=0,dy=0,warm=false;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
  const group=lampGrid71.get(key+a*1000+b);if(!group)continue;
  for(const l of group){
   if(l.fall)continue;
   const x=c.x-l.ox,y=c.y-l.oy,d=x*x+y*y;
   if(d<best){best=d;dx=x;dy=y;warm=l.warm}
  }
 }
 return {dx,dy,warm,lum:best===225?0:exp(-best/63)}
}
function shadows71(active){
 if(!quality)return;
 for(const c of [pos,...active,...parked]){
  if(!visible(c.x,c.y,10))continue;
  const {dx,dy,lum}=lamp71(c),tall=c.bus||c.freight;
  const cast=(x,y,strength)=>{
   if(strength<.018)return;
   for(let j=1;j<=3;j++){
    const f=j*(tall?.69:.43);
    local(c.x+x*f,c.y+y*f,c.a);
    sprite(art.shade,0,0,(tall?4.7:3.65)+j*.16,tall?14:7.6,strength)
   }
  };
  cast(sky.dx,sky.dy,sky.cast*1.75);
  cast(dx*.165,dy*.165,lum*sky.night*.54)
 }
}
