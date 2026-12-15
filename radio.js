'use strict';
// The browser connects only to the selected broadcaster. Never download a
// continuous broadcast through decodeAudioData, or cache live audio.
const feeds=[
 ['Русское Радио','rusradio.hostingradio.ru/rusradio128.mp3','rusradio.hostingradio.ru/rusradio96.aacp'],
 ['Авторадио','gpm.hostingradio.ru/gpm-avtoradio495.aacp','srv01.gpmradio.ru/stream/air/aac/64/100','hls-01-gpm.hostingradio.ru/avtoradio495/128/playlist.m3u8'],
 ['Европа Плюс','ep256.hostingradio.ru:8052/europaplus256.mp3','epdop.hostingradio.ru:8033/europaplus32.aacp','hls-01-regions.emgsound.ru/11_msk/96/playlist.m3u8'],
 ['Радио Рекорд','radiorecord.hostingradio.ru/rr_main96.aacp'],
 ['Наше Радио','nashe1.hostingradio.ru/nashe-128.mp3'],
 ['DFM','dfm.hostingradio.ru/dfm128.mp3','dfm.hostingradio.ru/dfm96.aacp'],
 ['Relax FM','srv01.gpmradio.ru/stream/air/aac/64/200','srv21.gpmradio.ru:8443/stream/air/aac/64/200','hls-01-gpm.hostingradio.ru/relaxfm495/playlist.m3u8']
];
const firstFM=stations.length;
for(const [name,...paths] of feeds)stations.push([name,null,null,paths.map(p=>'https://'+p)]);
const presetCount=stations.length;
let stream=null,radioHiss,reserve,airState='',trackName='',retryRadio=0;
function isLive(){return !!stations[station]?.[3]}
function radioLabel(){
 const name=stations[station][0],on=+$('musicLevel').value>0;
 const state=!on?'Звук выключен':paused?'Пауза':airState||(isLive()?'Нажми для запуска':'Моя музыка');
 $('radio').querySelector('span').textContent=name;
 $('fmStatus').textContent=name+' · '+(trackName&&on&&!paused?trackName:state);
 $('fmMute').textContent=on?'Выключить':'Включить';
 $('airTitle').textContent=trackName||name+(state==='В эфире'?'':' · '+state);
 $('airBadge').hidden=!isLive()||!on||!$('receiver').hidden;
 $('fm').classList.toggle('live',!!stream&&airState==='В эфире');
 $('fmList').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String((i+firstFM)%presetCount===station)))
}
function openRadio(){
 $('switches').hidden=true;
 const list=$('fmList');list.textContent='';
 for(let i=firstFM;i<presetCount+firstFM;i++){
  const index=i%presetCount,b=document.createElement('button');
  b.textContent=stations[index][0];b.onclick=()=>{selectRadio(index);closeRadio()};list.appendChild(b)
 }
 $('receiver').hidden=false;$('fm').setAttribute('aria-expanded','true');radioLabel()
}
function closeRadio(){
 $('receiver').hidden=true;$('fm').setAttribute('aria-expanded','false');radioLabel()
}
function toggleRadio(){if($('receiver').hidden)openRadio();else closeRadio()}
$('fm').onclick=$('airBadge').onclick=toggleRadio;
$('fmClose').onclick=closeRadio;
$('fmPrev').onclick=()=>selectRadio(station-1);
$('fmNext').onclick=()=>selectRadio(station+1);
$('fmMute').onclick=()=>$('music').click();
$('radio').onclick=()=>{setPause(false);openRadio()};
$('dashboard').addEventListener('click',closeRadio);
function stopLocal(){
 radioVersion++;loadingSong=false;
 if(song){song.onended=null;song.stop();song.disconnect();song=null}
}
function selectRadio(i){
 stopLocal();stopStream();station=(i+stations.length)%stations.length;
 if(!+$('musicLevel').value)$('musicLevel').value=previousMusic;
 unlock();radioLabel();if(ready)saveDrive()
}
function reserveTrack(){
 if(!reserve)reserve=fetch('a/midnight.mp3').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).catch(e=>{reserve=null;throw e});
 return reserve
}
function stopStream(){
 clearTimeout(retryRadio);retryRadio=0;
 const old=stream;stream=null;airState=trackName='';
 if(!old)return;
 clearTimeout(old.timeout);clearTimeout(old.poll);old.request?.abort();
 old.media.pause();old.media.removeAttribute('src');old.media.load();old.node?.disconnect()
}
function radioSync(){
 if(!audio||!isLive()||paused||document.hidden||!+$('musicLevel').value){
  if(stream||retryRadio)stopStream()
 }else if(!stream&&!retryRadio)startStream();
 radioLabel()
}
function offlineRadio(){
 stopStream();airState='Нет сигнала · Lo-fi';
 retryRadio=setTimeout(retryLive,45000);
 playLocal(0);radioLabel()
}
function retryLive(){
 if(!retryRadio)return;
 clearTimeout(retryRadio);retryRadio=0;radioSync()
}
addEventListener('online',retryLive);
addEventListener('offline',()=>{if(stream)offlineRadio()});
function startStream(index=0,direct=false){
 const url=stations[station][3][index];
 if(!url||index===0&&typeof navigator!=='undefined'&&navigator.onLine===false)return offlineRadio();
 stopStream();reserveTrack().catch(()=>{});
 const media=new Audio(),item=stream={media,url};
 if(url.endsWith('.m3u8')&&!media.canPlayType('application/vnd.apple.mpegurl'))return startStream(index+1);
 // Use a gain node for Safari when the station permits CORS. Otherwise
 // leave the live audio entirely under the native player's control.
 if(!direct&&audio.createMediaElementSource){
  try{media.crossOrigin='anonymous';item.node=audio.createMediaElementSource(media);
   item.node.connect(songGain)}
  catch{return startStream(index,true)}
 }
 airState='Подключение…';radioLabel();
 const fail=()=>{
  if(stream!==item)return;
  if(item.played)return offlineRadio();
  if(item.node)return startStream(index,true);
  startStream(index+1)
 };
 const watch=()=>{
  if(stream!==item||item.timeout)return;
  item.timeout=setTimeout(fail,item.played?6500:5200)
 };
 media.onerror=media.onended=fail;
 media.onwaiting=watch;
 media.onplaying=()=>{
  if(stream!==item)return;
  clearTimeout(item.timeout);item.timeout=0;
  if(item.played)return;
  item.played=true;stopLocal();airState='В эфире';radioLabel();nowPlaying(item);item.timeout=setTimeout(fail,9500)
 };
 media.ontimeupdate=()=>{
  if(stream!==item||item.last===media.currentTime)return;
  item.last=media.currentTime;
  if(item.played){clearTimeout(item.timeout);item.timeout=setTimeout(fail,9500)}
 };
 media.preload='none';media.src=url;
 radioMix(+$('musicLevel').value*.004,audio.currentTime);
 watch();
 media.play().catch(e=>{
  if(stream!==item)return;
  if(e.name==='NotAllowedError'){stopStream();airState='Нажми для запуска';radioLabel();return}
  fail()
 })
}
function radioMix(level,t){
 const tunnel=stream?.played&&inTunnel6();
 if(radioHiss)radioHiss.gain.setTargetAtTime(tunnel?level*(.025+.015*sin(seconds*11)):0,t,.08);
 if(!stream)return;
 const v=clamp(level*(tunnel?.55:1),0,1);
 if(!stream.node){stream.media.muted=!v;try{stream.media.volume=v}catch{}}
 else if(tunnel)songGain.gain.setTargetAtTime(v,t,.09)
}
// Only use a title reported by this mount. Never guess a title from a
// schedule, which may belong to a different region or advertising break.
async function nowPlaying(item){
 if(typeof AbortController==='undefined'||typeof URL==='undefined')return;
 const u=new URL(item.url);
 if(!u.hostname.endsWith('.hostingradio.ru')||u.pathname.endsWith('.m3u8'))return;
 const controller=item.request=new AbortController(),timer=setTimeout(()=>controller.abort(),4200);
 try{
  const r=await fetch(u.origin+'/status-json.xsl',{signal:controller.signal,credentials:'omit'});
  if(!r.ok||!r.headers.get('content-type')?.includes('json'))throw Error();
  const s=(await r.json()).icestats?.source;
  const info=[s].flat().find(o=>o?.listenurl?.endsWith(u.pathname));
  if(item!==stream)return;if(!info)throw Error();
  trackName=[info.artist,info.title].filter(Boolean).join(' — ').slice(0,120);
  radioLabel();item.poll=setTimeout(()=>nowPlaying(item),25000)
 }catch{if(stream===item){trackName='';radioLabel()}}
 finally{clearTimeout(timer)}
}
