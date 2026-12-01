import assert from 'node:assert/strict';
import {ORGANIC_KEYS,organicAnimation,attackEnvelope,recoverEnvelope,deathScale,solveLimb,limbRotations} from './organic-animation.mjs';
import {createMotionTracker} from './enemy-motion.mjs';
import {AUTHENTIC_IDS} from './enemy-sculpt.mjs';
import {NIGHTMARE_IDS} from './boss-sculpt.mjs';
import {makeAuthenticCreature} from './creature-art.mjs';
import {makeNightmareBoss} from './boss-art.mjs';
import {inspectGLB} from './asset-contract.mjs';
import {objects} from './renderer.mjs';
assert.equal(attackEnvelope(0),0);assert(attackEnvelope(.75)<0);assert.equal(attackEnvelope(1),1);assert.equal(recoverEnvelope(0),1);assert.equal(recoverEnvelope(1),0);
assert.equal(deathScale(0),1);assert(deathScale(1)>.1&&deathScale(1)<.2);
let tracks=0;
for(const kind of [...AUTHENTIC_IDS,...NIGHTMARE_IDS]){
 const boss=NIGHTMARE_IDS.includes(kind),{bytes}=boss?makeNightmareBoss(kind):makeAuthenticCreature(kind),g=inspectGLB(bytes),offset=28+new DataView(bytes.buffer).getUint32(12,true),d=new DataView(bytes.buffer);
 const values=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView];return Array.from({length:a.count},(_,j)=>Array.from({length:4},(_,k)=>d.getFloat32(offset+(v.byteOffset??0)+j*16+k*4,true)));};
 const clips=Object.fromEntries(g.animations.map(a=>[a.name,a]));
 for(const a of g.animations)for(const sampler of a.samplers){assert.equal(g.accessors[sampler.input].count,ORGANIC_KEYS);const v=values(sampler.output);assert.equal(v.length,ORGANIC_KEYS);for(const q of v)assert(Math.abs(Math.hypot(...q)-1)<1e-5);if(['Idle','Walk'].includes(a.name))assert(v[0].every((x,k)=>Math.abs(x-v.at(-1)[k])<1e-6));tracks++;}
 const attack=clips.Attack,recover=clips.Recover;
 for(const c of attack.channels){const r=recover.channels.find(r=>r.target.node===c.target.node);assert(r);const a=values(attack.samplers[c.sampler].output).at(-1),b=values(recover.samplers[r.sampler].output)[0];assert(a.every((x,k)=>Math.abs(x-b[k])<1e-6));}
 const tr=createMotionTracker(),e={type:boss?'b':'m',kind,x:2,y:2,facing:0,alive:true,mode:'patrol',hitFlash:0};tr.sample(e,0);e.alive=false;const initial=tr.sample(e,.1),half=tr.sample(e,.46);assert(initial.deathActive&&initial.deathScale===1&&half.deathActive&&half.deathScale<1);
 const mesh=objects({time:.46,objects:[e]},()=>false,()=>half);assert(mesh.length&&mesh.every(Number.isFinite));assert(!tr.sample(e,1).deathActive);assert(!createMotionTracker().sample(e,0).deathActive);assert.equal(objects({time:1,objects:[e]}).length,0);
}
console.log('PASS 32 organic GLBs, '+tracks+' normalized quaternion tracks, loop seams, attack/recovery continuity and transient death');

// Fixed segment lengths, unreachable targets, mirrored bend planes and normalized rotations.
let ikCases=0;for(const sign of [-1,1]){const hip=[0,.54,sign*.16],knee=[.045,.27,sign*.17],foot=[0,.105,sign*.15],dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));for(let i=0;i<=100;i++){const a=i*Math.PI*2/100;for(const reach of [.06,.15,1]){const target=[Math.cos(a)*reach,.105+Math.max(0,Math.sin(a))*.06,sign*.15+Math.sin(a)*reach],s=solveLimb(hip,knee,foot,target),q=limbRotations(hip,knee,foot,target);assert(s&&q);assert(Math.abs(dist(hip,s.knee)-dist(hip,knee))<1e-6);assert(Math.abs(dist(s.knee,s.foot)-dist(knee,foot))<1e-6);assert(Math.abs(Math.hypot(...q.upper)-1)<1e-6);assert(Math.abs(Math.hypot(...q.lower)-1)<1e-6);if(!s.clamped)assert(dist(s.foot,target)<1e-6);ikCases++;}}}assert.equal(ikCases,606);console.log('PASS analytic two-link IK: 606 reachable/unreachable targets, fixed lengths and normalized rotations');
