import assert from 'node:assert/strict';
import {create} from './world.mjs';
import {creatureVisualFit,objects} from './renderer.mjs';
import {TYPES,combatTiming} from './combat.mjs';
import {effectiveMap} from './doors.mjs';
import {makeNightmareBoss} from './boss-art.mjs';
import {inspectGLB} from './asset-contract.mjs';
const room={level:0,map:['#######','#.....#','#.....#','#.....#','#.....#','#.....#','#######']};
for(const kind of Object.keys(TYPES)){const e={kind,x:3.5,y:3.5};assert.equal(creatureVisualFit(room,e),1);const fit=creatureVisualFit(room,{...e,x:1.21});assert(fit>=.75&&fit<=1);assert.equal(creatureVisualFit({},e),1);}
const s=create(1),e=s.objects.find(o=>o.kind==='saltking'),before=JSON.stringify(s);
assert(creatureVisualFit(s,e)<=.92);const pose={angle:0,phase:0,blend:0,strideWave:0};const state={...s,objects:[e]},raw=objects(state,()=>false,()=>pose,true,false),fitted=objects(state,()=>false,()=>pose,true);
assert.equal(raw.length,fitted.length);assert(Math.max(...fitted.filter((_,i)=>i%9===1))<2.25);assert.equal(JSON.stringify(s),before);
console.log('PASS bounded proportional visual fit, open rooms unchanged, low ceiling and no state mutation');

// The worst residual offender is re-sculpted, not further shrunk at runtime.
{
 const s=create(9),original=s.objects.find(o=>o.kind==='leviathan'),map=effectiveMap(s),before=JSON.stringify(s);let poses=0;
 for(const phase of [1,2])for(let k=0;k<8;k++)for(const mode of ['idle','chase','windup','recover']){
  const angle=k*Math.PI/4,e={...original,mode,facing:angle,phase},timing=combatTiming(s,e);e.timer=mode==='windup'?timing.windup*.20:mode==='recover'?timing.recovery*.5:0;
  const state={...s,time:.75,objects:[e]},motion={angle,phase:1.2,blend:mode==='chase'?1:0,strideWave:mode==='chase'?.65:0};
  const n=objects(state,()=>true,()=>motion,true).length,mesh=objects(state,()=>false,()=>motion,true).subarray(n),raw=objects(state,()=>false,()=>motion,true,false).subarray(n);
  assert(mesh.length>0&&mesh.length===raw.length&&mesh.every(Number.isFinite));for(let i=0;i<mesh.length;i+=9){assert.equal(map[Math.floor(mesh[i+2])]?.[Math.floor(mesh[i])],'.');assert(Math.hypot(raw[i]-e.x,raw[i+2]-e.y)<.66);assert(mesh[i+1]>=0&&mesh[i+1]<3.2);}
  poses++;
 }
 assert.equal(poses,64);assert.equal(JSON.stringify(s),before);
 const {bytes,height}=makeNightmareBoss('leviathan'),g=inspectGLB(bytes);assert(height>1.2&&height<1.5);assert.equal(g.skins[0].joints.length,26);assert.deepEqual(g.animations.map(a=>a.name),['Idle','Walk','Attack','Recover','Hit']);
 console.log('PASS compact Leviathan: 64 sampled WebGL spawn poses, no solid-cell vertices, 26 bones, five clips');
}

// Compact silhouettes maintain the original encounter and fit the sampled spawn poses.
for(const [level,kind] of [[3,'colossus'],[4,'drownedking'],[11,'astronomer']]){
 const s=create(level),original=s.objects.find(o=>o.kind===kind),map=effectiveMap(s),before=JSON.stringify(s);let poses=0;
 for(const phase of [1,2])for(let k=0;k<8;k++)for(const mode of ['idle','chase','windup','recover']){
  const angle=k*Math.PI/4,e={...original,mode,facing:angle,phase},timing=combatTiming(s,e);e.timer=mode==='windup'?timing.windup*.20:mode==='recover'?timing.recovery*.5:0;
  const state={...s,time:.75,objects:[e]},motion={angle,phase:1.2,blend:mode==='chase'?1:0,strideWave:mode==='chase'?.65:0};
  const n=objects(state,()=>true,()=>motion,true).length,mesh=objects(state,()=>false,()=>motion,true).subarray(n);assert(mesh.length>0&&mesh.every(Number.isFinite));for(let i=0;i<mesh.length;i+=9){assert.equal(map[Math.floor(mesh[i+2])]?.[Math.floor(mesh[i])],'.');assert(mesh[i+1]>=0&&mesh[i+1]<3.4);}poses++;
 }
 assert.equal(poses,64);assert.equal(JSON.stringify(s),before);const {bytes,height}=makeNightmareBoss(kind),g=inspectGLB(bytes);assert(height>1.5);assert(g.skins[0].joints.length>=14);assert.deepEqual(g.animations.map(a=>a.name),['Idle','Walk','Attack','Recover','Hit']);console.log('PASS compact '+kind+': 64 sampled WebGL spawn poses, no solid-cell vertices');
}
