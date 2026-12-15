'use strict';
// Each front has independent precipitation, visibility, wind and surface moisture.
const fronts8=[
 [0,0,0,0],[.17,.045,.045,0],[.57,.14,.21,.03],[1,.59,.97,.05],
 [0,0,.022,0],[.37,.19,.3,.86],[.023,.88,.04,.16],[.29,.21,.49,1]
];
const air8={travel:0,fog:.065,gust:.07,rain:0,temperature:-8,snow:.26,ice:0,depth:.18,state:1,wind:0};
function weather8(dt){
 const a=air8;
 // Keep the route reproducible for replays. Snow squalls build, clear and return.
 let k=climate;
 if(!k){
  const cycle=floor(seconds/280),part=floor(seconds%280/35);
  k=(cycle%2?[1,6,5,7,2,3,1,4]:[1,2,3,1,6,7,5,4])[part];
 }
 a.state=k;
 const temp=[0,-8,-6,-12,-11,-1,-3,-2][k]+sky.sun*(k===7?1:2.4);
 a.temperature+=(temp-a.temperature)*(1-exp(-dt*(climate?.52:.087)));
 const [s,f,w,r]=fronts8[k],u=1-exp(-dt*(climate?1.48:.19));
 storm+=(s-storm)*u;a.snow=storm;
 a.fog+=(f-a.fog)*u;a.gust+=(w-a.gust)*u;a.rain+=(r-a.rain)*u;
 a.travel=(a.travel+dt*(1.24+2.85*a.gust+a.wind*.71))%16500;
 a.wind=a.gust*(.79+.2*sin(seconds*.93)+.13*sin(seconds*2.7))*cos(seconds*.041);
 a.ice+=((k===7?1:0)-a.ice)*dt*.12;
 a.depth=clamp(a.depth+dt*(storm*(1-a.rain)*.009-a.rain*.013-.0011),0,1)
}
function report8(){
 const weather=$('climate'),key=climate+'-'+air8.state+'-'+round(air8.temperature);
 const label=['','Снег','Снегопад','Метель','Ясно','Мокрый снег','Туман','Ледяной дождь'][air8.state];
 if(weather.lastKey8===key)return;
 weather.lastKey8=key;
 $('forecast').textContent=String(round(air8.temperature)).replace('-','−')+'° · '+label;
 weather.querySelector('span').textContent=climates[climate];
 weather.title=climate?climates[climate]:'Автоматически · '+climates[air8.state]
}
function veil8(){
 const f=air8.fog;
 if(f<.025||garage7(pos.x,pos.y))return;
 g.save();g.resetTransform();g.globalCompositeOperation='screen';
 const gradient=g.createLinearGradient(0,0,0,sh);
 gradient.addColorStop(0,'#8fa6c3');gradient.addColorStop(.65,'#51677d');gradient.addColorStop(1,'#243b54');
 g.globalAlpha=f*(.34+.16*sky.sun);box(0,0,sw,sh,gradient);
 for(let i=0;i<4;i++){
  const t=(i*.349+seconds*.017)%1.6;
  sprite(art.fog,sw*(1.34-t),sh*(.36+.32*sin(seconds*.13+i*7.7)),sw*1.12,sh*.56,f*.12)
 }
 g.restore()
}
// Public spaces react to time of day and weather in both renderers.
function city8(){
 const rush=exp(-(((gameHour()-18)/2)**2))+exp(-(((gameHour()-8)/1.6)**2));
 const count=storm>.77||air8.rain>.7?1:2+round(rush*3);
 for(const b of stops){
  if(!visible(b.x,b.y,17))continue;
  const phase=(seconds*.82+abs(b.y))%42;
  for(let i=0;i<count;i++){
   const t=(phase+i*7)%42;
   const y=b.y+clamp(t-12,-11,0)+max(0,t-29)*.87;
   pedestrian(b.x+1.6+i*.24,y+.46*i,.94+i*.025,(i+4)%5,t<12||t>29?2:1,t<12||t>29?floor(10*t)%12:0)
  }
 }
 // Maintenance workers clear the edges of the pavement in short sweeps.
 for(const b of houses){
  if(!visible(b.x,b.y,21)||b.variant%2||b.x>0&&sky.sun<.15)continue;
  const side=b.x%84< -42||b.x%84>0&&b.x%84<42?-1:1;
  const x=b.x+(b.w*.5+1.06)*side;
  const t=(seconds*.59+abs(b.y))%30,y=b.y+abs(t-15)-7;
  if(!visible(x,y,5)||min(road(x,y).v,road(x,y).h)>12.5)continue;
  const a=sin(seconds*2.56+b.x),u=x+side*(.8+.41*a);
  pedestrian(x,y,1.04,0,side>0?1:3,floor(t*6)%12);
  strut(x,y,1.02,u,y+.21,.13,.048,'#896849');
  local(u,y,0,.11);box(-.17,-.19,.33,.79,'#ee7933');sprite(art.puff,.24*side,.22,.71,.9,.42)
 }
}
