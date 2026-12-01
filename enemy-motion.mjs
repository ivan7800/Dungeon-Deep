import {deathScale} from './organic-animation.mjs';
// Visual-only locomotion; never changes the collision body, combat facing or save state.
const GROUPS={
 soldier:['sentinel','blindguard','glassknight','clockhand','abbot','reefwalker'],
 heavy:['brute','bellkeeper','ossuary','orbitguard','saltking','colossus','fleshsaint'],
 predator:['stalker','eyehound'],
 crawler:['shellback','shardling','rootmother','boss'],
 serpent:['eel','starlarva','leviathan','drownedking'],
 hover:['whisperer','drownedoracle','prism','astrologer','eclipse','scribe','eyeking','glassqueen','astronomer']
};
const GAITS={soldier:[.68,7,.90],heavy:[.82,3.8,.72],predator:[.78,10,1],crawler:[.58,5.5,.85],serpent:[.67,6.8,.80],hover:[.90,5,.30]};
export const MOTION_IDS=Object.values(GROUPS).flat();
export function gaitProfile(id){const family=Object.keys(GROUPS).find(k=>GROUPS[k].includes(id))??'soldier';const [stride,turn,amplitude]=GAITS[family];return {family,stride,turn,amplitude};}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function turnToward(from,to,limit){const d=Math.atan2(Math.sin(to-from),Math.cos(to-from));return from+clamp(d,-limit,limit);}
// Contact path: the stance travels backwards relative to actual displacement;
// the swing returns smoothly and lifts clear of the floor.
export function footContact(m,offset=0,reach=.16,lift=.065){
 if(!m||!Number.isFinite(m.travelForward)||!Number.isFinite(m.travelSide))return null;
 const cycle=((m.phase/(2*Math.PI)+offset)%1+1)%1,stance=.62;
 const swing=cycle>=stance,q=swing?(cycle-stance)/(1-stance):0;
 const line=swing?-1+2*q*q*(3-2*q):1-2*cycle/stance;
 const blend=clamp(m.blend,0,1),height=swing?Math.sin(Math.PI*q)**2*lift*blend:0;
 return {x:line*reach*blend*m.travelForward,z:line*reach*blend*m.travelSide,y:height,planted:!swing};
}
export function easedFit(previous,target,dt){
 target=Number.isFinite(target)?clamp(target,.01,1):1;
 if(!Number.isFinite(previous)||target<=previous)return target;
 return Math.min(target,previous+(target-previous)*(1-Math.exp(-Math.max(0,dt)*9)));
}
export function createMotionTracker(){
 let states=new WeakMap();
 return {reset(){states=new WeakMap();},sample(e,time,nominal=1,clearance=1){
  const target=Number.isFinite(e.facing)?e.facing:0,gait=gaitProfile(e.kind);
  const old=states.get(e),dt=time-(old?.time??time);
  const reset=!old||old.alive===false||!Number.isFinite(dt)||dt<0||dt>.35||Math.hypot(e.x-old.x,e.y-old.y)>Math.max(.35,dt*Math.max(1,nominal)*3);
  const alive=e.alive!==false,fit=easedFit(reset?undefined:old?.fit,clearance,reset?0:dt);
  if(!alive){const start=old?.alive?time:old?.deathStart;const age=time-start,active=Number.isFinite(age)&&age>=0&&age<.72;const result={...gait,time,x:e.x,y:e.y,alive:false,deathStart:start,deathActive:active,deathScale:active?deathScale(age/.72):0,fit,angle:old?.angle??target,moving:false,phase:0,blend:0,strideWave:0,stepRate:0,speed:0};states.set(e,result);return result;}
  const locked=['windup','recover','stagger'].includes(e.mode);
  if(!reset&&dt===0){old.fit=fit;if(locked){old.angle=target;old.moving=false;old.speed=0;old.stepRate=0;old.travelForward=0;old.travelSide=0;}return old;}
  const elapsed=reset?0:dt,distance=reset?0:Math.hypot(e.x-old.x,e.y-old.y),speed=elapsed?distance/elapsed:0;
  const moving=!locked&&speed>.035;
  const visualSpeed=moving?speed:0,phase=reset?0:(old.phase+(moving?distance/gait.stride*2*Math.PI:0))%(2*Math.PI);
  const blend=reset?0:(old.blend+(Number(moving)-old.blend)*(1-Math.exp(-elapsed*(moving?12:18))));
  const dx=reset?0:e.x-old.x,dy=reset?0:e.y-old.y;
  const animal=['predator','crawler','serpent'].includes(gait.family),goal=animal&&moving?Math.atan2(dy,dx):target;
  const angle=reset||locked?target:turnToward(old.angle,goal,gait.turn*elapsed);
  const f=moving?(dx*Math.cos(angle)+dy*Math.sin(angle))/distance:0,l=moving?(-dx*Math.sin(angle)+dy*Math.cos(angle))/distance:0;
  const travelForward=clamp(f,-1,1),travelSide=clamp(l,-1,1);
  const result={...gait,time,x:e.x,y:e.y,alive:true,deathActive:false,deathScale:1,fit,travelForward,travelSide,speed:visualSpeed,moving,phase,blend,angle,stepRate:visualSpeed/gait.stride,strideWave:Math.sin(phase)*blend*gait.amplitude};
  states.set(e,result);return result;
 }};
}
