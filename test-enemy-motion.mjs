import assert from 'node:assert/strict';
import {MOTION_IDS,createMotionTracker,gaitProfile,turnToward,footContact,easedFit,encounterProfile,bossBodyPose,createEncounterTracker} from './enemy-motion.mjs';
import {TYPES} from './combat.mjs';
import {animationRole,clipRate,clipPhase} from './three-bridge.mjs';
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

// Directional stance, continuous swing, and same-frame changes must remain visual only.
for(const kind of MOTION_IDS){
 const g=gaitProfile(kind),tracker=createMotionTracker(),e={kind,x:2,y:2,facing:0,alive:true,mode:'chase',timer:0};tracker.sample(e,0,1,.75);
 e.x-=.05;let m=tracker.sample(e,.05,1,1);assert(m.moving&&Math.abs(Math.hypot(m.travelForward,m.travelSide)-1)<1e-8);assert(m.fit>.75&&m.fit<1);assert.equal(clipPhase('walk',e,m,{}),((m.phase/(2*Math.PI))%1+1)%1);
 m=tracker.sample(e,.05,1,.75);assert.equal(m.fit,.75);e.mode='windup';e.timer=.3;m=tracker.sample(e,.05,1,.75);assert(!m.moving&&m.stepRate===0);assert.equal(clipPhase('attack',e,m,{windup:.6}),.5);assert.equal(clipPhase('recover',{timer:0},m,{recovery:1}),1);assert.equal(clipPhase('idle',e,m,{}),null);
 for(const [f,l] of [[1,0],[-1,0],[0,1],[0,-1]])for(let i=0;i<=100;i++){const p=i/100,c=footContact({phase:p*2*Math.PI,blend:1,travelForward:f,travelSide:l},0);assert(Math.hypot(c.x,c.z)<=.16000001);assert(c.y>=0&&c.y<=.06500001);if(c.planted)assert.equal(c.y,0);}
 const start={phase:0,blend:1,travelForward:1,travelSide:0},end={...start,phase:2*Math.PI};assert.deepEqual(footContact(start),footContact(end));assert.equal(footContact({...start,blend:0}).y,0);assert.equal(footContact({...start,phase:.25*2*Math.PI}).y,0);
 const s=create();const actor={...e,x:2.5,y:2.5,type:'m',mode:'chase',phase:1},state={...s,objects:[actor]};for(const side of [-1,1]){const data=objects(state,()=>false,()=>({...start,phase:1.9,travelForward:0,travelSide:side,angle:0,fit:1,strideWave:.5}));assert(data.length&&data.every(Number.isFinite));}
}
assert.equal(easedFit(.9,.75,.016),.75);assert(easedFit(.75,1,.016)<.80);assert.equal(easedFit(undefined,1,0),1);console.log('PASS directional contacts, absolute clip phases, and bounded visual size recovery for all 32 creatures');

let signatures=0;for(let level=0;level<12;level++){const s=create(level),e=s.objects.find(o=>o.type==='b'),p=encounterProfile(e.kind),tr=createEncounterTracker();assert(p);assert.equal(tr.sample(e,0,false),null);assert.equal(tr.sample(e,.1,true).kind,'intro');assert.equal(tr.sample(e,3,true),null);e.phase=2;assert.equal(tr.sample(e,3.1,true).kind,'phase');assert.equal(tr.sample(e,5,true),null);e.alive=false;assert.equal(tr.sample(e,5.1,true).kind,'death');assert.equal(tr.sample(e,8,true),null);const reload=createEncounterTracker();assert.equal(reload.sample(e,0,true),null);e.alive=true;assert.equal(createEncounterTracker().sample(e,0,true).kind,'intro');for(let j=0;j<=100;j++){const v=bossBodyPose(e,{deathActive:true,deathProgress:j/100,deathScale:1-.86*j/100});assert(v.every(x=>Number.isFinite(x)&&x>0&&x<=1));}signatures++;}assert.equal(signatures,12);console.log('PASS 12 nonblocking encounter signatures, phase/death transitions and bounded body transforms');

for(let i=0;i<12;i++){const e=create(i).objects.find(o=>o.type==='b'),tr=createMotionTracker();const a=tr.sample(e,0);assert.deepEqual(bossBodyPose(e,a),[1,1,1]);e.phase=2;const b=tr.sample(e,.05),c=tr.sample(e,.15);assert(b.phaseBlend>0&&b.phaseBlend<c.phaseBlend&&c.phaseBlend<1);assert(bossBodyPose(e,b)[0]>bossBodyPose(e,c)[0]);let last=c;for(let j=4;j<=18;j++)last=tr.sample(e,j*.05);assert.equal(last.phaseBlend,1);assert.deepEqual(bossBodyPose(e,last),bossBodyPose(e,null));assert.equal(createMotionTracker().sample(e,10).phaseBlend,1);e.alive=false;const dead=tr.sample(e,1);assert.equal(dead.phaseBlend,1);}console.log('PASS 12 eased boss phase transitions, restored phase and death continuity');
