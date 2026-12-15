'use strict';
// WebGL post-processing only covers the game image, not its controls.
const film=$('film'),levels=['Low','High','Ultra'];
let quality=1,processor=null,broken=false;
try{const saved=levels.indexOf(localStorage.getItem('sever.graphics'));if(saved>=0)quality=saved}catch{}
function labelQuality(){
 $('quality').querySelector('span').textContent=levels[quality];
 $('quality').title=broken?'WebGL недоступен. Используется Canvas.':'Сменить качество графики';
 $('quality').disabled=false
}
function fallback(error){
 console.warn('Север • Canvas',error);
 broken=true;processor=null;film.hidden=true;labelQuality()
}
film.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback('Потерян контекст')});
film.addEventListener('webglcontextrestored',()=>{broken=false;labelQuality()});
$('quality').onclick=()=>{
 quality=(quality+1)%3;labelQuality();
 try{if(!demo81)localStorage.setItem('sever.graphics',levels[quality])}catch{}
 resize()
};
labelQuality();
function createFilm(){
 const gl=film.getContext('webgl',{alpha:false,depth:false,stencil:false,antialias:false,preserveDrawingBuffer:false});
 if(!gl)throw Error('WebGL недоступен');
 const vertex=`attribute vec2 p;
 varying vec2 uv;
 void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
 const header=`precision highp float;
 varying vec2 uv;
 uniform sampler2D pic;
 uniform vec2 stepPx;
 `;
 function shader(type,src){
  const h=gl.createShader(type);gl.shaderSource(h,src);gl.compileShader(h);
  if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h
 }
 const vs=shader(gl.VERTEX_SHADER,vertex);
 function program(body){
  const prog=gl.createProgram(),fs=shader(gl.FRAGMENT_SHADER,header+body);
  gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.bindAttribLocation(prog,0,'p');gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.deleteShader(fs);
  const out={prog};
  for(const name of ['stepPx','glow','filmTime','velocity','rain','ultra','focusAt'])out[name]=gl.getUniformLocation(prog,name);
  return out
 }
 const bright=program(`
 void main(){
  vec3 c=.25*(texture2D(pic,uv+stepPx).rgb+texture2D(pic,uv-stepPx).rgb+
    texture2D(pic,uv+vec2(stepPx.x,-stepPx.y)).rgb+texture2D(pic,uv+vec2(-stepPx.x,stepPx.y)).rgb);
  float h=max(c.r,max(c.g,c.b));
  gl_FragColor=vec4(c*smoothstep(.31,.91,h),1.);
 }`);
 const blur=program(`
 void main(){
  vec3 c=texture2D(pic,uv).rgb*.227027;
  c+=.316216*(texture2D(pic,uv+stepPx*1.384615).rgb+texture2D(pic,uv-stepPx*1.384615).rgb);
  c+=.070270*(texture2D(pic,uv+stepPx*3.230769).rgb+texture2D(pic,uv-stepPx*3.230769).rgb);
  vec3 hot=max(c-.66,vec3(0.));
  c=min(c,vec3(.66))+hot/(1.+hot*1.38);gl_FragColor=vec4(c,1.);
 }`);
 const finish=program(`
 uniform sampler2D glow;
 uniform vec2 velocity,focusAt;
 uniform float filmTime,rain,ultra;
 float grain(vec2 p){return fract(52.982*.999*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
  vec2 d=uv-focusAt;
  float edge=smoothstep(.12,.52,length(d));
  vec3 c=texture2D(pic,uv).rgb;
  vec3 b=texture2D(glow,uv).rgb;
  if(ultra>.5){
   vec2 m=velocity*edge;
   vec2 f=stepPx*.83*smoothstep(.24,.56,abs(d.y));
   vec2 s=vec2(f.x,-f.y);
   c=c*.36+.16*(texture2D(pic,uv+m+f).rgb+texture2D(pic,uv-m-f).rgb+
                texture2D(pic,uv+.45*m+s).rgb+texture2D(pic,uv-.45*m-s).rgb);
   vec2 streak=vec2(.022,0.);
   b+=.095*(texture2D(glow,uv-streak).rgb+texture2D(glow,uv+streak).rgb);
   vec2 px=vec2(stepPx.x,0.),py=vec2(0.,stepPx.y);
   vec3 nearColor=.25*(texture2D(pic,uv+px).rgb+texture2D(pic,uv-px).rgb+
                       texture2D(pic,uv+py).rgb+texture2D(pic,uv-py).rgb);
   vec3 detail=texture2D(pic,uv).rgb-nearColor;
   c+=clamp(detail,-.045,.045)*.48*(1.-smoothstep(.07,.31,length(detail)));
  }
  float l=dot(c,vec3(.2126,.7152,.0722));
  c*=mix(vec3(.955,1.007,1.055),vec3(1.057,1.018,.96),smoothstep(.17,.8,l));
  c=mix(vec3(l),c,1.038);
  float wetMask=smoothstep(.04,.16,l)*(1.-smoothstep(.33,.56,l));
  vec2 wetStep=vec2(0.,.004+.004*rain);
  vec3 sheen=(texture2D(pic,uv+wetStep).rgb+texture2D(pic,uv-wetStep).rgb)*.5;
  c+=wetMask*max(sheen-c,vec3(0.))*(.055+.11*rain);
  c+=b*(.105+.035*rain+.016*ultra)*(1.-c*.82);
  c+=vec3(.024,.039,.061)*smoothstep(.61,1.,uv.y)*(.24+rain);
  c*=1.-.085*smoothstep(.24,.71,length(uv-.5));
  if(ultra>.5)c+=(grain(gl_FragCoord.xy+filmTime)-.5)*.011;
  vec3 hot=max(c-.66,vec3(0.));
  c=min(c,vec3(.66))+hot/(1.+hot*1.38);gl_FragColor=vec4(c,1.);
 }`);
 const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const tex=gl.TEXTURE_2D,fb=gl.FRAMEBUFFER;
 function texture(){
  const t=gl.createTexture();gl.bindTexture(tex,t);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(tex,k,gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,k,gl.CLAMP_TO_EDGE);
  return t
 }
 const source=texture(),targets=[0,1].map(()=>({tex:texture(),f:gl.createFramebuffer()}));
 let w=0,h=0;
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 function pass(p,src,dst,x,y){
  gl.bindFramebuffer(fb,dst?dst.f:null);gl.viewport(0,0,dst?w:sw,dst?h:sh);
  gl.useProgram(p.prog);gl.bindTexture(tex,src);gl.uniform2f(p.stepPx,x,y);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 return ()=>{
  gl.activeTexture(gl.TEXTURE0);
  if(film.width!==sw||film.height!==sh||!w){
   film.width=sw;film.height=sh;w=Math.ceil(sw/4);h=Math.ceil(sh/4);
   for(const t of targets){
    gl.bindTexture(tex,t.tex);gl.texImage2D(tex,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindFramebuffer(fb,t.f);gl.framebufferTexture2D(fb,gl.COLOR_ATTACHMENT0,tex,t.tex,0);
    if(gl.checkFramebufferStatus(fb)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Bloom buffer')
   }
  }
  gl.bindTexture(tex,source);
  gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,screenCanvas);
  const [a,b]=targets,r=clamp(sc/21,.85,2.4);
  pass(bright,source,a,1/sw,1/sh);pass(blur,a.tex,b,r/w,0);pass(blur,b.tex,a,0,r/h);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(tex,a.tex);gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(finish.prog);gl.uniform1i(finish.glow,1);
  gl.uniform1f(finish.filmTime,floor(seconds*24)%512);gl.uniform1f(finish.rain,storm);
  gl.uniform1f(finish.ultra,quality===2?1:0);
  gl.uniform2f(finish.focusAt,X(pos.x,pos.y)/sw,1-Y(pos.x,pos.y,.7)/sh);
  const shutter=.012*sc*clamp((abs(pos.speed)-5)/12,0,1);
  gl.uniform2f(finish.velocity,(pos.vx*cs-pos.vy*ss)*shutter/sw,-(pos.vx*ss+pos.vy*cs)*pitch*shutter/sh);
  pass(finish,source,null,1/sw,1/sh);
  if(gl.isContextLost())throw Error('GPU context lost')
 }
}
function present(){
 if(cpu8&&enabled8&&gpu8){film.hidden=true;return}
 if(!quality){film.hidden=true;return}
 if(broken){softFilm();return}
 try{
  if(!processor)processor=createFilm();
  processor();film.hidden=false
 }catch(e){fallback(e);softFilm()}
}
function winterMaterials(){
 let seed=812;
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 art.ridge=surface(88,512,(c,w,h)=>{
  const data=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=y/h*TAU,u=(x-43-5*sin(p*4)-2*sin(p*19))/(24+4*sin(7*p)+6*sin(p*2)+noise()*6);
   const v=1-abs(u);
   if(v<0)continue;
   const shade=clamp(.65+.25*sin(p*6)+.6*u+.14*sin(x*.93+sin(y*.53))+noise()*.29,0,1.3);
   data.data.set([95+shade*97,118+shade*91,151+shade*76,235*min(1,v*3)],(y*w+x)*4)
  }
  c.putImageData(data,0,0)
 });
 art.slick=surface(192,576,(c,w,h)=>{
  for(let i=0;i<5100;i++){
   let x=noise()*w,y=noise()*h,fall=1-((x-96)/96)**2-((y-288)/288)**2;
   if(fall<=0)continue;
   c.fillStyle=noise()<.27?'#152941':'#bbe3ff';
   c.globalAlpha=fall*(.04+noise()*.19);
   c.fillRect(x,y,noise()*3+.6,noise()*46)
  }
 });
 art.spec=surface(128,384,(c,w,h)=>{
  for(let i=0;i<1450;i++){
   const x=noise(),y=noise();
   c.globalAlpha=exp(-19*(x-.5)**2-12*(y-.5)**2)*noise()*.85;
   c.fillStyle='#ffefd6';c.fillRect(x*w,y*h,.6+noise()*3,noise()*23)
  }
 })
}
function frozenStreets(){
 for(const f of iceFields){
  if(!visible(f.x,f.y,13))continue;
  local(f.x,f.y,f.a);sprite(art.slick,0,0,4.8,16,.68)
 }
 for(const t of tiles){
  if(!visible(t.x,t.y,44))continue;
  local(t.x,t.y,t.hor?PI/2:0);
  for(const s of [-1,1]){
   const u=s*(t.bridge?7.22:6.62);
   for(let j=-2;j<=2;j++){
    sprite(art.shadow,u-.12,j*10.4,1.68,13,.4);
    sprite(art.ridge,u,j*10.4,1.34+.26*sin(t.x+t.y+j),10.46,.92)
   }
  }
 }
 if(view.y-R<-lim+6)for(let k=10;k<530;k+=2){
  const p=forest[k];if(!visible(p.x,p.y,13))continue;
  local(p.x,p.y,p.a);
  for(let s of [-1,1])sprite(art.ridge,s*6.86,0,1.82+.34*cos(k),2.73,.8)
 }
 base()
}
function scattering(){
 if(!quality)return;
 g.globalCompositeOperation='lighter';
 for(const l of lamps){
  if(l.fall||l.kind||!visible(l.ox,l.oy,12))continue;
  const len=l.size*lift,hue=Number(l.warm);
  flat(l.ox,l.oy,l.size);
  sprite(art['cone'+hue],.32*sin(seconds*.75+l.ox)*storm,len*.54,len*1.35,len*1.12,.09+.29*storm);
  sprite(art['aura'+hue],0,.04,5.6,.24,.31);
  if(quality===2){
   sprite(art.glint,0,0,1.83,1.83,.21);
   sprite(art['aura'+hue],0,.1,10.4,.091,.31)
  }
 }
 g.globalCompositeOperation='source-over'
}
const plumes=[];
let puffTime=0;
function wheelDust(active){
 if(!quality)return;
 if(seconds-puffTime>.086||seconds<puffTime){
  if(seconds<puffTime)plumes.length=0;
  puffTime=seconds;
  for(let c of active){
   if(c.v<3.8||!visible(c.x,c.y,10))continue;
   for(let s of [-1,1]){
    const x=sin(c.a),y=-cos(c.a);
    plumes.push({x:c.x-c.half*x-s*y*.89,y:c.y-c.half*y+s*x*.89,vx:.75*x-s*y,vy:.75*y+s*x,t:seconds,r:rand(.8,1.4)})
   }
  }
 }
 for(let i=plumes.length-1;i>=0;i--){
  const m=plumes[i],a=seconds-m.t;
  if(a>.89||a<0){plumes.splice(i,1);continue}
  flat(m.x+m.vx*a,m.y+m.vy*a,.13+a*.27);
  sprite(art.puff,0,0,(.25+a*2.7)*m.r,.29+a*1.59,(.065+storm*.086)*(1-a/.89))
 }
}

let highlights;
function softFilm(){
 const w=Math.ceil(sw/6),h=Math.ceil(sh/6);
 if(!highlights||highlights.width!==w||highlights.height!==h)highlights=surface(w,h,()=>{});
 const ctx=highlights.getContext('2d');
 ctx.drawImage(screenCanvas,0,0,w,h);
 ctx.globalCompositeOperation='multiply';ctx.drawImage(highlights,0,0);ctx.globalCompositeOperation='source-over';
 g.save();g.setTransform(1,0,0,1,0,0);
 g.globalCompositeOperation='soft-light';g.globalAlpha=.16;box(0,0,sw,sh,'#465fa4');
 g.globalCompositeOperation='screen';
 if('filter' in ctx){
  ctx.filter='blur(1.25px)';ctx.globalCompositeOperation='copy';
  ctx.drawImage(highlights,0,0);ctx.filter='none';ctx.globalCompositeOperation='source-over'
 }
 g.globalAlpha=quality===2?.16:.11;
 g.drawImage(highlights,0,0,sw,sh);
 if(quality===2){
  g.globalAlpha=.03;
  g.drawImage(highlights,sw*.013,0,sw,sh);
  g.drawImage(highlights,-sw*.013,0,sw,sh)
 }
 g.restore()
}
