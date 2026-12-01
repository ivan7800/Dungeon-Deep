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
// Twelve encounter signatures. All changes are visual, never change attacks or collision.
const ENCOUNTERS={
 abbot:['Los votos rotos','La máscara cede','El último voto',25,19,'fall',.78,.92],
 saltking:['El nombre en la sal','La corona se deshace','Sal sin memoria',16,26,'scatter',.90,.84],
 rootmother:['El vivero invertido','Las raíces despiertan','Las raíces se marchitan',9,28,'wilt',.84,.90],
 colossus:['La veta que respira','El mineral se fractura','La veta queda muda',10,4,'fall',.94,.88],
 drownedking:['El soberano sumergido','La marea reclama su cuerpo','La corona se hunde',22,19,'sink',.86,.94],
 scribe:['El archivo sin nombres','Se abre el último manuscrito','La última página',27,21,'drift',.80,.96],
 fleshsaint:['El santo de las cicatrices','La carne se contrae','El sacrificio termina',17,16,'wilt',.91,.86],
 boss:['La garganta imposible','La cavidad se abre','El silencio de la garganta',25,17,'sink',.83,.93],
 eyeking:['La corte de las pupilas','El trono abre sus ojos','La última mirada',19,16,'orbit',.88,.97],
 leviathan:['El océano recuerda','La marea se retuerce','El océano se retira',22,28,'sink',.92,.81],
 glassqueen:['La reina fracturada','El espejo se quiebra','Cristal sin reflejo',26,18,'scatter',.95,.89],
 astronomer:['El cielo enterrado','Se rompe el meridiano','Los astros se apagan',19,26,'orbit',.87,.95]
};
export function encounterProfile(kind){const p=ENCOUNTERS[kind];return p?{intro:p[0],phase:p[1],death:p[2],material:p[3],accent:p[4],effect:p[5],width:p[6],height:p[7]}:null;}
// Phase-two silhouette changes are strictly inward, retaining existing clearance.
export function bossBodyPose(e,m,reduced=false){const p=encounterProfile(e.kind);if(!p||e.type!=='b')return [1,m?.deathActive?m.deathScale:1,1];
 const t=m?.deathActive?clamp(m.deathProgress??0,0,1):0,raw=e.phase===2?clamp(m?.phaseBlend??1,0,1):0,phase=raw*raw*(3-2*raw),s=t*t*(3-2*t),width=(1-phase*(1-p.width))*(m?.deathActive?1-s*(p.effect==='wilt'?.68:p.effect==='scatter'?.55:.24):1),height=(1-phase*(1-p.height))*(m?.deathActive?m.deathScale:1);
 return [width,height,width];
}
// Presentation is once per live object in this session. A loaded phase-two boss
// receives an intro, not a fictional phase transition. Unseen bosses never show a title.
export function createEncounterTracker(){const seen=new WeakMap();return {sample(e,time,visible){const p=encounterProfile(e?.kind);if(!p||e.type!=='b'||!Number.isFinite(time))return null;let state=seen.get(e);if(!state){state={alive:e.alive,phase:e.phase,seen:false,event:null,start:time};seen.set(e,state);}
 if(time<state.start){state.alive=e.alive;state.phase=e.phase;state.seen=false;state.event=null;state.start=time;}
 if(!e.alive&&state.alive&&state.seen&&visible){state.event='death';state.start=time;}
 else if(e.alive&&visible&&!state.seen){state.seen=true;state.event='intro';state.start=time;}
 else if(e.alive&&visible&&state.seen&&state.phase!==2&&e.phase===2){state.event='phase';state.start=time;}
 state.alive=e.alive;state.phase=e.phase;
 const age=time-state.start,duration=state.event==='intro'?2.4:state.event==='phase'?1.6:1.9;
 return visible&&state.event&&age>=0&&age<duration?{kind:state.event,text:p[state.event],progress:age/duration}:null;
 }};}

export function createMotionTracker(){
 let states=new WeakMap();
 return {reset(){states=new WeakMap();},sample(e,time,nominal=1,clearance=1){
  const target=Number.isFinite(e.facing)?e.facing:0,gait=gaitProfile(e.kind);
  const old=states.get(e),dt=time-(old?.time??time);
  const reset=!old||old.alive===false||!Number.isFinite(dt)||dt<0||dt>.35||Math.hypot(e.x-old.x,e.y-old.y)>Math.max(.35,dt*Math.max(1,nominal)*3);
  const alive=e.alive!==false,fit=easedFit(reset?undefined:old?.fit,clearance,reset?0:dt);
  if(!alive){const start=old?.alive?time:old?.deathStart;const age=time-start,active=Number.isFinite(age)&&age>=0&&age<.72;const result={...gait,time,x:e.x,y:e.y,alive:false,deathStart:start,deathActive:active,deathScale:active?deathScale(age/.72):0,deathProgress:active?age/.72:1,phaseBlend:old?.phaseBlend??(e.phase===2?1:0),fit,angle:old?.angle??target,moving:false,phase:0,blend:0,strideWave:0,stepRate:0,speed:0};states.set(e,result);return result;}
  const locked=['windup','recover','stagger'].includes(e.mode);
  if(!reset&&dt===0){old.fit=fit;if(locked){old.angle=target;old.moving=false;old.speed=0;old.stepRate=0;old.travelForward=0;old.travelSide=0;}return old;}
  const elapsed=reset?0:dt,phaseBlend=e.phase===2?(reset?1:Math.min(1,(old.phaseBlend??0)+elapsed/.65)):0,distance=reset?0:Math.hypot(e.x-old.x,e.y-old.y),speed=elapsed?distance/elapsed:0;
  const moving=!locked&&speed>.035;
  const visualSpeed=moving?speed:0,phase=reset?0:(old.phase+(moving?distance/gait.stride*2*Math.PI:0))%(2*Math.PI);
  const blend=reset?0:(old.blend+(Number(moving)-old.blend)*(1-Math.exp(-elapsed*(moving?12:18))));
  const dx=reset?0:e.x-old.x,dy=reset?0:e.y-old.y;
  const animal=['predator','crawler','serpent'].includes(gait.family),goal=animal&&moving?Math.atan2(dy,dx):target;
  const angle=reset||locked?target:turnToward(old.angle,goal,gait.turn*elapsed);
  const f=moving?(dx*Math.cos(angle)+dy*Math.sin(angle))/distance:0,l=moving?(-dx*Math.sin(angle)+dy*Math.cos(angle))/distance:0;
  const travelForward=clamp(f,-1,1),travelSide=clamp(l,-1,1);
  const result={...gait,time,x:e.x,y:e.y,alive:true,deathActive:false,deathScale:1,phaseBlend,fit,travelForward,travelSide,speed:visualSpeed,moving,phase,blend,angle,stepRate:visualSpeed/gait.stride,strideWave:Math.sin(phase)*blend*gait.amplitude};
  states.set(e,result);return result;
 }};
}
