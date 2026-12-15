'use strict';
// Coordinates are in metres, Z is height. The camera target and yaw are shared
// with driving, touring, free-look, photography and recorded runs.
let gpu8=null,enabled8=true,project8=false,baking8=false,terrain8=null;
const eye8={p:.6,l:.8,d:34,cx:0,cy:0},crowd8=[];
function label8(){
 const btn=$('space');
 btn.querySelector('span').textContent=enabled8&&gpu8?'3D':'Классика';
 btn.title=gpu8?(cpu8?'3D на процессоре · переключить вид':'Переключить вид мира'):'Классический режим';
 btn.disabled=!gpu8
}
function initSpace8(){
 try{enabled8=localStorage.getItem('sever.space')==='3d'||lens===6&&localStorage.getItem('sever.space')!=='flat'}catch{}
 if(typeof WebGLRenderingContext!=='undefined'){
  try{gpu8=renderer8()}catch{}
 }
 if(!gpu8&&typeof HTMLCanvasElement!=='undefined'){
  try{gpu8=raster8();cpu8=true}catch(e){console.warn('Север • совместимость',e)}
 }
 label8()
}
$('space').onclick=()=>{
 if(!gpu8)return;
 enabled8=!enabled8;label8();resized=true;
 if(!enabled8&&lens===6){
  lens=0;rotateCam(.754);$('lens').querySelector('span').textContent=lensNames[lens];saveDrive()
 }
 try{if(!demo81)localStorage.setItem('sever.space',enabled8?'3d':'flat')}catch{}
};
function scale8(x,y,z=0){
 return sc/max(.08,1-(((x-view.x)*ss+(y-view.y)*cs)*eye8.l+z*eye8.p)/eye8.d)
}
function px8(x,y,z=0){return eye8.cx+scale8(x,y,z)*((x-view.x)*cs-(y-view.y)*ss)}
function py8(x,y,z=0){return eye8.cy+scale8(x,y,z)*(eye8.p*((x-view.x)*ss+(y-view.y)*cs)-eye8.l*z)}
function screen8(x,y,r=5){
 const v=(x-view.x)*ss+(y-view.y)*cs;
 const f=1-v*eye8.l/eye8.d;
 if(horizon81()&&(v< -4.25*eye8.d-r||v>eye8.d*.68+min(r,2)))return false;
 return f>-.01&&abs((x-view.x)*cs-(y-view.y)*ss)<sw*.51*f/sc+r&&abs(v*eye8.p)<sh*.58*f/sc+r
}
function mapSurface8(active){
 // Adapt the source footprint to the perspective frustum. The base is a single
 // continuous textured plane, using the existing road and snow tile cache.
 const {p,l,d}=eye8,u=sh/(sc*d)*l/p;
 const far=horizon81()?4.34*d*sc*p/sh:.565/(1-.565*u),near=.46/(1+.46*u);
 const extent=1+far*u,mid=(near-far)*sh/(2*sc*p);
 const width=sw*extent/sc,height=sh*(near+far)/(sc*p);
 const density=min(cpu8?(horizon81()?1080:800)/width:Infinity,sc*(quality===2?.86:quality?.72:.58),2046/width,2046/(height*pitch));
 const W=Math.ceil(width*density),H=Math.ceil(height*density*pitch);
 if(!terrain8){
  terrain8=document.createElement('canvas');terrain8.getContext('2d',{willReadFrequently:cpu8})
 }
 if(terrain8.width!==W||terrain8.height!==H){terrain8.width=W;terrain8.height=H}
 const save=[g,sc,sw,sh,view.x,view.y,ox,oy,R,yaw];
 try{
  baking8=true;g=terrain8.getContext('2d');sw=W;sh=H;sc=density;
  view.x+=ss*mid;view.y+=cs*mid;R=hypot(sw,sh/pitch)*.52/sc;
  ox=sw*.5-sc*(cs*view.x-ss*view.y);oy=sh*.5-sc*pitch*(ss*view.x+cs*view.y);
  backdrop();lightGround();drawCovers();riverLife();raceTracks();ruts82();
  for(const f of iceFields)if(visible(f.x,f.y,9)){
   local(f.x,f.y,f.a);sprite(art.slick,0,0,3.8,14,.62*freeze)
  }
  weather7(active);iceLight71(active);lakeGround();winterScenes6();localLife(active);festival();city8();life83();drawWalkers();
  for(const b of stops)if(visible(b.x,b.y,8))passengers(b);
  for(const c of active)if(c.special!=='meet'||abs(c.x-612)>34&&c.y%3<1)beams(c,false);
  beams(pos,true);shadows71(active);
  for(const c of [pos,...active,...parked]){
   if(!visible(c.x,c.y,8))continue;
   local(c.x,c.y,c.a);
   sprite(art.shade,0,.1,c.bus?5.4:3.34,c.bus?14:7.3,.99);
   sprite(art.shade,0,.05,c.bus?4:2.72,c.bus?11:6,.96)
  }
  for(const o of crowd8){
   local(o.x,o.y);sprite(art.shade,.02,.1,1.35,1.32,.68);
   if(sky.cast>.02)line(0,0,sky.dx*1.62,sky.dy*1.62,.39,'rgba(22,38,61,'+sky.cast+')')
  }
  for(const b of stops)if(visible(b.x,b.y,7)){
   local(b.x,b.y);g.globalCompositeOperation='lighter';sprite(art.warm,0,0,8,10,.37);g.globalCompositeOperation='source-over'
  }
  g.resetTransform();g.globalAlpha=1
 }finally{
  baking8=false;[g,sc,sw,sh,view.x,view.y,ox,oy,R]=save;rotateCam(save[9])
 }
 return [W/density,H/(pitch*density),mid]
}
function world8(){
 if(!enabled8||!gpu8)return false;
 try{
  const low=horizon81();
  const p=low?.275:lens===4?.47:lens===3?.79:lens===2?.67:.6;
  Object.assign(eye8,{p,l:Math.sqrt(1-p*p),d:sh*(low?1.32:lens===4?2.16:1.72)/sc,cx:sw*.5+bump*rand(-3,3),cy:sh*(low?.7:.554)+bump*rand(-3,3)});
  R=low?eye8.d*4.8:hypot(sw,sh/p)*.99/sc;
  ox=sw*.5-sc*(cs*view.x-ss*view.y);oy=sh*.554-sc*pitch*(ss*view.x+cs*view.y);
  const active=cars.filter(c=>!c.hidden&&screen8(c.x,c.y,17));
  for(const c of service)if(c.active&&screen8(c.x,c.y,24))active.push(c);
  crowd8.length=0;
  const terrain=mapSurface8(active);
  project8=true;
  const frame=gpu8(active,terrain);
  g.resetTransform();g.globalCompositeOperation='source-over';g.globalAlpha=1;if(low)paintSky81();g.drawImage(frame,0,0,sw,sh);
  atmosphere3D8(active);
  return true
 }catch(e){
  console.warn('Север • классический вид',e);gpu8=null;project8=baking8=false;label8();
  g=mainCtx;g.resetTransform();g.globalAlpha=1;g.globalCompositeOperation='source-over';return false
 }
}
const vertex8=`
attribute vec3 point,normal,tint;
attribute vec3 surface;
uniform vec3 target,cam,hero;
uniform vec4 lens,center,weather;
uniform vec4 lamps[6];
uniform vec2 heading,sun,solar;
uniform vec4 mirror;
varying vec3 mat,baseColor,light,offset;
varying vec2 shade;
varying vec3 glint;
void main(){
 vec3 v=point-target;
 if(mirror.x<0.)v.z=-v.z;
 float along=dot(v.xy,cam.yx);
 float w=1.-(along*lens.y+v.z*lens.x)/cam.z;
 vec2 screen=vec2(dot(v.xy,vec2(cam.x,-cam.y)),along*lens.x-v.z*lens.y);
 gl_Position=vec4(screen*lens.zw+center.xy*w,w-.05,w);
 mat=surface;baseColor=tint;
 vec3 N=normal;
 vec3 eye=vec3(cam.yx*lens.y,lens.x)*cam.z;
 vec3 V=normalize(eye-v);
 if(mirror.x<0.)V.z=-V.z;
 vec3 ray=reflect(-V,N);
 float sky=clamp(.53+.5*ray.z,.0,1.);
 vec3 sunDir=normalize(vec3(sun,1.));
 float sunlit=max(0.,dot(N,sunDir));
 vec3 direct=mix(vec3(1.,.93,.84),vec3(1.,.65,.37),solar.y)*solar.x;
 light=mix(vec3(.32,.405,.58),vec3(.69,.75,.81),weather.x)
       *(.74+.26*max(N.z,0.))+direct*sunlit;
 vec3 shine=vec3(.0);
 float gloss=step(.5,mat.z)*(1.-step(2.5,mat.z));
 if(mat.z>-.5){
  for(int i=0;i<6;i++){
   vec3 L=lamps[i].xyz-v;
   float att=clamp(1.-dot(L,L)*.0046,0.,1.);
   L=normalize(L);
   vec3 hue=mix(vec3(.66,.8,1.),vec3(1.,.72,.42),lamps[i].w)*att*att*weather.y;
   light+=hue*(.27+.79*max(0.,dot(L,N)));
   shine+=hue*pow(max(0.,dot(L,ray)),14.)*.92;
  }
  vec2 rel=point.xy-hero.xy;
  float reach=dot(rel,heading);
  float cone=1.-smoothstep(.0,1.,abs(dot(rel,vec2(heading.y,-heading.x)))/max(1.,1.4+reach*.31));
  light+=vec3(.8,.78,.7)*cone*smoothstep(1.9,3.,reach)*(1.-smoothstep(3.,hero.z,reach))*(1.-smoothstep(.5,3.8,point.z))*weather.y;
 }
 if(gloss>.5){
  // The highlight sweeps over the hood and glass as the heading changes.
  shine+=direct*pow(max(0.,dot(ray,sunDir)),28.)*.86;
  float rim=pow(max(0.,1.-abs(dot(N,V))),3.);
  vec3 refl=mix(vec3(.055,.078,.115),vec3(.43,.58,.82),sky)*(.48+.42*weather.x);
  float stripe=smoothstep(.88,.96,cos(ray.x*10.+ray.y*4.+point.z));
  baseColor=tint*light+refl*(.17+.59*rim+.16*stripe)+shine;
  if(mat.z>1.5)baseColor=refl*(.41+rim*.37)+shine*.92+vec3(.025,.034,.052);
 }
 glint=ray;offset=v;shade=vec2(w,sky);
}`;
const fragment8=`
precision highp float;
uniform sampler2D roadPic,atlas,wetPic,retail;
uniform vec4 mirror;
uniform vec4 weather,center;
uniform vec3 target;
varying vec3 mat,baseColor,light,offset;
varying vec2 shade;
varying vec3 glint;
float hash(vec2 p){return fract(sin(dot(mod(p,256.),vec2(41.3,17.1)))*4163.31);}
void main(){
 vec3 c=baseColor;
 float m=mat.z;
 if(m<-.5){
  c=texture2D(roadPic,mat.xy).rgb;
  vec2 xy=offset.xy+target.xy;
  float grain=hash(floor(xy*27.));
  float slush=.5+.3*sin(xy.x*1.36+sin(xy.y*.47))+.2*sin(xy.y*1.93+sin(xy.x));
  float l=dot(c,vec3(.25,.55,.2));
  float mask=smoothstep(.035,.22,l)*(1.-smoothstep(.42,.82,l));
  vec3 reflection=texture2D(roadPic,mat.xy+vec2(.0003*grain,-.023-.006*grain)).rgb;
  c+=max(vec3(0.),reflection-c)*mask*weather.w*(.14+.7*slush);
  c+=vec3(.11,.15,.19)*center.z*mask*max(.0,grain+slush-.89);
  if(mirror.x>0.){
   // A reflection is only visible on ice, wet asphalt and puddles. Keep the
   // distortion fixed to the world so the puddles do not swim with the view.
   vec2 delta=(xy-vec2(-231.,545.))/vec2(93.,77.);
   float ice=1.-smoothstep(.88,1.,dot(delta,delta));
   float lane=1.;
   if(max(abs(xy.x),abs(xy.y))<428.){
    float bend=sin(3.141593*clamp((-xy.y-14.)/136.,0.,1.));
    float xv=abs(xy.x)<41.?xy.x-29.*bend*bend:xy.x;
    vec2 gap=abs(mod(vec2(xv,xy.y)+42.,84.)-42.);
    lane=1.-smoothstep(5.1,7.35,min(gap.x,gap.y));
   }else if(ice<.001)lane=1.-smoothstep(.27,.53,l);
   float pool=.5+.24*sin(xy.x*1.6+sin(xy.y*.78))+.19*sin(xy.y*1.15+sin(xy.x*2.7))+.13*grain;
   float wet=smoothstep(.04,.77,weather.w);
   float flux=max(.48*ice,wet*lane*(.16+.42*smoothstep(.18,.79,pool))*(1.-.49*center.z));
   vec2 uv=gl_FragCoord.xy*mirror.zw;
   float ripple=(grain-.5)*(.48+.42*slush)+.28*sin(xy.y*43.2+xy.x*4.);
   uv+=vec2(.65*ripple,2.95*ripple)*mirror.zw;
   vec2 spread=vec2(0.,2.8+1.6*grain)*mirror.zw;
   vec4 ref=texture2D(wetPic,uv)*.55+.225*(texture2D(wetPic,uv+spread)+texture2D(wetPic,uv-spread));
   vec3 tint=vec3(.87,.93,1.);
   c=c*(1.-flux*ref.a)+flux*ref.rgb*tint;
   c+=flux*max(vec3(0.),ref.rgb-.54)*.35;
  }
  c+=vec3((grain-.5)*.021);
 }else if(m<.5)c*=light;
 else if(m<2.5){
  // Split sky, cloud bands and the broken skyline in the polished surfaces.
  vec3 r=normalize(glint);
  float az=atan(r.x,r.y)+.08*(offset.x+offset.y);
  float s=sin(az*2.7)+sin(az*7.3)*.28;
  float skyline=.24+.075*floor(3.*sin(floor(az*8.)*.68))+.066*s;
  float horizon=smoothstep(skyline-.04,skyline+.04,r.z);
  float band=smoothstep(.72,.96,cos(az*3.1+r.z*5.));
  float window=step(.51,fract(az*23.))*step(.68,fract(r.z*16.));
  float glass=step(1.5,m);
  float reflection=(.28+.58*glass)*(.64+.36*weather.x);
  c*=1.-(1.-horizon)*(.11+glass*.25);
  c+=reflection*mix(vec3(.24,.17,.08)*window*weather.y,vec3(.11,.15,.19)*band,horizon);
  c+=vec3(.12,.15,.18)*smoothstep(.963,1.,cos(az*4.2-r.z*4.))*(.46+.47*glass);
 }
 else if(m>3.5){
  vec4 texel=m>7.5?texture2D(retail,mat.xy):texture2D(atlas,mat.xy);
  if(texel.a<.36)discard;
  if(m<4.5){
   vec3 frost=mix(texel.rgb,vec3(dot(texel.rgb,vec3(.32,.45,.23)))*vec3(2.28,2.4,2.49)+vec3(.008,.066,.073),weather.x)+texel.rgb*center.z*.29;
   c=frost+max(vec3(0.),light-vec3(.33,.41,.58)-weather.x*.48)*texel.rgb*.86;
  }else if(m<5.5){
   vec3 day=texture2D(atlas,mat.xy+vec2(.5,.0)).rgb;
   c=mix(texel.rgb,day,weather.x)*baseColor;
   c+=max(light-vec3(.38,.47,.6)-weather.x*.5,vec3(0.))*.14;
   c*=.77+.23*smoothstep(.0,2.,offset.z);
  }else if(m<6.5)c=texel.rgb*light*baseColor;
  else c=texel.rgb*baseColor*(m>7.5?.92+.055*weather.x:1.);
 }
 vec3 haze=mix(vec3(.21,.29,.43),vec3(.76,.82,.86),weather.x);
 float fog=smoothstep(.81,1.96,shade.x)*(.13+.57*weather.z)+weather.z*.19*smoothstep(6.,46.,length(offset.xy));
 c=mix(c,haze,clamp(fog,0.,.86));
 c-=max(vec3(0.),c-.82)*.46;
 float fade=center.w>.5?1.-smoothstep(3.12,5.08,shade.x):1.;
 gl_FragColor=vec4(c,fade);
}`;
function renderer8(){
 const node=document.createElement('canvas'),gl=node.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,depth:true,stencil:false});
 if(!gl)throw Error('WebGL недоступен');
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex8],[gl.FRAGMENT_SHADER,fragment8]]){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 ['point','normal','tint','surface'].forEach((key,i)=>{
  const loc=gl.getAttribLocation(program,key);
  gl.vertexAttribPointer(loc,3,gl.FLOAT,false,48,i*12);gl.enableVertexAttribArray(loc)
 });
 const uniforms={};
 for(const n of ['target','cam','hero','lens','center','weather','lamps[0]','heading','sun','solar','mirror','wetPic','retail','roadPic','atlas'])uniforms[n]=gl.getUniformLocation(program,n);
 function texture(n){
  gl.activeTexture(gl.TEXTURE0+n);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR)
 }
 texture(1);
 const tex=atlas8();let plate=number82();
 const upload=src=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 upload(tex);tex.width=tex.height=1;gl.uniform1i(uniforms.atlas,1);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 texture(3);upload(streetAtlas83());gl.uniform1i(uniforms.retail,3);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 texture(2);
 gl.uniform1i(uniforms.wetPic,2);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 let mw=1,mh=1;
 texture(0);gl.uniform1i(uniforms.roadPic,0);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 return (active,terrain)=>{
  if(gl.isContextLost())throw Error('WebGL context lost');
  if(node.width!==sw||node.height!==sh){node.width=sw;node.height=sh}
  if(plate!==number82()){
   plate=number82();gl.activeTexture(gl.TEXTURE1);
   gl.texSubImage2D(gl.TEXTURE_2D,0,1920,1024,gl.RGBA,gl.UNSIGNED_BYTE,plate);
   gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0)
  }
  upload(terrain8);
  const {p,l,d,cx,cy}=eye8;
  gl.uniform3f(uniforms.target,view.x,view.y,0);
  gl.uniform3f(uniforms.cam,cs,ss,d);gl.uniform3f(uniforms.hero,pos.x,pos.y,high?29:18);
  gl.uniform4f(uniforms.lens,p,l,2*sc/sw,-2*sc/sh);
  gl.uniform4f(uniforms.center,2*cx/sw-1,1-2*cy/sh,air8.depth,horizon81()?1:0);
  gl.uniform4f(uniforms.weather,sky.sun,sky.night,air8.fog,wet6);
  gl.uniform2f(uniforms.heading,sin(pos.a),-cos(pos.a));gl.uniform2f(uniforms.sun,-sky.dx,-sky.dy);
  gl.uniform2f(uniforms.solar,solarPower81(),sun81.glow);
  const lights=lamps.filter(b=>!b.fall&&abs(b.ox-view.x)<36&&abs(b.oy-view.y)<36);
  const score=b=>(b.ox-view.x)**2+(b.oy-view.y)**2;
  lights.sort((a,b)=>score(a)-score(b));
  const array=new Float32Array(24);
  for(let i=0;i<6;i++){
   const b=lights[i];array.set(b?[b.ox-view.x,b.oy-view.y,b.size,b.warm?1:0]:[0,0,300,0],4*i)
  }
  gl.uniform4fv(uniforms['lamps[0]'],array);
  const data=geometry8(active,...terrain);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW);
  const reflect=mirrors82();
  if(reflect){
   // Reuse the current depth buffer at reduced resolution. Omitting the
   // first two triangles excludes the ground and prevents feedback.
   const ratio=min(quality===2?.62:.43,(quality===2?980:630)/sw);
   const W=max(1,round(sw*ratio)),H=max(1,round(sh*ratio));
   gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform4f(uniforms.mirror,-1,0,0,0);
   gl.drawArrays(gl.TRIANGLES,6,data.length/12-6);
   gl.activeTexture(gl.TEXTURE2);
   if(mw!==W||mh!==H){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    mw=W;mh=H
   }
   gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H);
   gl.activeTexture(gl.TEXTURE0)
  }
  gl.viewport(0,0,sw,sh);gl.clearColor(0,0,0,horizon81()?0:1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(uniforms.mirror,reflect?1:0,0,1/sw,1/sh);
  gl.drawArrays(gl.TRIANGLES,0,data.length/12);
  return node
 }
}
