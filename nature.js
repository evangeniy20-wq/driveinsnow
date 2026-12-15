'use strict';
// In Classic, project the same solid meshes into the orthographic scene.
function solid90(draw){
 const start=cursor8,lights=halo8.length;
 try{
  draw();const b=buffer8,faces=[];
  for(let i=start;i<cursor8;i+=36){
   const dep=j=>lift*(ss*b[j]+cs*b[j+1])+pitch*b[j+2];
   faces.push([dep(i)+dep(i+12)+dep(i+24),i])
  }
  faces.sort((a,b)=>a[0]-b[0]);g.save();g.resetTransform();g.lineWidth=.65;g.lineJoin='round';
  for(const [,i] of faces){
   const lum=b[i+11]===3?1:(.57+.46*sky.sun)*(.75+.25*abs(b[i+5])+.12*b[i+3]);
   const color=rgb([6,7,8].map((n,k)=>round(255*b[i+n]*lum*(1+k*.05))));
   g.beginPath();
   for(let j=i;j<i+36;j+=12)g.lineTo(X(b[j],b[j+1],b[j+2]),Y(b[j],b[j+1],b[j+2]));
   g.closePath();g.strokeStyle=g.fillStyle=color;g.fill();g.stroke()
  }
  g.restore()
 }finally{cursor8=start;halo8.length=lights}
}
function sail90(x,y,big){
 const s=big?2.45:1,deck=.68*s+.048*sin(seconds*2+y);
 const p=(u,v,h)=>[x+u*s,y+v*s,h*s+deck];
 const box=(a,b,z,w,d,h,c,m=0,top=c)=>box8(a,b,z,w,d,h,c,m,p,top);
 const ring=[[-1,-2.36],[1,-2.36],[1.095,.84],[.86,1.87],[0,2.95],[-.86,1.87],[-1.095,.84]];
 for(let i=0;i<7;i++){
  const [a,b]=ring[i],[c,d]=ring[(i+1)%7];
  const l=(k,z)=>p(a*k,b*k,z),r=(k,z)=>p(c*k,d*k,z);
  face8(l(.82,-.7),r(.82,-.7),r(1,-.12),l(1,-.12),big?'#183450':'#9b3930');
  face8(l(1,-.12),r(1,-.12),r(1,0),l(1,0),'#e3cf99');
  face8(l(1,0),r(1,0),p(0,0,0),p(0,0,0),'#b18558');
  rod90(l(.97,.03),l(.97,.32),.025*s,'#becad9');
  rod90(l(.97,.32),r(.97,.32),.018*s,'#d7e3ef')
 }
 box(0,-.18,.01,1.71,2.37,.85,'#d3d9d7');
 for(const k of [-1,1]){
  for(let j=0;j<5;j++)box(.862*k,-1.08+j*.45,.37,.036,.35,.384,j===2?'#2d4d69':'#ffc471',3);
  box(.45*k,1.016,.36,.723,.037,.39,'#395e72',2);
  box(.89*k,1.23,.22,.102,.107,.136,k>0?'#62f9af':'#ff5852',3)
 }
 box(0,-.18,.86,1.95,2.54,.122,'#456481',0,'#e6f4ff');
 if(big){
  box(0,.35,.991,1.27,1.12,.54,'#244261');
  box(0,.35,1.53,1.47,1.34,.097,'#c7e4f2');
  for(const k of [-1,1])box(k*.65,.35,1.14,.043,.94,.228,'#ffc586',3);
  box(0,-.86,.97,.45,.52,.67,'#bd4935');box(0,-.86,1.57,.49,.56,.11,'#232f40')
 }
 box(0,.52,big?1.62:.977,.049,.048,.67,'#b8c2c6');
 box(0,.52,big?2.27:1.62,.12,.12,.122,'#ffecaf',3)
}
function ships90(){
 if(abs(view.x-126)>R+45)return;
 const draw=(x,y,big)=>{
  if(!visible(x,y,big?16:6))return;
  if(project8)sail90(x,y,big);else solid90(()=>sail90(x,y,big))
 };
 draw(114.4,67.2,true);
 for(let i=0;i<56;i+=4){
  const y=(i*15+seconds*4.8+8)%840-420;
  if(!bridges.some(k=>abs(k*84-y)<11.4))draw(133+sin(i*13)*4,y,false)
 }
}
function marks90(){
 g.save();
 for(const t of tiles){
  if(!visible(t.x,t.y,37))continue;
  local(t.x,t.y,t.hor?PI/2:0);
  for(let s of [-1,1]){
   box(5.934*s,-32,.129,64,'#eff6ff9e');
   box(.122*s,-28,.096,56,'#ffe5afa8');
   for(let i=-26;i<27;i+=7)box(s*3.97,i,.115,3.54,'#eef4ffba');
   g.save();g.scale(s,s);box(1.98,-23,.171,3.93,'#f3f5f7c7');
   for(let v of [-1,1])line(2.07,-23,2.07+.61*v,-21.6,.184,'#f3f5f7cc');
   g.restore()
  }
 }
 for(const t of arteries){
  if(view.x+R+12<t.x||view.y+R+12<t.y||view.x-R-12>t.u||view.y-R-12>t.v)continue;
  const off=t.horizontal?view.x-t.x:view.y-t.y;
  local(t.x,t.y,t.horizontal?-PI/2:0);
  for(let m=max(1,floor((off-R-12)/8));m*8<min(t.length-8,off+R+12);m++){
   const k=m*8;
   if(junctions.some(([x,y])=>abs(t.x+(t.horizontal?k:0)-x)<10&&abs(t.y+(t.horizontal?0:k)-y)<10))continue;
   for(const s of [-1,1]){
    box(s*.156,k,.112,8.05,'#ffe4a8ba');box(s*5.87,k,.139,8.05,'#e3edffad');box(s*3.65,k,.13,4,'#e8f4ffb3')
   }
  }
 }
 base();
 for(const road of [curve,westPass]){
  if(abs(view.x-(road===curve?15:-752))>R+56)continue;
  const a=road===curve?-155:-658,b=road===curve?-12:658;
  for(let i=max(a,floor(view.y-R-7));i<min(b,view.y+R+7);i++){
   if(road===westPass&&abs(i-round(i/336)*336)<12)continue;
   const x=road(i),y=road(i+1),d=hypot(y-x,1);
   for(const u of [-5.79,0,5.79])if(u||i%8<4&&i%8>=0||i%8< -4)line(x+d*u,i,y+d*u,i+1,u?.12:.17,u?'#e4edf49e':'#ffdf96d4')
  }
 }
 g.restore()
}
const gates90=[];
for(const s of [-1,1])for(const u of [-840,-672,-420,-336,0,336,420,672,840]){
 for(const h of [0,1]){
  if(h&&abs(u)===420||!h&&(abs(u)===336||u===0&&s<0))continue;
  const x=h?848*s:u,y=h?u:848*s;
  gates90.push({x,y,h});addSolid(x,y,h?.31:13.6,h?13.6:.31)
 }
}
function gate90(o){
 const p=front83(o.x,o.y,o.h).pt;
 box8(0,0,.99,13.7,.156,.208,'#f5faff',0,p);
 for(let n=-6;n<=6;n++)box8(n,0,.985,.5,.167,.22,'#cd342e',0,p);
 for(const s of [-1,1]){
  box8(6.52*s,0,0,.55,.69,1.46,'#db8733',0,p,'#dae5ed');
  box8(6.52*s,0,1.47,.24,.25,.23,'#ff4829',3,p)
 }
 box8(0,0,.64,1.44,.244,1.36,'#da352b',0,p);
 box8(0,0,1.18,1.14,.264,.245,'#fffaff',3,p)
}
const wildlife90=[];
for(const [x,y,j] of [[-409,-833,1],[-407,-834,0],[11,52,0],[-13,-31,1],[-378,214,1],[-541,-550,0],[173,-524,1],[42,196,2],[103,49,2],[148,62,2],[-231,624,0],[-246,680,1],[295,-104,0]]){
 for(let k=0;k<(j===2?4:2);k++)wildlife90.push({x:x+k*1.1,y:y+k*1.4,j,k})
}
for(let y=-613;y<664;y+=73)wildlife90.push({x:westPass(y)+9,y,j:abs(y)%2,k:1});
function wildlifeMesh90(o){
 const {x,y,j,k}=o,t=seconds*(j===1?.71:.39)+x+k;
 const a=x+sin(t)*(j===2?1.84:2.86),b=y+cos(t*2)*.79,s=cos(t)>0?1:-1;
 if(j!==2)foot10(a,b,s>0?1:3,true);const h=j===1?.217*max(0,sin(t*8)):0;
 const col=['#c36223','#e4ecfc','#76513a'][j],p=(u,v,w)=>[a+s*u,b+v,w+h];
 const orb=(u,v,w,l,d,r,c)=>orb90(...p(u,v,w),l,d,r,c,6);
 if(j===2){
  orb(0,0,.16,.37,.186,.168,col);orb(.235,0,.42,.141,.129,.135,'#194d42');
  orb(.391,0,.412,.092,.057,.032,'#ffb642');return
 }
 const l=j===1?.29:.48,z=j===1?.236:.427;
 orb(0,0,z,l,.18,.197,col);orb(l,0,z+.177,.194,.164,.186,col);
 for(let d of [-1,1]){
  rod90(p(l,d*.073,z+.29),p(l-(j?.14:.05),d*.106,z+(j?.658:.499)),.058,col,0,.024);
  for(let n of [-1,1])rod90(p(l*.63*n,.093*d,z),p(l*.64*n+sin(t*12)*.1*n*d,.103*d,.042),.044,'#463635')
 }
 orb(l+.187,0,z+.147,.061,.063,.049,'#151921');
 if(!j){rod90(p(-.34,0,z),p(-1.07,.146*sin(t*4),z+.11),.116,col,0,.086);orb(-1.07,.146*sin(t*4),z+.11,.132,.093,.083,'#eee4d6')}
 else orb(-.29,0,z+.04,.099,.098,.094,'#ffffff')
}
function outside90(){
 for(const o of gates90)if(visible(o.x,o.y,10)){
  if(project8)gate90(o);else solid90(()=>gate90(o))
 }
 for(const o of wildlife90)if(visible(o.x,o.y,5)){
  if(project8)wildlifeMesh90(o);else solid90(()=>wildlifeMesh90(o))
 }
 ships90()
}
function cloudDrift90(){
 if(horizon81()||inTunnel6()||garage7(pos.x,pos.y))return;
 const c=makeCloud81(),w=sh*1.76,u=(air8.travel*.027-view.x*.003)*w;
 g.save();g.resetTransform();
 for(const s of [0,1]){
  g.globalAlpha=(.26+.2*air8.fog)*(s?.71:1);
  const x=u*(s?.51:1)+s*w*.49;
  for(let v=(x%w+w)%w-w;v<sw;v+=w)g.drawImage(sky.twilight>.46?c.gold:sky.sun>.35?c.day:c.night,v,sh*(s?.69:-.55)+sh*.057*sin(seconds*.21),w,sh*.91)
 }
 g.restore()
}
