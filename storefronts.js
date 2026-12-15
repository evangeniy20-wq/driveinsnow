'use strict';
// Each 512 x 256 panel has a separate header and display. Texture coordinates
// are shared between the classic view and both perspective renderers.
let streetSheet83;
function streetAtlas83(){
 if(streetSheet83)return streetSheet83;
 streetSheet83=surface(2048,1024,c=>{
  for(let i=0;i<shops83.length;i++){
   c.save();c.translate(i%4*512,floor(i/4)*256);
   c.beginPath();c.rect(0,0,512,256);c.clip();
   const [label,base,accent]=shops83[i];
   const rand=k=>(Math.sin(i*137+k*18.317)*19423%1+1)%1;
   const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
   const oval=(x,y,w,h,t,a=0)=>{c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()};
   const text=(x,y,word,size,hue,width)=>{
    c.font='800 '+size+'px Arial, sans-serif';c.fillStyle=hue;
    c.textAlign='center';c.fillText(word,x,y,width)
   };
   const grad=(y,h,a,b)=>{
    const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g
   };
   const cool=[3,5,12,15].includes(i);
   const upper=cool?'#152942':'#392735',lower=cool?'#9ccfdd':'#f3b568';
   box(0,0,512,256,base);
   box(0,0,512,76,grad(0,76,'#ffffff11','#060f2390'));
   box(7,6,498,2,accent+'8c');box(7,67,498,2,accent+'8c');
   c.shadowColor=accent;c.shadowBlur=9;
   text(256,54,label,49,accent,364);
   c.shadowBlur=0;
   for(const x of [37,475]){
    c.save();c.translate(x,37);
    if(i===5){box(-5,-16,10,32,accent);box(-16,-5,32,10,accent)}
    else if(i===4||i===8||i===10){
     box(-11,-3,19,14,accent);oval(8,3,7,6,accent);oval(9,3,3,3,base);
     box(-15,14,29,2,accent);for(let n=-1;n<=1;n++)box(n*6-3,-14,2,8,accent)
    }else{
     for(let j=0;j<6;j++){c.rotate(PI/3);box(-1.5,-18,3,18,accent);box(-5,-11,10,2,accent)}
    }
    c.restore()
   }
   box(0,76,512,180,grad(76,164,upper,lower));box(0,228,512,28,'#221b2c');
   for(let j=0;j<6;j++){
    const x=43+85*j;
    box(x-1,76,2,17,'#1a1d2c');oval(x,94,12,6,base);
    c.shadowBlur=11;c.shadowColor=accent;box(x-9,97,18,3,'#fff1c0');c.shadowBlur=0;
    c.fillStyle='#ffefa220';c.beginPath();c.moveTo(x-7,100);c.lineTo(x+7,100);
    c.lineTo(x+58,228);c.lineTo(x-58,228);c.fill()
   }
   if([0,2,5,7,9,15].includes(i)){
    for(let n=0;n<3;n++){
     const y=147+n*39;
     box(0,y,512,7,'#3f2a2a');box(0,y-1,512,2,accent);
     for(let j=0;j<45;j++){
      const x=10+j*11.3,r=rand(n*123+j),h=13+17*r;
      const col=['#edd6a3','#965648','#3d5456','#633648','#c48f58','#fff0bc'][floor(r*6)];
      if(i===0||i===9){
       if(j%2===0){oval(x,y-8,11,7,r>.6?'#ad5623':'#e89b41',-.18);box(x-3,y-13,2,6,'#ffe19f')}
      }else if(i===7){
       if(j%2)continue;
       oval(x,y-10,9,11,col);oval(x-6,y-19,4,4,col);oval(x+6,y-19,4,4,col);oval(x,y-11,4,3,'#eed0a6')
      }else{box(x,y-h,9,h,col);box(x+1,y-h+5,7,2,accent+'90')}
     }
    }
   }else if(i===1||i===11){
    for(let n=0;n<29;n++){
     const x=rand(n)*520,y=198+23*rand(n+31);
     for(let j=-3;j<=3;j++)oval(x+j*4,y-24,6,24+18*rand(n+j),'#214539',j*.18);
     box(x-10,y-4,20,19,'#794137');
     for(let k=0;k<8;k++)oval(x+rand(n*9+k)*36-18,y-rand(n*7+k)*46-10,4,5,['#f5c5a6','#a73942','#e7ba6c'][k%3])
    }
   }else if(i===3||i===6){
    for(let n=0;n<6;n++){
     const x=43+n*85,h=rand(n)*13,coat=['#aa4930','#284052','#edd7bb'][n%3];
     oval(x,135+h,9,12,'#dab495');box(x-15,148+h,30,44,coat);box(x-19,151+h,38,26,coat);
     for(const a of [-1,1])box(x+a*8-4,192,9,35,'#253142');
     box(x-22,225,44,4,'#ece8d3')
    }
   }else if(i===14){
    for(let n=0;n<6;n++){
     const x=11+n*84;
     box(x,106,66,106,'#151c2d');box(x+3,109,60,100,grad(109,96,n%2?'#253259':'#cc714d','#101531'));
     oval(x+42,140,12,12,accent);box(x+14,171,38,2,'#f8eaca');text(x+33,187,n%2?'СНЕГ':'МАЯК',12,accent,56)
    }
   }else{
    for(let n=0;n<2;n++){
     const y=162+n*65;box(0,y,512,7,upper);
     for(let j=0;j<12;j++){
      const x=8+rand(j+28*n)*487;
      oval(x,y-34,6,7,'#604442');box(x-7,y-28,14,18,j%3?'#293141':base);
      box(x-6,y-10,4,11,'#172337');box(x+1,y-10,4,11,'#172337')
     }
     box(0,y-17,512,19,'#223b5070');box(0,y-19,512,2,'#fce5b7')
    }
    if(i<11){
     box(0,188,512,50,'#482b2c');box(0,186,512,6,accent);
     for(let n=0;n<28;n++)box(n*19,194,3,43,'#a16a49');
     for(const x of [82,144,335,401]){
      box(x-8,163,16,23,'#f3e5c4');box(x-9,162,18,4,base);box(x-7,170,15,8,base)
     }
    }
   }
   box(0,77,512,179,grad(77,176,'#41658949','#0d172039'));
   for(let x=0;x<512;x+=85){
    c.fillStyle='rgba(193,219,255,.105)';c.beginPath();c.moveTo(x+20,77);c.lineTo(x+58,77);
    c.lineTo(x-36,232);c.lineTo(x-65,232);c.fill()
   }
   for(let x=0;x<=510;x+=85){
    box(x,76,6,180,'#192636');box(x,76,1,170,'#8e98a3')
   }
   box(0,76,512,6,'#141e2e');box(0,237,512,19,base);box(0,236,512,2,'#b09a84');
   c.restore()
  }
 });
 return streetSheet83
}
function shopPanel83(pt,id,left,right,depth,z,h,part=0){
 const y0=part===1?2:part===2?78:2,dy=part===1?70:part===2?174:250;
 face8(pt(left,depth,z+h),pt(right,depth,z+h),pt(right,depth,z),pt(left,depth,z),
  gray8,8,(id%4*512+3)/2048,(floor(id/4)*256+y0)/1024,506/2048,dy/1024)
}
function signFlat83(f,id,width,depth,z,h,onlyHeader=false){
 const p=f.pt(0,depth,z+h);wall(...p,f.u,f.v);
 g.drawImage(streetAtlas83(),id%4*512+3,floor(id/4)*256+2,506,onlyHeader?70:250,-width*.5,0,width,h)
}
function facade83(f){
 const {pt,base:z,span:L,id}=f;
 const a=L*.81,c=shops83[id][1],accent=shops83[id][2];
 shopPanel83(pt,id,-a,a,z+.044,.18,3.54);
 if(scale8(f.x,f.y)<8||!quality)return;
 for(const s of [-1,1]){
  box8(s*(a+.06),z+.066,.12,.19,.32,3.74,'#414857',0,pt);
  box8(s*.86,z+.11,.11,.08,.19,2.52,'#172136',1,pt);
  box8(s*.135,z+.22,1.02,.051,.056,.61,accent,1,pt)
 }
 box8(0,z+.12,.075,1.77,.122,2.38,'#1c3744',2,pt);
 box8(0,z+.14,.12,.062,.16,2.4,'#93a9b5',1,pt);
 box8(0,z+.47,.02,3.04,1.01,.108,'#6b737a',0,pt);
 box8(0,z+.48,2.52,2.9,1.05,.17,c,0,pt,'#e1e9ee');
 box8(0,z+.991,2.54,2.68,.044,.055,accent,3,pt);
 if(id===0||id===4||id===1)for(const side of [-1,1]){
  const x=side*(a+1.6)*.5,w=a-1.6;
  for(let j=0;j<10;j++){
   const l=x-w*.5+j*w*.1,r=l+w*.1;
   const tone=j%2?c:'#f0d8af';
   face8(pt(l,z+.06,2.65),pt(r,z+.06,2.65),pt(r,z+.88,2.28),pt(l,z+.88,2.28),tone);
   face8(pt(l,z+.88,2.28),pt(r,z+.88,2.28),pt(r,z+.88,2.086),pt(l,z+.88,2.086),tone)
  }
 }
}
// The local X axis of the storefront also points right in a straight-on view.
function cabin83(h){
 const {id,pt:p}=h,wood=id%2?'#70412f':'#593635',trim=shops83[id][1];
 const b=(...a)=>box8(...a.slice(0,7),a[7]||0,p,a[8]||a[6]);
 b(0,0,.03,4.7,3.48,2.52,wood);
 for(const s of [-1,1]){
  const l=s<0?-2.76:0,r=s<0?0:2.76;
  const h0=s<0?2.54:3.88,h1=s<0?3.88:2.54;
  face8(p(l,-2.14,h0),p(r,-2.14,h1),p(r,2.26,h1),p(l,2.26,h0),'#e0eaf4');
  face8(p(l,2.26,h0),p(r,2.26,h1),p(r,2.26,h1-.19),p(l,2.26,h0-.19),trim);
  face8(p(s*2.759,-2.14,2.36),p(s*2.759,2.26,2.36),p(s*2.759,2.26,2.54),p(s*2.759,-2.14,2.54),wood);
  face8(p(-2.39,1.73*s,2.47),p(2.39,1.73*s,2.47),p(0,1.73*s,3.8),p(0,1.73*s,3.8),wood);
  b(s*2.14,1.76,.04,.18,.21,2.63,trim);
  b(s*2.35,.04,1.01,.04,1.73,1.07,'#e39754',3);
  b(s*2.38,.04,.93,.051,.075,1.18,wood);
  b(s*2.38,.04,1.56,.061,1.86,.061,wood)
 }
 shopPanel83(p,id,-1.96,1.96,1.77,.89,1.58,2);
 shopPanel83(p,id,-1.32,1.32,1.79,2.59,.48,1);
 for(const side of [-1,1]){
  const panel=(a,b,z)=>p(side*b,-side*a,z);
  shopPanel83(panel,id,-1,1,2.411,1.91,.411,1);
  b(side*2.39,0,.89,.24,2.19,.084,trim,0,'#e1e9ed')
 }
 b(0,1.87,.93,4.21,.66,.115,'#472d25',0,'#daa974');
 b(-1.39,-.93,3.02,.37,.45,1.35,'#513639',0,'#e5e5e2');
 if(!quality||scale8(h.x,h.y)<10)return;
 for(let j=0;j<5;j++)b(0,1.748,j*.17+.05,4.34,.04,.028,'#321f20');
 for(let j=-5;j<=5;j++)b(j*.39,1.91,1.06,.145,.16,.12+.043*(j%3),j%2?'#e4bf87':'#994f37',1);
 for(let j=-7;j<=7;j++){
  const z=3.63-.48*abs(j)*.34;
  b(j*.34,2.28,z,.087,.077,.113,j%3?'#ffe5a7':'#ffb05a',3)
 }
}
function mall83(o){
 const {x,y,id,front:F}=o,warm=id===13,h=o.h;
 const stone=warm?'#894a3e':'#334863',metal=warm?'#502c32':'#1d334a';
 const light=warm?'#ffc68b':'#9edced',snow='#d8e5ee';
 const p=(u,v,z)=>[x+u,F+v,z],b=(u,v,z,w,d,t,c,m=0,top=c)=>box8(x+u,F+v,z,w,d,t,c,m,xyz8,top);
 const sideShop=warm?[0,14,2,4]:[3,6,7,5];
 b(0,-18,0,50,36,h,stone);
 b(0,-18,h,50.48,36.57,.26,metal,0,snow);
 roof8(x,y,24.8,17.92,h+.27);
 for(let n=-2;n<=2;n++){
  b(n*8,-23,h+.3,4.2,3.65,1.18,'#79818b',0,snow);
  b(n*8,-21.11,h+.45,3.43,.17,.55,metal);
  b(n*7.7,-9,h+.32,6.1,7,.35,'#849cba',2)
 }
 for(let side of [-1,1]){
  const f=front83(x,y,side<0?1:3);
  for(let n=0;n<3;n++){
   const l=-17+n*11.52;
   shopPanel83(f.pt,sideShop[(n+1)%4],l,l+10.66,25.025,.29,4.07);
   shopPanel83(f.pt,id,l,l+10.66,25.04,4.92,3.98,2);
   b(side*25,-1.2-11.52*n,.07,.45,.44,h-.06,metal)
  }
  for(let n=0;n<2;n++){
   const l=side>0?7.3+n*8.81:-15.95-n*8.81;
   const name=sideShop[n+(side>0?2:0)];
   shopPanel83(p,name,l,l+8.54,.065,.26,4.22);
   shopPanel83(p,warm&&n?14:id,l,l+8.54,.082,5.06,3.94,2);
   b(l+4.27,.23,4.48,8.94,.76,.32,metal,0,snow);
   b(l+4.27,.619,4.48,8.48,.052,.08,light,3)
  }
  b(side*16,.14,9.12,17.91,.54,.32,metal,0,snow);
  b(side*16,.45,9.28,17.91,.086,.07,light,3);
  for(let j=0;j<5;j++){
   const u=side*(7.13+j*4.38);
   b(u,.13,.01,.198,.38,h-.01,metal,0,snow);
   if(warm||j%2===0)b(u,.36,4.9,.45,.34,h-4.9,warm?'#b58562':'#6d879c')
  }
 }
 // Recessed front, glass lantern, lit cornices and a projecting snow canopy.
 b(0,.15,.06,14.18,.38,h+.16,metal,0,snow);
 shopPanel83(p,id,-6.85,6.85,.366,.12,h-.41,2);
 for(let k=-4;k<=4;k++)b(k*1.689,.46,.17,.084,.184,h-.24,metal);
 for(let z=3.37;z<h-.6;z+=2.76)b(0,.45,z,13.7,.16,.143,metal);
 b(0,.61,h-2.67,14.17,.69,2.67,metal,0,snow);
 shopPanel83(p,id,-6.91,6.91,.99,h-2.48,2.3,1);
 b(0,1.88,3.26,13.92,3.38,.286,metal,1);
 b(0,1.88,3.55,14.07,3.45,.138,snow);
 b(0,3.57,3.28,13.7,.067,.088,light,3);
 const door=smooth01((cos(seconds*1.19)+.2)*.99);
 for(let s of [-1,1]){
  b(s*6.23,2.97,.09,.258,.28,3.18,metal,1);
  b(s*(.868+.92*door),.695,.088,1.72,.12,2.92,'#41576e',2);
  b(s*(.126+.92*door),.78,.79,.05,.077,1.14,light,3);
  b(s*7.13,.53,.06,.154,.18,h+.08,light,3)
 }
 b(0,.46,.036,3.9,.19,2.91,'#ffc980',3);
 for(let j=0;j<3;j++)b(0,1.01+j*.6,.021,10.4-1.11*j,1.3,.24-j*.067,'#667589',0,'#9bafbf');
 if(warm){
  for(const s of [-1,1]){
   b(s*19.5,-.51,h,7.23,3.07,1.38,stone,0,snow);
   for(let j=-1;j<=1;j++)b(s*19.5+j*1.75,1.04,h+.18,.22,.07,.96,light,3)
  }
 }else{
  for(const s of [-1,1])for(let n=0;n<7;n++)b(s*(8.1+n*2.54),.35,9.41,.2,.77,.62+sin(n*.47)*.71,'#a1b4c6',1)
 }
}
function retailFlat83(o,alpha){
 if(alpha<.7){local(o.x,o.y);box(-o.w/2,-o.d/2,o.w,o.d,'#172a3d8c');return}
 if(o.kind==='mall'){
  prism(o.x,o.y,o.w,o.d,o.h,shops83[o.id][1],'#a9bece');
  for(const j of [0,1,2,3]){
   const f=front83(o.x,o.y,j);if(f.u*cs-f.v*ss<=0)continue;
   const d=(j%2?25:18)+.06,w=j%2?10:14;
   for(let i=-1;i<=1;i++){
    const [x,y]=f.pt(w*i,0);const a=front83(x,y,j);
    signFlat83(a,i===0?o.id:i===1?0:3,w-.5,d,.3,4.2);
    signFlat83(a,o.id,w-.5,d,4.9,5.05)
   }
  }
  prism(o.x,o.front+1.6,14,3.37,.36,'#374f63','#ccd9de',3.24);
  for(let i=-2;i<=2;i++)prism(o.x+8*i,o.y,4,3,1.12,'#58697e','#e1e7eb',o.h)
 }else{
  prism(o.x,o.y,o.w,o.d,2.6,shops83[o.id][1],'#d2dee9');
  const j=(o.u*cs-o.v*ss)>0?o.j:(o.j+2)%4;
  signFlat83(front83(o.x,o.y,j),o.id,4,1.77,.67,1.94);
  const side=Math.sign(ss)||1;
  if(o.j%2){
   const f=front83(o.x,o.y,cs>=0?0:2);
   signFlat83(f,o.id,2.54,2.38,.78,1.61)
  }else if(abs(ss)>.18)signFlat83(front83(o.x,o.y,side>0?3:1),o.id,2.54,2.38,.78,1.61);
  local(o.x,o.y,o.j*PI/2,2.81);box(-2.6,-2.12,5.2,4.24,'#c7d7e6');box(-2.61,-2.12,5.24,.15,'#edf4ff');
  box(-2.64,1.91,5.28,.17,shops83[o.id][1]);box(-.085,-2.1,.17,4.16,'#a7bdd3');
  prism(...o.pt(-1.39,-.93).slice(0,2),.37,.45,1.24,'#593937','#dde8f0',2.8)
 }
}
