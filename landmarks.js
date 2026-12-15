'use strict';
function drawProvince(){
 if(max(abs(view.x),abs(view.y))+R<403)return;
 for(const {x,y,u,v,horizontal:h,length} of arteries){
  if(view.x+R+12<x||view.y+R+12<y||view.x-R-12>u||view.y-R-12>v)continue;
  const offset=h?view.x-x:view.y-y;
  local(x,y,h?-PI/2:0);
  for(let n=max(0,floor((offset-R-22)/22))*22;n<min(length,offset+R+22);n+=22){
   g.drawImage(art.road,-9,n-.09,18,min(22,length-n)+.18);
   for(let s of [-1,1])sprite(art.ridge,s*6.92,n+10,1.42,20,.78)
  }
 }
 if(view.x-R<-670&&abs(view.y)<680+R){
  for(let y=max(-672,floor(view.y-R-6));y<min(view.y+R+6,672);y++){
   const x=westPass(y),dx=westPass(y+1)-x;
   base();g.transform(hypot(dx,1),0,dx,1,x,y);
   g.drawImage(art.road,0,(y+682)%22*art.road.height/22,art.road.width,art.road.height/22,-9,-.06,18,1.13);
   if(abs(y%336)>14&&abs(y%336)<322&&abs(y)<656){
    const len=12+sin(y*.17);
    box(-9-len,-.1,len,1.2,'#192539');
    box(-10.9,-.08,1.2,1.16,'#3b4958');
    for(let n=0;n<10;n++)box(-10.2-n,-.08,.93,1.16,'rgba(118,149,173,'+((10-n)*(.035+.021*sin(y*.62+n*.19)))+')');
    box(-9.46,-.08,.68,1.16,'#c7e1fb');
   }
   if(y%5===0){box(-8,-.4,1,1,'#e3f0ff');box(7,-.4,1,1,'#f3bf98')}
  }
 }
 base();
 for(const [x,y] of junctions)if(visible(x,y,13))g.drawImage(art.cross,x-9,y-9,18,18);
 if(near(470,-350,28)){box(441,-371,58,32,'#8294a8');for(let i=0;i<6;i++)box(479+i*3,-358,.1,8,'#e8d999')}
 if(near(284,615,156)){
  box(149,623,269,22,'#54617a');box(246,644,89,3,'#798096');
  for(let i=0;i<33;i++){box(152+i*8,634,4,.43,'#eaf6ff');for(let y of [623,645])disc(152+i*8,y,.4,'white')}
 }
 if(abs(view.x-railX)<R+6){
  const y0=floor(view.y-R-12);
  box(railX-2,y0,4,R*2+24,'#4c515f');
  for(let y=y0;y<view.y+R+12;y++)box(railX-1.6,y,3.2,.32,'#27212a');
  for(let i of [-1,1])box(railX+i*.86,y0,.16,R*2+24,'#eef5ff')
 }
 localTrees(view.x,view.y,R+18,o=>{if(visible(o.x,o.y,8))sprite(art.shadow,o.x,o.y,9,10,.75)});
 for(let b of outposts)if(visible(b.x,b.y,40))sprite(art.shadow,b.x,b.y,b.w*1.52,b.d*1.48,.9)
}
// Orthographic projection of a vertical wall with its own local metre coordinates.
function wall(x,y,z,dx,dy){
 const s=project8?scale8(x,y,z):sc;
 g.setTransform(s*(dx*cs-dy*ss),s*(project8?eye8.p:pitch)*(dx*ss+dy*cs),0,s*(project8?eye8.l:lift),X(x,y,z),Y(x,y,z))
}
function prism(x,y,w,d,h,side,top,z=0){
 wall(x+Math.sign(ss)*w/2,y,z+h,0,1);box(-d/2,0,d,h,side);
 wall(x,y+Math.sign(cs)*d/2,z+h,1,0);box(-w/2,0,w,h,side);box(-w/2,0,w,h,'#00091d36');
 local(x,y,0,z+h);box(-w/2,-d/2,w,d,top)
}
function smoke(x,y,z){
 for(let k=0;k<8;k++){
  const t=(seconds*.29+k/8+abs(x))%1;
  flat(x+t*(3+storm*6),y+sin(t*5+x)*.44,z+t*4);
  sprite(art.puff,0,0,.7+4*t,1+3*t,.24*(1-t))
 }
}
function drawBlock(o,alpha){
 const {x,y,w,d,kind}=o;
 const normal=o.t===2,h=homeHeight(o);
 if(normal&&(o.design>=2||abs(yaw-.754)>.001||sky.sun>.025)){drawHome(o,alpha);return}
 if(kind==='mill'||kind==='depot')return industrial6(o,alpha);
 const hut=kind==='hut',tower=kind==='tower',fuel=kind==='fuel',glass=tower||kind==='terminal'||kind==='control';
 if(kind==='play'){
  local(x,y);disc(0,0,6,'#465265');
  for(let i of [-3,0,3])strut(x+i,y,0,x+i,y,3,.17,'#e9b65a');
  strut(x-3,y,3,x+3,y,3,.18,'#8dc6ef');
  for(let i of [-1.5,1.5]){
   for(let k of [-.47,.47])strut(x+i+k,y,3,x+i+k,y,.8,.05,'#838895');
   local(x+i,y,0,.8);box(-.65,-.34,1.3,.68,'#b55a42')
  }return
 }
 const front=normal&&abs(yaw-.754)<.001;
 if(front){
  flat(x,y,7);sprite(art['block'+kind],0,0,38,38,alpha);
  if(alpha>.85)shop(o)
 }else if(fuel){
  for(let s of [-1,1]){
   prism(x+s*5,y,1,1.4,3.6,'#acb8ca','#ddd');
   prism(x+s*5,y+1,1.4,.85,1.9,'#b7492f','#eee')
  }
  g.save();if(near7(x,y,11))g.globalAlpha=.16;prism(x,y,w,d,.65,'#ed7241','#95b3d2',3.65);g.restore();
  local(x,y);g.globalCompositeOperation='lighter';sprite(art.warm,0,0,31,20,.46);g.globalCompositeOperation='source-over';return
 }else{
  g.globalAlpha=alpha;
  prism(x,y,w,d,h,glass?'#12243e':hut?'#4b322b':'#354562','#617692');
  for(const s of [0,1]){
   const len=s?w:d;
   if(s)wall(x,y+Math.sign(cs)*d*.5,h,1,0);
   else wall(x+Math.sign(ss)*w*.5,y,h,0,1);
   if(normal)g.drawImage(art['wall'+kind],-len/2,0,len,h);
   else{
    if(hut)for(let y=0;y<h;y+=.31){
     box(-len*.5,y,len,.07,'#261e22');box(-len*.5,y+.07,len,.04,'#96654f')
    }
    const rows=max(1,floor(h/3)),cols=floor(len/(glass?1.95:3.1));
    for(let i=0;i<rows;i++){
     if(glass)box(-len*.5,i*h/rows,len,.1,'#5885a3');
     for(let q=0;q<cols;q++){
      const on=sin(x+y+q*65+i*137+s*82+(q===1&&i===0?floor((seconds+abs(x))/12):0))>1-.82*sky.windows,wi=len/cols*(glass?.87:.5),z=i*h/rows+.7;
      const xx=-len*.5+(q+.5)*len/cols-wi*.5;
      box(xx,z,wi,glass?1.95:1.55,on?(tower&&q%3?'#7db8ec':'#ffce87'):'#0b172b');
      box(xx+wi*.55,z,.075,1.6,'#203048')
     }
    }
   }
  }
  if(hut)cottageRoof(x,y,h);
  else{
   local(x,y,0,h);g.drawImage(art['roof'+(normal?kind:3)],-w/2,-d/2,w,d);
   if(kind==='cafe'||kind==='terminal'){
    flat(x,y+Math.sign(cs)*d/2,h-.55);
    g.font='bold .83px Arial';g.textAlign='center';g.fillStyle='#ffdaa3';g.fillText(kind==='cafe'?'КАФЕ   •   24 ЧАСА':'ТЕРМИНАЛ   А',0,0)
   }
  }
  if(tower)for(let k of [-1,1]){
   strut(x+k*w*.5,y+d*.5,0,x+k*w*.5,y+d*.5,h,.136,'#81ceff');
   flat(x+k*w*.5,y+d*.5,h);disc(0,0,.12,'#fc392e')
  }
  g.globalAlpha=1
 }
 if(alpha<.8)return;
 if(hut||normal&&abs(x+y)%3<1)smoke(x+2,y,h+(hut?3.4:1.6));
 if(!hut&&!tower&&h>8){
  const idx=sin(x*15+y*31+floor((seconds+abs(x)) /9));
  if(idx>.05){
   flat(x+Math.sign(ss)*w*.502,y-2,h*.54);g.globalCompositeOperation='lighter';
   sprite(art.warm,0,0,3.5,2.4,.27);sprite(art.yellow,0,0,1.38,1.28,.6);g.globalCompositeOperation='source-over'
  }
 }
}
function cottageRoof(x,y,h){
 const ridge=h+2.6;
 const poly=(ps,col)=>{
  g.resetTransform();g.fillStyle=col;g.beginPath();for(let [u,v,z] of ps)g.lineTo(X(x+u,y+v),Y(x+u,y+v,z));g.closePath();g.fill()
 };
 let v=5*Math.sign(cs);
 poly([[-5,v,h],[5,v,h],[0,v,ridge]],'#53392d');
 for(let s of [-1,1]){
  const q=s*5.45;
  poly([[0,-5.5,ridge],[0,5.5,ridge],[q,5.5,h],[q,-5.5,h]],s>0?'#697f9f':'#a0b6d2');
  strut(x+q,y-5.5,h,x+q,y+5.5,h,.2,'#c4d6e5');
  for(let i=-5;i<6;i++)strut(x,y+i,ridge,x+q,y+i,h,.046,'#8198b7')
 }
 prism(x+2,y,.79,.78,1.95,'#4a2922','#dce7ed',h+1.45)
}
function barriers(){
 const cy=trainY();
 if(abs(view.x-railX)>R+60)return;
 for(let r of railStops)if(abs(view.y-r)<R+18){
  const state=railPhase(r);
  for(let k of [-1,1]){
   const x=railX+k*7,y=r+k*6.2;
   strut(x,y,0,x,y,3,.17,'#a5bacd');
   const span=state.lift*PI*.5;
   for(let i=0;i<10;i++){
    strut(x,y-k*i*.63*sin(span),1.3+i*.63*cos(span),x,y-k*(i+1)*.63*sin(span),1.3+(i+1)*.63*cos(span),.17,i%2?'#ee432b':'#f3f6ff')
   }
   flat(x,y,2.84);box(-.52,-.23,1.04,.53,'#101722');
   for(let j of [-1,1]){
    const red=state.closed&&sin(seconds*9)*j>0;
    disc(j*.26,0,.164,red?'#ff5743':'#441e29');
    if(red){g.globalCompositeOperation='lighter';sprite(art.red,j*.26,0,3,3,.98);g.globalCompositeOperation='source-over'}
   }
  }
 }
 for(let k=0;k<7;k++){
  const y=cy-k*14;
  if(!visible(railX,y,18))continue;
  local(railX,y);sprite(art.shade,0,.4,4.7,15,.93);
  vehicleFrame(k?art.carriage:art.engine,railX,y,PI,17,1.58);
  if(!k){local(railX,y);g.globalCompositeOperation='lighter';sprite(art.light,0,9,6,9,.9);g.globalCompositeOperation='source-over'}
 }
}
function airport(){
 if(!near(296,604,170))return;
 for(let i=0;i<33;i++)for(let y of [623,645]){
  if(!visible(152+i*8,y,5))continue;
  flat(152+i*8,y);g.globalCompositeOperation='lighter';sprite(art.blue,0,0,3,3,.7);
  g.globalCompositeOperation='source-over';disc(0,0,.16,'#d7faff')
 }
 const f=((seconds+flightOffset)%27)/27,x=137+f*f*370,z=1+max(0,f-.68)**2*360;
 local(x,634,PI/2);sprite(art.shadow,0,0,16,24,.7);
 vehicleFrame(art.jet,x,634,PI/2,30,1.55+z-1);
 local(x,634,PI/2,z+1);
 g.globalCompositeOperation='lighter';sprite(art.light,0,-12.7,4,4,.83);
 if(sin(seconds*5)>.68)sprite(art.red,0,6,6,6,.98);
 for(let k of [-1,1])sprite(k>0?art.green:art.red,k*12.89,4.12,2.1,2.1,.98);
 g.globalCompositeOperation='source-over'
}
function vehicleFrame(atlas,x,y,a,w,offset){
 const frame=(round((a+yaw)*64/TAU)%64+64)%64,n=atlas.width/8;
 flat(x,y);g.drawImage(atlas,frame%8*n,floor(frame/8)*n,n,n,-w/2,-w/2-offset,w,w)
}
function board(x,y,label){
 if(!visible(x,y,13))return;
 strut(x,y,0,x,y,4.1,.19,'#384767');flat(x,y,4);
 box(-3.52,-1,7.04,2.28,'#a3ccdd');box(-3.46,-.94,6.92,2.16,'#203a57');
 g.fillStyle='#fff0c7';g.font='600 .76px Arial';g.textAlign='center';g.fillText(label,0,.39);
 g.globalCompositeOperation='lighter';sprite(art.blue,0,0,11,5,.22);g.globalCompositeOperation='source-over'
}
