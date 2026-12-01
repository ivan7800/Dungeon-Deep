import assert from 'node:assert/strict';
import {MOTION_IDS,createMotionTracker,gaitProfile,turnToward} from './enemy-motion.mjs';
import {TYPES} from './combat.mjs';
import {animationRole,clipRate} from './three-bridge.mjs';
import {objects} from './renderer.mjs';
import {create} from './world.mjs';
assert.deepEqual([...MOTION_IDS].sort(),Object.keys(TYPES).sort());
assert.equal(new Set(MOTION_IDS).size,32);
for(const [kind,p] of Object.entries(TYPES)){
 const tracker=createMotionTracker(),e={kind,mode:'patrol',facing:0,x:2,y:2},before=JSON.stringify(e);
 const first=tracker.sample(e,0,p.speed);assert.equal(animationRole(e,first),'idle');assert.equal(JSON.stringify(e),before);
 e.facing=Math.PI;let m=tracker.sample(e,.05,p.speed);assert(Math.abs(m.angle)<=gaitProfile(kind).turn*.05+1e-8);assert.equal(animationRole(e,m),'idle');
 e.x+=p.speed*.05;m=tracker.sample(e,.10,p.speed);assert(m.moving);assert.equal(animationRole(e,m),'walk');assert(Math.abs(m.speed-p.speed)<1e-8);assert(Math.abs(m.phase-p.speed*.05/m.stride*2*Math.PI)<1e-8);assert(clipRate('walk',1,p,m)>0);
 e.mode='windup';e.hitFlash=.1;m=tracker.sample(e,.15,p.speed);assert.equal(m.angle,e.facing);assert.equal(animationRole(e,m),'attack');assert(!m.moving);
 e.mode='recover';m=tracker.sample(e,.20,p.speed);assert.equal(animationRole(e,m),'recover');
 e.mode='patrol';e.hitFlash=0;m=tracker.sample(e,.25,p.speed);assert.equal(animationRole(e,m),'idle');
 e.x+=10;m=tracker.sample(e,.30,p.speed);assert.equal(m.speed,0);assert.equal(m.phase,0);
 const s=create();const actor={...e,x:2.5,y:2.5,alive:true,type:'m',mode:'patrol',phase:1};s.objects=[actor];const q=objects(s,()=>false,()=>m);assert(q.length&&q.every(Number.isFinite));
}
assert(Math.abs(turnToward(Math.PI-.02,-Math.PI+.02,.1)-(Math.PI+.02))<1e-8);
console.log('PASS 32 creature gait profiles, stationary/actual movement/attack/recovery/teleport and WebGL mesh');
