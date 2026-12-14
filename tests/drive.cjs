// Run with Node.js. The simulation does not need a browser, sound device or GPU.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),www=fs.existsSync(path.join(root,'dist','index.html'))?path.join(root,'dist'):root;
const read=file=>fs.readFileSync(path.join(www,file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script defer src="([^"?]+)/g),m=>m[1]);
const noop=()=>{},elements=new Map();
function make(){return {style:{},classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,append:noop,appendChild:noop,setAttribute:noop,querySelector:make,querySelectorAll:()=>[],getContext:()=>({})}}
const document={...make(),body:make(),createElement:make,getElementById(id){if(!elements.has(id))elements.set(id,make());return elements.get(id)}};
const game=vm.createContext({document,window:{addEventListener:noop},assert,console,setTimeout:noop,clearTimeout:noop,addEventListener:noop,localStorage:{getItem:()=>null,setItem:noop},near:()=>true,visible:()=>true});
for(const f of scripts){
 new vm.Script(read(f),{filename:f});
 if(f!=='scene.js')vm.runInContext(read(f),game,{filename:f})
}
vm.runInContext(`
assert.equal(dests.length,20);
assert.equal(hot6,false);
const p6={...pos};
for(const [name,x,y,a] of dests.slice(15)){
 const actor={x,y,a,vx:0,vy:0};curbs(actor);assert(hypot(actor.x-x,actor.y-y)<.2,'Blocked spawn: '+name);
}
Object.assign(pos,{x:2,y:24,a:0,vx:0,vy:-25,spin:0});
const struck={x:2,y:19.3,a:0,park:true,v:0},second={x:2,y:13.9,a:0,park:true,v:0};
parked.push(struck,second);contact(pos,struck);
assert(struck.damage>.5);assert(!pos.damage);assert(parts6.length>0);
for(let t=0;t<40;t++){seconds+=.01;stepWrecks(.01);debris6(.01)}
assert(second.damage>0,'Missing secondary impact');assert(!pos.damage);
clearWrecks();parked.splice(-2);reset6();
Object.assign(pos,{x:2,y:24,a:0,vx:0,vy:-25,spin:0});
const sideHit={x:3.2,y:20.7,a:PI/2,v:4};
contact(pos,sideHit);assert(abs(sideHit.spin)>1);assert(!pos.damage);
clearWrecks();reset6();
for(let i=0;i<800;i++)chase6(.01,42,true);
assert.equal(heat6,0);
hot6=true;
for(let i=0;i<800;i++){pos.x=2;pos.y=-.36*i;chase6(.01,36,false)}
assert.equal(heat6,5);assert(patrol6.every(c=>c.active));
for(let i=0;i<1550;i++)chase6(.01,0,false);
assert.equal(heat6,0);assert(patrol6.every(c=>!c.active));
reset6();Object.assign(pos,{x:-231,y:576,speed:14,slip:6,vx:14,vy:0});drift=1;
assert(roadSlip6()>.8);
for(let n=0;n<420;n++)northStep(.01);
assert(chain6>4&&combo6>500);assert.equal(heat6,0);
bank6();assert(best6>500);assert.equal(combo6,0);
Object.assign(pos,p6);hot6=false;reset6();drift=0;held.boost=true;
for(let n=0;n<500;n++)update(.01);
assert(Number.isFinite(pos.x+pos.y+pos.a+pos.vx+pos.vy));assert(!pos.damage);assert(charge5<.2);
console.log('OK: spawns, chain collision, side impact, player immunity, pursuit, drift, turbo');
`,game,{timeout:15000})
