'use strict';
// Orthographic E46 coupe, built in metres and cached at the game's 100 headings.
function gtr7(ctx,angle,f){
 const c=cos(angle),s=sin(angle),silver='#b8c5d6',blue=['#174399','#b2223e','#597490','#27303c','#cb8126','#197068','#692e78'][f.paint];
 const glass=['#1b3049','#102139','#071425'][f.glass],dark='#0b101d';
 ctx.save();ctx.translate(160,160);ctx.scale(50,50);
 const pt=([x,y,z])=>[c*x-s*y,(s*x+c*y)*pitch-(z-.6)*lift];
 function poly(col,...points){
  ctx.beginPath();points.map(pt).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=.009;ctx.stroke()
 }
 function ln(col,w,...points){
  ctx.beginPath();points.map(pt).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
 }
 function face(y,x1,x2,z1,z2,col){poly(col,[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2])}
 const flip=c<0,front=flip?-1:1;
 face(front*2.32,-1,1,.13,.86,flip?'#91a1b7':'#6a7c93');
 face(front*2.34,-1.06,1.06,.1,.18,dark);face(front*2.34,-1.03,1.03,.18,.26,silver);
 if(flip){
  face(-2.35,-.52,.52,.27,.5,dark);
  for(const d of [-1,1]){
   face(-2.35,.61*d,.89*d,.29,.48,dark);face(-2.35,.03*d,.32*d,.58,.82,dark);
   for(let j=0;j<6;j++)face(-2.36,d*(.06+j*.044),d*(.07+j*.044),.61,.8,'#465064');
   face(-2.35,.37*d,.95*d,.58,.8,'#182435');
   for(const x of [.5,.74])face(-2.36,(x-.08)*d,(x+.08)*d,.63,.77,'#c7eaff')
  }
 }else{
  for(const d of [-1,1])face(2.35,.54*d,.98*d,.55,.81,'#e33235');
  face(2.35,-.4,.4,.48,.68,'#dae3eb')
 }
 const d=s>=0?1:-1;
 function side(col,...p){poly(col,...p.map(([y,z,x=1.006])=>[d*x,y,z]))}
 side('#92a4bc',[-2.32,.16],[2.32,.16],[2.32,.88],[-2.32,.86]);
 side(blue,[-2.21,.86],[1.21,.94],[-.61,.21],[-2.21,.21]);
 side(blue,[1.34,.92],[2.32,.9],[2.32,.18],[.81,.18],[-.24,.24]);
 for(const y of [-1.25,1.27])ln('#eef6ff',.026,[d,y,.92],[d,y-.88,.2]);
 for(let j=0;j<4;j++)ln('#202d40',.026,[d,-1.04,.63+j*.054],[d,-.73,.63+j*.054]);
 ln('#15283c',.033,[d,-1.2,.19],[d,1.22,.19]);
 for(const y of [-1.51,1.49]){
  const ring=(r,k)=>[d*1.065,y+r*cos(k),.437+r*sin(k)];
  for(let i=0;i<20;i++){
   const k=i*PI/20,j=k+PI/20;
   poly(blue,ring(.49,k),ring(.57,k),ring(.57,j),ring(.49,j))
  }
  for(const [r,col] of [[.476,dark],[.368,'#dde4ea'],[.33,'#202938'],[.09,'#8796aa']])
   poly(col,...Array.from({length:32},(_,i)=>ring(r,i*TAU/32)));
  for(let k=0;k<20;k++)ln('#c0c9d6',.026,ring(.08,k*PI/10),ring(.34,k*PI/10))
 }
 const band=(y,z,w,v,h,u,col)=>poly(col,[-w,y,z],[w,y,z],[u,v,h],[-u,v,h]);
 band(-2.32,.86,1,-.85,.99,1.02,silver);band(-2.32,.87,.34,-.85,1,.48,blue);
 band(1.34,.97,1.03,2.32,.87,1,blue);
 for(const q of [-1,1]){
  poly(blue,[q*.97,-2.32,.87],[q*1.06,-2.19,.88],[q*1.07,-.82,1],[q*.81,-.86,1]);
  for(let i=0;i<5;i++)ln('#243140',.049,[q*.49,-1.57+i*.1,.947+i*.009],[q*.74,-1.55+i*.1,.948+i*.009]);
  ln('#ecf2ff',.029,[q*.37,-2.26,.89],[q*.48,-.85,1]);
  ln('#d2dfef',.064,[q*.96,-.85,1],[q*.76,-.24,1.47],[q*.76,.82,1.47],[q*.98,1.45,.95])
 }
 side(glass,[-.82,.97,.98],[-.22,1.45,.76],[.8,1.45,.76],[1.41,.97,.98]);
 ln(silver,.048,[d*.77,.47,1.46],[d,.51,.95]);
 ln('#859eb9',.04,[d*.77,.74,1.42],[d*.94,-.24,1.01]);
 ln(silver,.12,[d*.94,-.64,1],[d*1.18,-.67,1.04]);
 if(flip){
  band(-.84,1,.94,-.21,1.46,.75,glass);
  for(const k of [-1,1])ln('#7695b1',.04,[k*.72,-.8,1.03],[k*.43,-.24,1.45])
 }else{
  band(.81,1.46,.75,1.43,.97,.96,glass);
  for(const k of [-1,1])ln('#8a9eb9',.047,[k*.62,.84,1.43],[-k*.69,1.38,1.02])
 }
 band(-.23,1.47,.76,.83,1.47,.76,silver);band(-.23,1.48,.5,.83,1.48,.52,blue);
 ln('#eef6ff',.041,[-.73,-.22,1.49],[.74,-.22,1.49]);
 if(f.spoiler===2){
  for(const q of [-1,1])ln('#171d27',.07,[q*.69,2,.92],[q*.69,2.09,1.53]);
  band(1.94,1.53,1.12,2.26,1.51,1.12,'#121e30');ln('#5474a0',.037,[-1.12,2.26,1.51],[1.12,2.26,1.51])
 }
 // Frosted silver reflections on the clear coat.
 ctx.globalCompositeOperation='source-atop';
 const gloss=ctx.createLinearGradient(-1.6,-1.7,1.52,1.25);
 for(const [t,col] of [[0,'#00071c55'],[.21,'#d7eaff28'],[.35,'#08153931'],[.47,'#ffffff27'],[.64,'#04122244'],[.89,'#a1c9fe23'],[1,'#00000b52']])gloss.addColorStop(t,col);
 ctx.fillStyle=gloss;ctx.fillRect(-3,-3,6,6);
 ctx.restore()
}
