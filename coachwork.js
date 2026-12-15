'use strict';
// Detailed mesh for the selected vehicle. The atlas margin beside the trees
// holds one replaceable plate. Update that rectangle only on a garage change.
let plateImage82,plateText82;
function number82(){
 const text=fleet[model].plate;
 if(!plateImage82||plateText82!==text){
  plateText82=text;
  plateImage82=surface(128,40,c=>{
   c.fillStyle='#192334';c.fillRect(0,0,128,40);
   c.fillStyle='#e3e7df';c.fillRect(3,3,122,34);
   c.fillStyle='#0c1523';c.font='bold 26px Arial';c.textAlign='center';
   c.fillText(text,64,30,116)
  })
 }
 return plateImage82
}
function rim82(point,side,y,r,width,f,roll){
 const turn=y<0?pos.steer*.44:0,camber=[0,.07,.157][f.camber]||0;
 const co=cos(turn),si=sin(turn),b=cos(camber),t=sin(camber);
 const at=(u,v,k)=>{
  const x=side*(width+b*k-v*t);
  return point(x*co-u*si+side*width*(1-co),y+u*co+(x-side*width)*si,r+v*b+k*t)
 };
 const n=quality?22:14,p=(a,rad,k)=>at(rad*r*cos(a),rad*r*sin(a),k);
 const chrome=['#b9c9d8','#eff7ff','#b98b48','#41485a'][f.wheels]||'#b9c9d8';
 const band=(a,h,r1,k1,r2,k2,c,m=0)=>{
  const arr=[p(a,r1,k1),p(h,r1,k1),p(h,r2,k2),p(a,r2,k2)];
  if(side<0)arr.reverse();
  face8(...arr,c,m)
 };
 for(let i=0;i<n;i++){
  const a=i*TAU/n,h=(i+1)*TAU/n;
  band(a,h,1,-.136,1,.083,'#141a23');
  band(a,h,1,.083,.92,.123,'#232a33');
  band(a,h,.92,.123,.762,.127,'#11161d');
  band(a,h,.762,.128,.691,.131,chrome,1);
  band(a,h,.691,.115,.59,.096,'#18212e');
  band(a,h,.59,.096,0,.097,'#555f72');
  band(a,h,.17,.14,0,.15,'#2b3544',1)
 }
 // The brake caliper stays still while the disc and the split spokes rotate.
 face8(at(-.199,-.082,.102),at(-.131,-.082,.102),at(-.131,.082,.102),at(-.199,.082,.102),'#c03824');
 const spokes=model===5?12:f.wheels===2?6:8;
 for(let j=0;j<spokes;j++){
  const a=j*TAU/spokes+roll;
  band(a,a+.102,.69,.135,.11,.142,chrome,1);
  if(quality)face8(p(a+.219,.68,.131),p(a+.286,.67,.133),p(a+.11,.23,.139),p(a+.036,.23,.14),chrome,1)
 }
}
// Roof and glazing use cross sections rather than stacked cuboids.
// The pickup ends its cab early. The estate carries the roof to the tail.
const profiles82=[
 // half-length, half-width, shoulder, roof, windscreen, roof start/end, glass end, wheel
 [2.35,.96,.93,1.42,-1.07,-.41,.84,1.56,.37],
 [2.17,.98,.85,1.25,-1.23,-.52,.52,1.69,.363],
 [2.42,.97,.96,1.52,-1.09,-.46,1.67,2.19,.379],
 [2.44,1.024,1.15,1.82,-1.09,-.64,1.73,2.22,.432],
 [2.58,1.058,1.13,1.75,-1.13,-.65,.29,.51,.435],
 [2.34,1.012,.91,1.355,-1.09,-.424,.699,1.56,.373],
 [2.019,.923,.952,1.47,-1.14,-.592,1.19,1.78,.344],
 [2.549,1.007,.984,1.398,-1.24,-.376,.776,1.962,.39],
 [2.423,1.061,1.197,1.98,-1.092,-.923,1.934,2.245,.456],
 [2.297,1.075,.827,1.174,-1.533,-.528,.363,1.139,.354],
 [2.614,1.01,1.003,1.878,-1.77,-1.04,2.127,2.427,.389],
 [2.478,1.038,.947,1.341,-.895,-.415,.77,1.472,.387]
];
const trafficTrim82={kit:0,glass:1,spoiler:0};
function coach82(point,i,paint,f,lights,brake,blinkOn,c){
 const hero=c===pos;
 const [L,width,T,H,nose,a,b,back,r]=profiles82[i];
 const sport=i===5,coupe=sport||[1,6,7,9,11].includes(i),tall=[3,4,8,10].includes(i),wagon=[2,3,8,10].includes(i);
 const B=width+(f.kit===2?.059:0),axle=L*.614,arch=r+.084;
 const dark='#111924',rubber='#0b1019',steel='#bbc7d1',trim='#364252',blue='#123c91';
 const glass=['#1b2b45','#131f32','#080f1c'][f.glass],glassMode=f.glass===2?1:2;
 const q=(p0,p1,p2,p3,c,m=1)=>face8(point(...p0),point(...p1),point(...p2),point(...p3),c,m);
 const box=(x,y,z,w,l,h,c,m=0)=>box8(x,y,z,w,l,h,c,m,point);
 const shade=(color,k)=>rgb8(color).map(v=>v*k);
 const low=shade(paint,.66),high=shade(paint,1.09);
 const top=(y)=>T-.045*(y/L)**2-.085*max(0,(-y-1.6)/(L-1.6))+.032*max(0,y/L);
 const breadth=y=>B-.13*(abs(y)/L)**9+.047*exp(-(((abs(y)-axle)/.43)**2));
 const Y=[-L,-L+.105,-L+.265];
 for(const sign of [-1,1]){
  for(let n=0;n<=8;n++)Y.push(sign*axle-arch*cos(n*PI/8));
  if(sign===-1)Y.push(-.64,0,.61)
 }
 Y.push(L-.27,L-.094,L);
 Y.sort((a,b)=>a-b);
 const endZ=tall?.25:.156;
 for(const side of [-1,1]){
  let last;
  const panel=(p,l,m,r,col,mat=1)=>side>0?q(p,l,m,r,col,mat):q(l,p,r,m,col,mat);
  for(const y of Y){
   const d=abs(abs(y)-axle),w=breadth(y),z=top(y);
   const inner=d<=arch+.001?r+Math.sqrt(max(0,arch*arch-d*d)):endZ;
   const lip=min(z-.017,inner+.054),crease=max(z-.132,lip);
   const x=side*w,edge=side*(w-.094),crown=side*(w-.265);
   const row=[[x*.98,y,inner],[x,y,lip],[x,y,crease],[x*.985,y,z-.049],[edge,y,z],[crown,y,z+.016],[side*(sport?.36:0),y,z+.034]];
   if(last){
    const livery=sport&&abs(y+axle)<.63;
    const bands=[f.kit?dark:low,paint,high,livery?blue:paint,high,paint];
    for(let k=0;k<6;k++){
     if(row[k][2]===row[k+1][2]&&last[k][2]===last[k+1][2])continue;
     panel(last[k],row[k],row[k+1],last[k+1],bands[k])
    }
    if(sport)panel(last[6],row[6],[0,y,z+.039],[0,last[6][1],last[6][2]+.005],y<=nose+.1||y>back?blue:paint)
   }
   last=row
  }
  for(const axleY of [-axle,axle]){
   for(let j=0;j<10;j++){
    const p=(n,scale,inset)=>{
     const k=n*PI/10,y=axleY-arch*scale*cos(k);
     return [side*(breadth(y)+inset),y,r+arch*scale*sin(k)]
    };
    // A recessed inner liner closes the arch even at full suspension travel.
    const inset=side*(B-.257);
    panel(p(j,1,-.17),p(j+1,1,-.17),[inset,p(j+1,1,0)[1],.17],[inset,p(j,1,0)[1],.17],rubber,0);
    panel(p(j,1,-.17),p(j+1,1,-.17),p(j+1,1,.003),p(j,1,.003),rubber,0);
    panel(p(j,1,.002),p(j+1,1,.002),p(j+1,1.091,.011),p(j,1.091,.011),sport?blue:tall?trim:high)
   }
  }
  const sill=B*side,sidepoint=(y,z,d=.006)=>[side*(breadth(y)+d),y,z];
  const strip=(y0,y1,z0,z1,col,d)=>panel(sidepoint(y0,z0,d),sidepoint(y1,z0,d),sidepoint(y1,z1,d),sidepoint(y0,z1,d),col);
  box(sill*.985,0,endZ-.033,.095,2*(axle-arch),.113,f.kit?dark:low,1);
  strip(-.945,.94,T-.198,T-.175,trim);
  if(sport){
   panel(sidepoint(-1.04,.81,.013),sidepoint(.828,.797,.021),sidepoint(-.56,.249,.019),sidepoint(-.97,.248,.014),blue);
   panel(sidepoint(.75,.804,.024),sidepoint(.99,.823,.019),sidepoint(.658,.262,.015),sidepoint(-.215,.26,.017),blue);
   for(let n=0;n<5;n++){
    const y=-1.24-n*.109;
    box(side*.538,y,top(y)+.037,.241,.048,.019,dark)
   }
  }
  const frame=(y,z,w)=>[w*side,y,z],baseW=B-.095,roofW=B-(tall?.183:.235);
  const win=(y,roof,h)=>frame(y+(roof-y)*h,T+.008+(H-T-.052)*h,baseW+(roofW-baseW)*h);
  const sideGlass=(u,v,roofU,roofV,h0,h1,c,m)=>panel(win(u,roofU,h0),win(v,roofV,h0),win(v,roofV,h1),win(u,roofU,h1),c,m);
  const post=coupe?.42:i===4?-.07:.105;
  sideGlass(nose,back,a,b,0,.095,high,1);
  sideGlass(nose,back,a,b,.89,1,paint,1);
  const pane=(u,v,l,r,c=glass,m=glassMode)=>sideGlass(u,v,l,r,.095,.89,c,m);
  pane(nose,nose+.099,a,a+.074,paint,1);
  if(hero&&!f.glass&&side===-1){
   sideGlass(nose+.099,post-.051,a+.074,post-.083,.095,.24,glass,glassMode)
  }else pane(nose+.099,post-.051,a+.074,post-.083);
  pane(post-.051,post+.03,post-.083,post+.021,dark,1);
  if(i===4)pane(post+.03,back,post+.021,b,paint,1);
  else{
   pane(post+.03,back-.28,post+.021,b-.19);
   pane(back-.28,back, b-.19,b,paint,1)
  }
  const tw=roofW*side;
  for(const [u,v] of [[a,a+.123],[a+.123,b-.143],[b-.143,b]]){
   const roof=(y,o)=>[tw*o,y,H+.032-.076*o*o-(y===a||y===b?.032*(1-o):0)];
   for(const [l,k] of [[0,.61],[.61,.91],[.91,1]])panel(roof(u,k),roof(v,k),roof(v,l),roof(u,l),sport&&l===0?blue:paint)
  }
  if(wagon)box(side*(roofW-.12),(a+b)*.5,H+.008,.043,b-a-.25,.054,steel,1);
  for(const y of coupe?[.27]:[-.17,.81]){
   if(i===4&&y>0)continue;
   box(side*(breadth(y)+.008),y,T-.111,.036,.201,.039,steel,1);
   strip(y+.127,y+.143,.29,T-.118,shade(paint,.46),.016)
  }
  box(side*(B-.025),nose+.285,T+.062,.254,.082,.079,dark);
  box(side*(B+.087),nose+.302,T+.104,.202,.152,.108,paint,1);
  box(side*(B+.092),nose+.384,T+.121,.16,.01,.068,glass,2);
 }
 // A dark floor keeps the body opaque when seen from its reflection.
 box(0,0,endZ+.01,(B-.21)*2,L*1.88,.078,rubber);
 const w=B-.095,U=B-(tall?.183:.235);
 for(const sign of [-1,1]){
  const front=sign<0,root=front?nose:back,end=front?a:b;
  const wind=(t,s)=>[s*(w+(U-w)*t),root+(end-root)*t+.051*sign*(1-s*s),T+.008+(H-T-.052)*t+.044*(1-s*s)];
  for(const [l,h] of [[0,.072],[.072,.933],[.933,1]]){
   for(const [s,t] of [[-1,-.94],[-.94,-.48],[-.48,0],[0,.48],[.48,.94],[.94,1]]){
    const pillar=abs(s+t)>1.8||l>.91;
    const mat=pillar?1:l===0?0:glassMode;
    const c=pillar?paint:l===0?rubber:glass;
    q(wind(l,front?s:t),wind(l,front?t:s),wind(h,front?t:s),wind(h,front?s:t),c,mat)
   }
  }
  if(front&&air8.rain>.37){
   const t=.55+.35*sin(seconds*6);
   for(const j of [-.47,.47]){
    const p=(h,u)=>{const a=wind(h,u);a[1]-=.027;a[2]+=.017;return a};
    q(p(.1,j-.12),p(.12,j-.095),p(t,j+.3-t*.36),p(t,j+.27-t*.36),rubber,0)
   }
  }
  const A=breadth(L),z=top(L*sign);
  const endPanel=(u,v,h,k,col,m=1,off=0)=>{
   const p=(x,z)=>[x,sign*(L+off),z];
   q(p(-sign*u,h),p(-sign*v,h),p(-sign*v,k),p(-sign*u,k),col,m)
  };
  endPanel(-A,A,endZ,z-.033,paint);
  endPanel(-A+.045,A-.045,z-.036,z+.015,high);
  endPanel(-A+.14,A-.14,z+.012,z+.034,paint);
  endPanel(-A,A,endZ,endZ+.107,trim,1,.006);
  endPanel(-A+.03,A-.03,endZ+.182,endZ+.202,low,1,.006);
  const lensZ=z-(front?.191:.232);
  for(const side of [-1,1]){
   const lit=blinkOn&&((hero?blink:c.blink)===2||(hero?blink:c.blink)===side);
   const stripe=(x1,x2,v,h,c,m=3,d=.034)=>endPanel(side*x1,side*x2,v,v+h,c,m,d);
   stripe(.362,A-.035,lensZ-.028,.185,rubber,0,.018);
   const bright=lights?(front?'#fff5dc':brake?'#ff3e1a':'#e51d22'):'#731d27';
   stripe(.393,A-.059,lensZ,.127,front?'#63758a':'#7e1221',0,.024);
   stripe(.399,A-.062,lensZ+.093,.038,bright);
   stripe(.394,.437,lensZ+.022,.091,bright);
   stripe(.434,A-.062,lensZ+.011,.031,bright);
   stripe(.46,.606,lensZ+.047,.037,front?'#b8e4ff':!front&&hero&&pos.speed<-.1?'#fff9de':'#86242f');
   stripe(A-.174,A-.056,lensZ+.05,.044,lit?'#ffae22':front?'#c3d6e8':'#a83225');
   if(front){
    for(const x of [.48,.649])stripe(x,x+.107,lensZ+.022,.082,bright,3,.04);
    stripe(.017,.315,lensZ-.042,.191,rubber,0,.018);
    for(let j=0;j<5;j++)stripe(.044+.054*j,.061+.054*j,lensZ-.018,.158,trim,1,.032);
    stripe(.565,A-.084,endZ+.085,.119,dark,0,.025)
   }else{
    stripe(.573,.764,endZ+.107,.036,'#c62225');
    const exhaust=(n,size,d)=>[side*.531+size*cos(n*PI/6),L+d,endZ+.08+size*sin(n*PI/6)];
    for(let j=0;j<12;j++){
     q(exhaust(j,.074,.102),exhaust(j+1,.074,.102),exhaust(j+1,.059,.11),exhaust(j,.059,.11),steel);
     q(exhaust(j,.059,.11),exhaust(j+1,.059,.11),exhaust(j+1,0,.068),exhaust(j,0,.068),rubber,0)
    }
   }
   if((cos(c.a+yaw)<0)===front){
    const lamp=lit?art.yellow:front?art.light:art.red;
    halo8.push([...point(side*.621,sign*(L+.032),lensZ+.081),lamp,front?1.52:brake?2.12:1.55,front?.68:brake?.84:.46])
   }
  }
  if(front){
   endPanel(-.5,.5,endZ+.018,endZ+.164,rubber,0,.017);
   box(0,-L-.011,endZ-.025,B*1.91,.123,.055,rubber)
  }
  const center=front?endZ+.243:lensZ-.033;
  const plate=(x,h)=>point(sign*x,sign*(L+.057),center+h);
  endPanel(-.305,.305,center-.093,center+.091,trim,0,.046);
  if(hero)face8(plate(-.28,.074),plate(.28,.074),plate(.28,-.074),plate(-.28,-.074),gray8,7,1922/2048,1026/2048,124/2048,36/2048);
  else endPanel(-.256,.256,center-.061,center+.061,steel,1,.057);
  endPanel(-.052,.052,z-.108,z-.032,dark,0,.036);
  endPanel(-.031,.031,z-.094,z-.049,steel,1,.042);
  if(!front&&brake)endPanel(-.227,.227,z-.032,z-.009,'#ff4328',3,.056)
 }
 trim90(point,i,B,c,paint,f,hero);
 if(i===0)box(0,.141,H+.034,1.016,.709,.011,glass,glassMode);
 if(i===4){
  box(0,1.49,T+.045,1.53,1.82,.028,dark);
  for(const s of [-1,1])box(s*.848,1.49,T,.098,1.94,.114,trim)
 }
 if(f.spoiler){
  const highWing=f.spoiler===2,h=T+(highWing?.357:.055);
  if(highWing)for(const s of [-1,1]){
   box(s*.595,L-.302,T-.02,.046,.16,.399,dark,1);
   box(s*.984,L-.303,h-.057,.037,.362,.158,dark,1)
  }
  box(0,L-.288,h,highWing?1.98:1.72,highWing?.253:.16,.05,highWing?dark:paint,1);
  box(0,L-.175,h+.039,highWing?1.94:1.7,.044,.023,trim,1)
 }
 if(c.park||hero&&settled>.14)frost90(point,i,hero?settled:parkSnow90(c));
 if(!hero){
  for(const s of [-1,1])for(const k of [-1,1])wheel8(point,s*(B-.064),k*axle,r,r,0,steel,false,seconds*(c.v||0));
  return
 }
 const ca=cos(pos.a),sa=sin(pos.a);
 const axlePoint=previewing90?point:(x,y,z)=>[pos.x+ca*x-sa*y,pos.y+sa*x+ca*y,z];
 for(const s of [-1,1])for(const k of [-1,1])rim82(axlePoint,s,k*axle,r,B-.072,f,pos.wheel82||0)
}
