// Deterministic station switching and fallback tests with simulated media events.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),www=fs.existsSync(path.join(root,'dist','index.html'))?path.join(root,'dist'):root;
const elements=new Map(),events={},noop=()=>{};
function make(){return {style:{},hidden:true,classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,append:noop,appendChild:noop,setAttribute:noop,querySelector:make,querySelectorAll:()=>[],getContext:()=>({})}}
const document={...make(),hidden:false,body:make(),createElement:make,getElementById(id){if(!elements.has(id))elements.set(id,make());return elements.get(id)}};
const game=vm.createContext({document,art:{},resized:false,sc:21,sw:844,sh:390,window:{addEventListener:noop},assert,console,setTimeout:()=>1,clearTimeout:noop,addEventListener:(k,fn)=>events[k]=fn,localStorage:{getItem:()=>null,setItem:noop},near:()=>true,visible:()=>true,events,noop});
for(const [,file] of fs.readFileSync(path.join(www,'index.html'),'utf8').matchAll(/<script defer src="([^"?]+)/g)){
 if(file!=='scene.js')vm.runInContext(fs.readFileSync(path.join(www,file),'utf8'),game,{filename:file})
}
vm.runInContext(`(async()=>{
 const node=()=>({gain:{setTargetAtTime:noop},start:noop,stop:noop,connect:noop,disconnect:noop});
 globalThis.Audio=class{play(){return Promise.resolve()}pause(){this.stopped=true}load(){}removeAttribute(){}canPlayType(){return ''}};
 globalThis.fetch=async url=>({arrayBuffer:async()=>new ArrayBuffer(16)});
 audio={state:'running',currentTime:1,createMediaElementSource:node,createBufferSource:node,decodeAudioData:async()=>({})};
 songGain=node();gain=node();$('musicLevel').value=35;$('carLevel').value=10;
 assert.equal(feeds.length,7);
 for(let i=4;i<11;i++){selectRadio(i);assert(stream.media.src.startsWith('https://'));stream.media.onplaying();assert.equal(airState,'В эфире')}
 selectRadio(4);const old=stream.media;selectRadio(5);assert(old.stopped);old.onerror();old.onplaying();assert.equal(station,5);assert.equal(airState,'Подключение…');
 stream.media.onerror();assert(!stream.node);stream.media.onplaying();
 events.offline();await new Promise(r=>reserve.then(r));await Promise.resolve();
 assert(!stream&&song&&retryRadio);events.online();stream.media.onplaying();assert(!song);
 paused=true;syncMix();assert(!stream);paused=false;syncMix();assert(stream);
 $('musicLevel').value=0;syncMix();assert(!stream);
 selectRadio(4);for(let n=0;n<4;n++)stream.media.onerror();assert(!stream&&retryRadio);
 selectRadio(0);assert(!isLive()&&!retryRadio);selectRadio(-1);assert.equal(station,10);
 console.log('OK: 7 feeds, stale events, direct mode, reserve, reconnect, pause, mute, retry and wrap');
})()`,game).catch(e=>{console.error(e);process.exitCode=1})
