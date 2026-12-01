import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NIGHTMARE_IDS,MASTERPIECE_PILOTS,MASTERPIECE_GUARDIANS} from './boss-sculpt.mjs';
import {BOSSES} from './rpg.mjs';
import {objects,organicSweep} from './renderer.mjs';
import {inspectGLB} from './asset-contract.mjs';
import {makeNightmareBoss} from './boss-art.mjs';
const catalog=JSON.parse(readFileSync('assets-3d/catalog.json'));
assert.deepEqual([...NIGHTMARE_IDS].sort(),BOSSES.map(b=>b.id).sort());
const motion={phase:1.2,blend:.8,strideWave:.6,angle:0};
let triangles=0;
for(const kind of NIGHTMARE_IDS){
 const e={type:'b',kind,x:0,y:0,alive:true,facing:0,mode:'idle',hitFlash:0,phase:1};
 const s={time:0,objects:[e]},old=objects(s),mesh=objects(s,()=>false,()=>null,true);
 assert.notDeepEqual(mesh,old);assert(mesh.length>0&&mesh.length%27===0&&mesh.every(Number.isFinite));
 let min=Infinity,max=-Infinity,radius=0;
 for(let i=0;i<mesh.length;i+=9){min=Math.min(min,mesh[i+1]);max=Math.max(max,mesh[i+1]);radius=Math.max(radius,Math.hypot(mesh[i],mesh[i+2]));assert(Math.abs(Math.hypot(...mesh.subarray(i+3,i+6))-1)<1e-5);assert(mesh[i+8]>=0&&mesh[i+8]<32);}
 assert(min>=-.06&&max<2.85&&radius<1.45,kind+' bounds '+[min,max,radius]);
 const {bytes,height}=makeNightmareBoss(kind),g=inspectGLB(bytes);
 assert(Math.abs(height-(max-min))<1e-6);assert(height>.8&&height<2.9);
 assert(g.skins[0].joints.length>=14);assert.deepEqual(g.animations.map(a=>a.name),['Idle','Walk','Attack','Recover','Hit']);
 assert(g.materials.every(m=>/^DD_Surface_[0-9]+$/.test(m.name)));
 assert.notDeepEqual(Buffer.from(bytes),readFileSync('assets-3d/'+catalog.creatures[kind].file));
 assert.deepEqual(makeNightmareBoss(kind).bytes,bytes);
 const moving=objects({...s,time:.75,objects:[{...e,mode:'chase'}]},()=>false,()=>motion,true);assert(moving.every(Number.isFinite));assert(moving.length>0);
 triangles+=mesh.length/27;
}
console.log('PASS 12 new nightmare boss sculptures and GLBs; '+triangles+' triangles; original asset archives unchanged');

assert.deepEqual(MASTERPIECE_PILOTS,['rootmother','glassqueen','astronomer']);
const tube=[];organicSweep(tube,[[0,0,0,.1,.07],[0,.2,0,.09,.08],[.1,.4,.05,.05,.035],[.15,.5,.08,.012,.012]],28,12);assert.equal(tube.length/27,96);assert(tube.every(Number.isFinite));for(let i=0;i<tube.length;i+=9)assert(Math.abs(Math.hypot(...tube.slice(i+3,i+6))-1)<1e-5);
for(const kind of MASTERPIECE_PILOTS){for(const mode of ['idle','chase','windup','recover'])for(const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2]){const e={type:'b',kind,x:3.5,y:3.5,alive:true,facing:angle,mode,hitFlash:0,phase:1,timer:.4,markX:4.5,markY:3.5};const state={time:.5,level:kind==='rootmother'?2:kind==='glassqueen'?10:11,map:['#######','#.....#','#.....#','#.....#','#.....#','#.....#','#######'],objects:[e]};const raw=objects(state,()=>false,()=>({...motion,angle}),true,false);assert(raw.every(Number.isFinite)&&raw.length%27===0);for(let i=0;i<raw.length;i+=9)assert(Math.abs(Math.hypot(...raw.subarray(i+3,i+6))-1)<1e-5);}}
console.log('PASS 8.1 pilot continuous sweeps and 48 pose samples');

// A closed planar orbit shares the exact first ring and has no end caps.
const orbit=[];organicSweep(orbit,Array.from({length:25},(_,i)=>{const a=i*2*Math.PI/24;return [0,1+Math.cos(a)*.3,Math.sin(a)*.3,.015,.013];}),19,8);assert.equal(orbit.length/27,384);assert(orbit.every(Number.isFinite));const first=orbit.slice(0,8*54),last=orbit.slice(-8*54);const vertexKeys=a=>new Set(Array.from({length:a.length/9},(_,i)=>a.slice(i*9,i*9+3).join(',')));const firstKeys=vertexKeys(first),lastKeys=vertexKeys(last);assert.equal([...firstKeys].filter(k=>lastKeys.has(k)).length,8);console.log('PASS closed orbital seam, 8 exact shared vertices, no cap triangles');

assert.deepEqual([...MASTERPIECE_PILOTS,...MASTERPIECE_GUARDIANS].sort(),[...NIGHTMARE_IDS].sort());
for(const kind of MASTERPIECE_GUARDIANS){const state={time:.5,level:NIGHTMARE_IDS.indexOf(kind),map:['#######','#.....#','#.....#','#.....#','#.....#','#.....#','#######'],objects:[]};for(const mode of ['idle','chase','windup','recover'])for(const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2]){const e={type:'b',kind,x:3.5,y:3.5,alive:true,facing:angle,mode,hitFlash:0,phase:1,timer:.4,markX:4.5,markY:3.5};state.objects=[e];const raw=objects(state,()=>false,()=>({...motion,angle}),true,false);assert(raw.length>0&&raw.every(Number.isFinite)&&raw.length%27===0);}}
console.log('PASS 8.1 nine remaining guardians, 144 sampled pose configurations');
