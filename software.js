'use strict';
// WebGL-free renderer. Consume the same model vertices, triangle winding,
// camera frustum, material atlas and simulation as the hardware path.
let cpu8=false;
function raster8(){
 const frame=document.createElement('canvas'),out=frame.getContext('2d',{alpha:true});
 const atlas=atlas8(),tex=atlas.getContext('2d').getImageData(0,0,2048,2048).data;
 atlas.width=atlas.height=1;
 const retail=streetAtlas83().getContext('2d').getImageData(0,0,2048,1024).data;
 let depth,pixels,plate=number82(),mirrorPixels,mirrorDepth;
 const channel=v=>v<0?0:v>255?255:v|0;
 const vec=new Float64Array(15);
 return (active,terrain)=>{
  if(plate!==number82()){
   plate=number82();
   const label=plate.getContext('2d').getImageData(0,0,128,40).data;
   for(let row=0;row<40;row++)tex.set(label.subarray(row*512,row*512+512),((row+1024)*2048+1920)*4)
  }
  const scale=min(1,Math.sqrt([225000,420000,655000][quality]/(sw*sh)));
  const W=round(sw*scale),H=round(sh*scale);
  if(!pixels||W!==frame.width||H!==frame.height){
   frame.width=W;frame.height=H;pixels=out.createImageData(W,H);depth=new Float32Array(W*H)
  }
  const bytes=pixels.data,packed=new Uint32Array(bytes.buffer);
  const {p,l,d}=eye8,cx=eye8.cx*scale,cy=eye8.cy*scale,S=sc*scale;
  const [width,height,mid]=terrain,A=terrain8.width,B=terrain8.height;
  const road=terrain8.getContext('2d').getImageData(0,0,A,B).data;
  const colors=new Uint32Array(road.buffer);
  const day=sky.sun,night=sky.night,low=horizon81();
  // A horizontal row on the road has constant depth. Solve its perspective
  // once and interpolate the two texture axes with small integer weights.
  for(let row=0;row<H;row++){
   const off=row*W,along=(row+.5-cy)/(S*p);
   const inv=1+along*l/d,w=1/inv;
   if(low&&inv<1/5.08){depth.fill(0,off,off+W);continue}
   const v=clamp(((along*w-mid)/height+.5)*B-.5,0,B-1.001),base=(v|0)*A;
   const f=((v-(v|0))*256)|0,step=w*A/(S*width);
   let u=A*.5+(.5-cx)*step-.5;
   depth.fill(inv-.0001,off,off+W);
   for(let x=0;x<W;x++,u+=step){
    const t=u<0?0:u>A-1.001?A-1.001:u;
    const k=base+(t|0),h=((t-(t|0))*256)|0;
    const a=colors[k],b=colors[k+1],c=colors[k+A],e=colors[k+A+1];
    const rb0=(((a&0xff00ff)*(256-h)+(b&0xff00ff)*h)>>>8)&0xff00ff;
    const rb1=(((c&0xff00ff)*(256-h)+(e&0xff00ff)*h)>>>8)&0xff00ff;
    const gr0=((a&0xff00)*(256-h)+(b&0xff00)*h)>>>8;
    const gr1=((c&0xff00)*(256-h)+(e&0xff00)*h)>>>8;
    packed[off+x]=0xff000000|(((rb0*(256-f)+rb1*f)>>>8)&0xff00ff)|(((gr0*(256-f)+gr1*f)>>>8)&0xff00)
   }
  }
  const vertices=geometry8(active,...terrain);
  const direct=solarPower81(),gold=sun81.glow;
  const sunLen=Math.sqrt(1+sky.dx*sky.dx+sky.dy*sky.dy);
  const lights=lamps.filter(b=>!b.fall&&abs(b.ox-view.x)<29&&abs(b.oy-view.y)<29);
  function models(W,H,ratio,depth,pixels,mirror){
   const bytes=pixels.data,packed=new Uint32Array(bytes.buffer);
   const cx=eye8.cx*ratio,cy=eye8.cy*ratio,S=sc*ratio;
   for(let i=72;i<vertices.length;i+=36){
    let behind=false;
    for(let k=0;k<3;k++){
     const a=i+k*12,t=k*5,dx=vertices[a]-view.x,dy=vertices[a+1]-view.y,z=mirror?-vertices[a+2]:vertices[a+2],along=dx*ss+dy*cs;
     const w=1-(along*l+z*p)/d;if(w<.025){behind=true;break}
     const q=1/w;
     vec[t]=cx+(dx*cs-dy*ss)*q*S;vec[t+1]=cy+(along*p-z*l)*q*S;
     vec[t+2]=q;vec[t+3]=vertices[a+9]*q*2048;vec[t+4]=vertices[a+10]*q*(vertices[a+11]===8?1024:2048)
    }
    if(behind)continue;
    const x0=vec[0],y0=vec[1],x1=vec[5],y1=vec[6],x2=vec[10],y2=vec[11];
    const loX=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),hiX=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)-.5));
    if(loX>hiX)continue;
    const loY=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),hiY=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)-.5));
    if(loY>hiY)continue;
    const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
    if(Math.abs(area)<.001)continue;
    const du=(y2-y0)/area,dv=(y0-y1)/area,eu=(x0-x2)/area,ev=(x1-x0)/area;
    const mode=vertices[i+11],nx=vertices[i+3],ny=vertices[i+4],nz=vertices[i+5];
    const sun=Math.max(0,(nz-nx*sky.dx-ny*sky.dy)/sunLen)*direct;
    const skyLum=.73+.27*Math.max(0,nz);
    let lr=(.35+.37*day)*skyLum+sun,lg=(.44+.34*day)*skyLum+sun*(.93-.28*gold),lb=(.59+.24*day)*skyLum+sun*(.84-.47*gold);
    const mx=vertices[i],my=vertices[i+1],mz=vertices[i+2];
    if(night>.01&&mode<3)for(let j=0;j<lights.length;j++){
     const b=lights[j],a=b.ox-mx,t=b.oy-my,h=b.size-mz;
     const dd=a*a+t*t+h*h;
     if(dd>=218)continue;
     const f=(1-dd*.00458)**2*(.33+.71*Math.max(0,(a*nx+t*ny+h*nz)/Math.sqrt(dd+.01)))*night;
     lr+=f*(b.warm?1:.7);lg+=f*.78;lb+=f*(b.warm?.44:1)
    }
    const gloss=mode===1||mode===2;
    let shine=0;
    if(gloss){
     const angle=Math.abs(ss*l*nx+cs*l*ny+p*nz);
     const rim=(1-angle)**3;
     shine=(mode===2?.091:.048)+rim*.19+.036*Math.max(0,Math.sin(mx*.56+my*.23+nz*.37));
     // The sky and sun move across the clear coat as the car turns.
     const facing=ss*l*nx+cs*l*ny+p*nz,reflection=2*nz*facing-p;
     const spec=((2*nx*facing-ss*l)*-sky.dx+(2*ny*facing-cs*l)*-sky.dy+reflection)/sunLen;
     shine+=.057*Math.max(0,reflection)+direct*.57*Math.pow(Math.max(0,spec),21);
     if(mode===2){lr*=.34;lg*=.34;lb*=.34}
    }
    if(mode===3)lr=lg=lb=1;
    let r=channel((vertices[i+6]*lr+shine*.62)*255),g=channel((vertices[i+7]*lg+shine*.78)*255),b=channel((vertices[i+8]*lb+shine)*255);
    const solid=0xff000000|r|(g<<8)|(b<<16);
    const qq=vec[2],qs=vec[7]-qq,qt=vec[12]-qq;
    const us=vec[8]-vec[3],ut=vec[13]-vec[3],vs=vec[9]-vec[4],vt=vec[14]-vec[4];
    const tint=vertices[i+6];
    for(let row=loY;row<=hiY;row++){
     let u=(loX+.5-x0)*du+(row+.5-y0)*eu,v=(loX+.5-x0)*dv+(row+.5-y0)*ev;
     for(let x=loX,k=row*W+loX;x<=hiX;x++,k++,u+=du,v+=dv){
      if(u<-.00001||v<-.00001||u+v>1.00001)continue;
      const q=qq+u*qs+v*qt;
      if(q<depth[k])continue;
      if(mode<4){packed[k]=solid;depth[k]=q;continue}
      const tx=((vec[3]+u*us+v*ut)/q)|0,ty=((vec[4]+u*vs+v*vt)/q)|0,j=(ty*2048+tx)*4;
      if(mode===8){
       bytes[k*4]=retail[j]*.93;bytes[k*4+1]=retail[j+1]*.93;bytes[k*4+2]=retail[j+2]*.93;
       bytes[k*4+3]=255;depth[k]=q;continue
      }
      if(tex[j+3]<92)continue;
      let R=tex[j],G=tex[j+1],B=tex[j+2];
      if(mode===4){
       const mono=(R*.32+G*.45+B*.23)*day;
       R=R*(1-day)+mono*2.35;G=G*(1-day)+mono*2.3+day*16;B=B*(1-day)+mono*2.25+day*27
      }else if(mode===5){
       R=(R*(1-day)+tex[j+4096]*day)*tint;G=(G*(1-day)+tex[j+4097]*day)*tint;B=(B*(1-day)+tex[j+4098]*day)*tint
      }else if(mode===6){R*=lr;G*=lg;B*=lb}
      bytes[k*4]=R;bytes[k*4+1]=G;bytes[k*4+2]=B;depth[k]=q
     }
    }
   }
  }
  if(mirrors82()){
   const ratio=min(.36,314/W),mw=round(W*ratio),mh=round(H*ratio);
   if(!mirrorPixels||mirrorPixels.width!==mw||mirrorPixels.height!==mh){
    mirrorPixels=out.createImageData(mw,mh);mirrorDepth=new Float32Array(mw*mh)
   }else{mirrorPixels.data.fill(0);mirrorDepth.fill(0)}
   models(mw,mh,scale*ratio,mirrorDepth,mirrorPixels,true);
   blendWet82(bytes,W,H,mirrorPixels.data,mw,mh,S,cx,cy,p,l,d)
  }
  models(W,H,scale,depth,pixels,false);
  if(low)for(let k=0;k<depth.length;k++){
   const q=depth[k];bytes[4*k+3]=q<=.19685?0:q>=.321?255:255*smooth01((5.08-1/q)/1.96)
  }
  out.putImageData(pixels,0,0);return frame
 }
}
