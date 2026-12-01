import {solidAt,effectiveMap} from './doors.mjs';
import {earn,bossTreasure} from './economy.mjs';
import {LOST_ENEMIES} from './lost.mjs';
import {WEAPONS,armorProtection} from './arsenal.mjs';
export {WEAPONS};
import {BOSSES,SPELLS,availableSpell,reward,maxMana} from './rpg.mjs';
import {loot} from './survival.mjs';
// Combat simulation: seconds, world cells, deterministic state transitions.
export const TYPES=Object.freeze({
 sentinel:{name:'Centinela de sal',hp:44,speed:1.05,range:1.05,windup:.72,recovery:.95,damage:16,detect:5.5},
 stalker:{name:'Acechador',hp:30,speed:1.75,range:1.05,windup:.36,recovery:1.15,damage:12,detect:4.6},
 brute:{name:'Custodio de raíces',hp:64,speed:.75,range:1.30,windup:1.05,recovery:1.35,damage:25,detect:6},
 ...LOST_ENEMIES,
 ...Object.fromEntries(BOSSES.map(b=>[b.id,b]))
});
// One profile supplies the AI, hit resolution and visual warnings; no divergent attack radius.
const SECOND_PHASE={abbot:{style:'crush',range:1.85,windup:1.35,pattern:'Vísperas sin rostro'},saltking:{style:'ring',inner:1.05,range:2.45,pattern:'Corona de sal'},rootmother:{range:4.4,markRadius:.95,pattern:'Enjambre de raíces'},colossus:{style:'pulse',range:1.75,windup:1.6,pattern:'Hundimiento de la forja'},drownedking:{style:'ring',inner:1.45,range:3.35,pattern:'Resaca funeraria'},scribe:{range:5.15,markRadius:1.05,pattern:'Último nombre'},fleshsaint:{range:1.75,pattern:'Comunión de carne'},eyeking:{style:'pulse',range:2.7,pattern:'Corona de miradas'},leviathan:{style:'pulse',range:2.8,pattern:'Marea de recuerdos'},glassqueen:{style:'mark',range:4,pattern:'Esquirla de despedida'},astronomer:{style:'pulse',range:3.1,pattern:'Órbita quebrada'},boss:{style:'pulse',range:2.5,pattern:'Onda del abismo'}};
export function attackProfile(o){const p=TYPES[o.kind];return p&&o.phase===2&&SECOND_PHASE[o.kind]?{...p,...SECOND_PHASE[o.kind]}:p;}
// Timings shared by simulation and animation; no difficulty or damage rebalance.
export function combatTiming(s,o,p=attackProfile(o)){return {windup:p.windup*(o.phase===2?.68:1)*(s.difficulty==='abyss'?.88:1),recovery:p.recovery*(o.phase===2?.73:1)*(s.difficulty==='abyss'?.80:1)};}
// Feedback is transient and deliberately excluded from serialized saves.
const feedback=new WeakMap(),feedbackHistory=new WeakMap(),bodyImpacts=new WeakMap();
// Directional body recoil is presentation only: feet and collision coordinates remain fixed.
function rememberImpact(s,o,heavy=false,magic=false){
 if(!o.alive||!Number.isFinite(s.time))return;
 const d=Math.hypot(o.x-s.x,o.y-s.y);if(d<1e-6)return;
 const w=WEAPONS[s.weapon]||WEAPONS[0];
 const force=magic?.07:Math.min(.13,.035+w.damage*.0014)*(heavy?1.55:1);
 const mass=o.type==='b'?3.4:Math.max(.7,Math.sqrt(TYPES[o.kind].hp/44));
 bodyImpacts.set(o,{map:s.map,level:s.level,time:s.time,dx:(o.x-s.x)/d,dz:(o.y-s.y)/d,amplitude:Math.min(.18,force/mass),duration:heavy?.30:.23});
}
export function creatureImpact(s,o,reduced=false){
 const e=bodyImpacts.get(o),age=s.time-(e?.time??0);
 if(reduced||!o.alive||!e||e.map!==s.map||e.level!==s.level||!Number.isFinite(age)||age<0||age>=e.duration)return {dx:0,dz:0};
 const t=age/e.duration;
 // Smooth onset followed by a slower return, with clearance along the maximum lean.
 const envelope=e.amplitude*(t<1/6?Math.sin(t*3*Math.PI):Math.pow((1-t)/(5/6),2));
 const dx=e.dx*envelope,dz=e.dz*envelope;
 if(!clearBody(s,o,{x:o.x+dx*2,y:o.y+dz*2},.24))return {dx:0,dz:0};
 return {dx,dz};
}
function currentEvent(s,e){const age=s.time-(e?.time??0);return !!e&&e.level===s.level&&e.map===s.map&&age>=0&&age<.48;}
function emit(s,kind,details={}){const target=details.target,e={kind,level:s.level,map:s.map,time:Number.isFinite(s.time)?s.time:0,...details,x:target?.x,y:target?.y};feedback.set(s,e);feedbackHistory.set(s,[...combatEvents(s),e].slice(-8));}
export function combatFeedback(s){const e=feedback.get(s);return currentEvent(s,e)?e:null;}
export function combatEvents(s){return (feedbackHistory.get(s)??[]).filter(e=>currentEvent(s,e));}
// Presentation only; both mark warning and impact resolution use attackContains.
export function combatCue(s,o){if(!o?.alive||!['windup','recover'].includes(o.mode))return null;const p=attackProfile(o);if(!p)return null;const timing=combatTiming(s,o,p),preparing=o.mode==='windup',duration=preparing?timing.windup:timing.recovery,remaining=Math.max(0,Math.min(1,Number.isFinite(o.timer)?o.timer/duration:1));return {preparing,remaining,style:p.style??'cleave',threat:preparing&&attackContains(s,o,p),unblockable:preparing&&p.style==='crush'};}

export const isEnemy=o=>o.type==='m'||o.type==='b';
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const face=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const facing=(a,b,angle)=>Math.cos(face(a,b)-angle);
export const solid=solidAt;
export function clear(s,a,b){let d=dist(a,b),n=Math.ceil(d/.06);for(let i=1;i<=n;i++){let t=i/n;if(solid(s,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false}return true;}
export function initEnemy(o,kind,fresh=true){let p=TYPES[kind];Object.assign(o,{kind,homeX:o.x,homeY:o.y,mode:'patrol',timer:0,patrolIndex:0,facing:0,lastX:o.x,lastY:o.y,memory:0,hitFlash:0,phase:1,markX:o.x,markY:o.y});if(fresh)o.hp=p.hp;return o;}
export function initCombat(s){Object.assign(s,{stamina:100,cooldown:0,guard:false,evade:0,evadeX:0,evadeY:0,regenDelay:0,guardLock:0,damageFlash:0,combatMessage:'',combatSeq:0});let n=0;for(const o of s.objects)if(isEnemy(o)){let kind=TYPES[o.kind]?o.kind:o.type==='b'?'boss':(['sentinel','stalker','brute','stalker','brute'][n++ + (s.level===1?2:0)]||'sentinel');initEnemy(o,kind);}return s;}
export function migrate(s){if(!Number.isFinite(s.stamina)){const hp=s.objects.map(o=>o.hp);initCombat(s);s.objects.forEach((o,i)=>{if(isEnemy(o))o.hp=Math.min(o.hp,hp[i]);});}s.guard=false;s.evade=0;s.guardLock=Number.isFinite(s.guardLock)?s.guardLock:0;return s;}
function notify(s,msg){s.combatMessage=msg;s.combatSeq++;}
function canStand(s,x,y,r){return [-r,r].every(dx=>[-r,r].every(dy=>!solid(s,x+dx,y+dy)));}
function walk(s,o,dx,dy,r=.19){const free=(x,y)=>canStand(s,x,y,r)&&s.objects.every(e=>!e.alive||!isEnemy(e)||e===o||Math.hypot(e.x-x,e.y-y)>(o===s ? .22 : .19)+.19||Math.hypot(e.x-x,e.y-y)>dist(e,o))&&(o===s||Math.hypot(s.x-x,s.y-y)>.40||Math.hypot(s.x-x,s.y-y)>dist(s,o));if(free(o.x+dx,o.y))o.x+=dx;if(free(o.x,o.y+dy))o.y+=dy;}
export function playerMove(s,dx,dy){if(s.hp<=0||s.won||s.evade>0||!Number.isFinite(dx)||!Number.isFinite(dy))return;const distance=Math.hypot(dx,dy);if(!Number.isFinite(distance)||distance>32)return;const factor=s.guard?.48:1;const n=Math.max(1,Math.ceil(distance/.12));for(let i=0;i<n;i++)walk(s,s,dx*factor/n,dy*factor/n,.18);}
// BFS on authored walkable cells, deterministic ordering, no diagonal corner cuts.
export function nextStep(s,a,b){let sx=Math.floor(a.x),sy=Math.floor(a.y),tx=Math.floor(b.x),ty=Math.floor(b.y);const key=(x,y)=>`${x},${y}`,start=key(sx,sy),end=key(tx,ty);if(start===end)return b;let q=[[sx,sy]],parent=new Map([[start,null]]);for(let i=0;i<q.length;i++){let [x,y]=q[i];if(key(x,y)===end){let k=end;while(parent.get(k)!==start)k=parent.get(k);let [nx,ny]=k.split(',').map(Number);return {x:nx+.5,y:ny+.5};}for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){let nx=x+dx,ny=y+dy,k=key(nx,ny);if(!solid(s,nx+.5,ny+.5)&&!parent.has(k)){parent.set(k,key(x,y));q.push([nx,ny]);}}}return null;}
export function clearBody(s,a,b,r=.19){const n=Math.max(1,Math.ceil(dist(a,b)/.08));for(let i=1;i<=n;i++){const t=i/n;if(!canStand(s,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,r))return false;}return true;}
function toward(s,o,target,speed,dt){let t=clearBody(s,o,target)?target:nextStep(s,o,target);if(!t)return;if(!clearBody(s,o,t)){const center={x:Math.floor(o.x)+.5,y:Math.floor(o.y)+.5};if(dist(o,center)>.04)t=center;}let d=dist(o,t);if(d<.04)return;let v=Math.min(d,speed*dt);o.facing=face(o,t);walk(s,o,(t.x-o.x)/d*v,(t.y-o.y)/d*v);}
function spend(s,n){if(s.stamina+1e-8<n)return false;s.stamina=Math.max(0,s.stamina-n);s.regenDelay=.55;return true;}
export function guard(s,on){s.guard=!!on&&s.stamina>0&&s.guardLock<=0&&s.evade<=0&&s.cooldown<=0&&s.hp>0&&!s.won;}
export function dodge(s,forward=0,side=0){if(!Number.isFinite(forward)||!Number.isFinite(side)||!Number.isFinite(Math.hypot(forward,side))||s.hp<=0||s.won||s.evade>0||s.cooldown>0||!spend(s,26))return false;let n=Math.hypot(forward,side);if(n<.01){forward=-1;side=0;n=1;}s.guard=false;s.evade=.26;s.evadeX=(Math.cos(s.a)*forward-Math.sin(s.a)*side)/n;s.evadeY=(Math.sin(s.a)*forward+Math.cos(s.a)*side)/n;return true;}
export function attack(s,heavy=false){if(s.hp<=0||s.won||s.cooldown>0||s.evade>0||s.guard)return 'Aún no puedes atacar.';let w=WEAPONS[s.weapon]||WEAPONS[0];if(!spend(s,w.cost+(heavy?14:0)))return 'Te falta resistencia.';s.cooldown=w.cooldown+(heavy?.30:0);let o=s.objects.filter(o=>o.alive&&isEnemy(o)&&dist(s,o)<=w.reach&&clear(s,s,o)&&facing(s,o,s.a)>.70).sort((a,b)=>dist(s,a)-dist(s,b))[0];if(!o){emit(s,'miss',{weapon:s.weapon,heavy});return 'Tu hoja corta el aire.';}let damage=Math.round(w.damage*(1+.08*(s.attributes?.might||0))*(heavy?1.55:1)*(o.mode==='recover'?1.25:1));const actualDamage=Math.min(o.hp,damage),counter=o.mode==='recover',interrupted=heavy&&o.type!=='b'&&o.mode==='windup';const lethal=hit(s,o,damage);rememberImpact(s,o,heavy);emit(s,lethal?'kill':heavy?'heavy':'hit',{weapon:s.weapon,heavy,damage,actualDamage,counter,interrupted:interrupted&&!lethal,target:o});if(lethal){return `${TYPES[o.kind].name} cae. Recuperas provisiones y materiales.`;}if(heavy&&o.type!=='b'){o.mode='stagger';o.timer=.42;}else if(o.mode==='patrol'||o.mode==='search'){o.mode='chase';}o.lastX=s.x;o.lastY=s.y;o.memory=4;return `${TYPES[o.kind].name}: −${damage} PV${heavy?' · golpe fuerte':''}.`;}
function hit(s,o,damage){o.hp=Math.max(0,o.hp-damage);o.hitFlash=.18;if(o.hp===0){o.alive=false;loot(s,o);earn(s,o.type==='b'?22:6);bossTreasure(s,o);reward(s,o);return true;}return false;}
export function cast(s){if(s.hp<=0||s.won||s.magicCooldown>0||s.cooldown>0||s.guard||s.evade>0)return 'No puedes lanzar magia ahora.';if(!availableSpell(s,s.spell))return 'Hechizo no descubierto.';const p=SPELLS[s.spell];if(s.mana<p.cost)return 'Maná insuficiente.';const o=p.damage?s.objects.filter(o=>o.alive&&isEnemy(o)&&dist(s,o)<=p.range&&clear(s,s,o)&&facing(s,o,s.a)>.80).sort((a,b)=>dist(s,a)-dist(s,b))[0]:null;if(p.damage&&!o)return 'No hay objetivo visible al alcance.';if(!p.damage&&!(p.heal&&s.hp<100)&&!(p.regen&&s.effects.regen<p.regen)&&!(p.ward&&s.effects.ward<p.ward)&&!(p.cleanse&&s.effects.poison>0)&&!(p.stamina&&s.stamina<100))return p.heal?'Ya tienes toda la vida.':'El hechizo no tendría efecto.';s.mana-=p.cost;s.magicCooldown=1.3;s.cooldown=.45;if(!p.damage){if(p.heal)s.hp=Math.min(100,s.hp+p.heal+2*s.attributes.focus);if(p.regen)s.effects.regen=Math.max(s.effects.regen,p.regen);if(p.ward)s.effects.ward=Math.max(s.effects.ward,p.ward);if(p.cleanse)s.effects.poison=0;if(p.stamina)s.stamina=Math.min(100,s.stamina+p.stamina);return p.heal?'La plegaria restaura tu vida.':p.name+' surte efecto.';}if(p.leech)s.hp=Math.min(100,s.hp+Math.min(p.leech,o.hp));const damage=Math.round(p.damage*(1+.10*s.attributes.focus)),actualDamage=Math.min(o.hp,damage),lethal=hit(s,o,damage);rememberImpact(s,o,false,true);emit(s,lethal?'kill':'magic',{spell:s.spell,damage,actualDamage,target:o});if(lethal)return `${TYPES[o.kind].name} cae ante tu hechizo.`;o.memory=4;o.lastX=s.x;o.lastY=s.y;if((s.spell==='bind'||p.stagger)&&o.type!=='b'){o.mode='stagger';o.timer=p.stagger||1;}else if(o.mode==='patrol'||o.mode==='search')o.mode='chase';return `${p.name}: −${damage} PV.`;}
// Single attack-zone contract for damage and visual telegraphs. Rings leave a safe centre.
export function attackContains(s,o,p,target=s){const d=dist(o,target),style=p.style;if(!clear(s,o,target))return false;if(style==='mark')return Math.hypot(target.x-o.markX,target.y-o.markY)<=(p.markRadius??.72)&&d<=p.range+1;if(d>p.range+.12)return false;if(style==='ring')return d>=p.inner;if(style==='pulse')return true;return facing(o,target,o.facing)>=(style==='cleave'?.05:.52);}
function strike(s,o,p){const style=p.style;if(!attackContains(s,o,p)){notify(s,'El ataque enemigo falla.');return;}if(s.evade>0){emit(s,'evade',{target:o});notify(s,'Esquiva perfecta.');return;}let damage=p.damage*(o.phase===2?1.25:1)*(s.difficulty==='abyss'?1.45:1),blocked=false,broken=false;if(s.guard&&facing(s,o,s.a)>.45){if(style!=='crush'&&spend(s,Math.ceil(damage*.65))){blocked=true;damage*=.18;notify(s,'Bloqueo: daño reducido.');}else{broken=true;s.guard=false;s.guardLock=1.15;s.regenDelay=.55;notify(s,'¡Guardia rota!');}}else notify(s,`${p.name} te alcanza.`);if((o.kind==='stalker'||p.poison)&&!blocked&&!(s.effects?.ward>0)&&s.effects)s.effects.poison=Math.max(s.effects.poison,12);const dealt=damage*(1-armorProtection(s.armor))*(1-.04*(s.attributes?.resolve||0));s.hp=Math.max(0,s.hp-dealt);emit(s,blocked?'block':broken?'guardbreak':'hurt',{target:o,damage:dealt});if(style==='leech'&&!blocked)o.hp=Math.min(p.hp,o.hp+dealt*.5);s.damageFlash=.28;}
// Connected local patrols and bounded recovery when a passage is occupied.
const patrolCache=new WeakMap(),patrolMotion=new WeakMap();
export function patrolRoute(s,o){const map=effectiveMap(s),old=patrolCache.get(o);if(old?.map===map&&old.x===o.homeX&&old.y===o.homeY)return old.route;
 const start={x:o.homeX,y:o.homeY},q=[{...start,depth:0}],seen=new Set([`${Math.floor(start.x)},${Math.floor(start.y)}`]),route=[start];
 const offset=(Math.floor(o.homeX)+Math.floor(o.homeY)+(s.level??0))%4,dirs=[[1,0],[0,1],[-1,0],[0,-1]],limit=TYPES[o.kind]?.behavior==='hunter'?4:3;
 for(let i=0;i<q.length;i++){const p=q[i];if(p.depth>=limit)continue;for(let j=0;j<4;j++){const [dx,dy]=dirs[(j+offset)%4],x=Math.floor(p.x)+dx+.5,y=Math.floor(p.y)+dy+.5,k=`${Math.floor(x)},${Math.floor(y)}`;if(seen.has(k)||!canStand(s,x,y,.19))continue;seen.add(k);q.push({x,y,depth:p.depth+1});if(!s.objects.some(e=>['c','D'].includes(e.type)&&dist(e,{x,y})<.8))route.push({x,y});}}
 patrolCache.set(o,{map,x:o.homeX,y:o.homeY,route});return route;
}
function patrolTarget(s,o){const route=patrolRoute(s,o);return route[o.patrolIndex%route.length];}
function patrolMove(s,o,p,dt){const t=patrolTarget(s,o);if(dist(o,t)<.12){o.patrolIndex++;patrolMotion.delete(o);return;}const before={x:o.x,y:o.y};toward(s,o,t,p.speed*.45,dt);const last=patrolMotion.get(o),stall=dist(before,o)<.001?(last?.index===o.patrolIndex?last.stall:0)+dt:0;if(stall>.9){o.patrolIndex++;patrolMotion.delete(o);}else patrolMotion.set(o,{index:o.patrolIndex,stall});}
// Choose a deterministic alternate side when walls or other bodies block a flank.
export function tacticalStep(s,o,angles,speed,dt){
 for(const a of angles){const before={x:o.x,y:o.y},dx=Math.cos(a)*speed*dt,dy=Math.sin(a)*speed*dt;
  if(!clearBody(s,o,{x:o.x+dx,y:o.y+dy}))continue;
  walk(s,o,dx,dy);if(dist(before,o)>1e-5)return true;
 }return false;
}
// 7.7.5: identity-specific navigation policies. No extra serialized combat modes.
// [approach, flank radians, retreat fraction of attack range, memory seconds, idle scan radians/s]
const TACTICS={
 sentinel:['direct',0,0,4,.45],stalker:['flank',.72,0,4.7,.34],brute:['direct',0,0,3.8,.24],
 blindguard:['hunter',0,0,5,.65],whisperer:['kite',0,.42,3.6,.38],eyehound:['flank',.64,0,4.8,.7],
 bellkeeper:['sentry',0,0,3.5,.20],reefwalker:['hunter',0,0,4.4,.4],eel:['flank',.45,0,4.2,.65],
 drownedoracle:['kite',0,.36,4,.30],shellback:['sentry',0,0,3.2,.17],glassknight:['hunter',0,0,4.2,.42],
 shardling:['flank',.78,0,3.5,.85],prism:['kite',0,.40,3.3,.32],ossuary:['sentry',0,0,3.7,.19],
 clockhand:['hunter',0,0,4.3,.48],starlarva:['flank',.58,0,4.4,.66],astrologer:['kite',0,.38,4,.28],
 orbitguard:['sentry',0,0,3.8,.24],eclipse:['flank',.66,0,4.5,.31],
 abbot:['direct',0,0,4,.30],saltking:['ring',0,0,4,.23],rootmother:['ranged',0,0,4,.22],
 colossus:['direct',0,0,4,.17],drownedking:['ring',0,0,4,.36],scribe:['ranged',0,0,4,.26],
 fleshsaint:['flank',.32,0,4,.46],boss:['direct',0,0,4,.31],eyeking:['ranged',0,0,4,.27],
 leviathan:['flank',.30,0,4,.38],glassqueen:['ranged',0,0,4,.30],astronomer:['ranged',0,0,4,.25]
};
export const TACTICAL_IDS=Object.keys(TACTICS);
export function enemyTactics(kind){const [approach,flank,retreat,memory,scan]=TACTICS[kind]??TACTICS.sentinel;return {approach,flank,retreat,memory,scan};}
export function preferredMinimum(p,t){return p.style==='ring'?Math.min(p.range-.10,p.inner+.10):p.range*t.retreat;}
export function flankAngles(o,a,t){const side=(Math.floor(o.homeX)+Math.floor(o.homeY))%2===0?1:-1;return [a+side*t.flank,a-side*t.flank];}

// 8.4: local cooperation between compatible normal creatures only.
// No new saved fields, global alert propagation, or changes to boss timing.
const PACKS=[
 ['sentinel','stalker','brute'],
 ['blindguard','whisperer','eyehound','bellkeeper'],
 ['reefwalker','eel','drownedoracle','shellback'],
 ['glassknight','shardling','prism','ossuary'],
 ['clockhand','starlarva','astrologer','orbitguard','eclipse']
];
export function squadFamily(kind){const i=PACKS.findIndex(g=>g.includes(kind));return i<0?null:i;}
export function squadBlocker(s,o){
 const family=squadFamily(o.kind);if(o.type!=='m'||family===null||!o.alive)return null;
 let best=null,nearest=Infinity;
 for(const ally of s.objects){if(ally===o||!ally.alive||ally.type!=='m'||squadFamily(ally.kind)!==family)continue;
  const d=dist(o,ally);if(d>4.2||d>=nearest||!['windup','recover'].includes(ally.mode))continue;
  const p=attackProfile(ally);if(!p||dist(s,ally)>p.detect)continue;
  if(ally.mode==='recover'&&ally.timer<=combatTiming(s,ally,p).recovery-.20)continue;
  if(!clear(s,o,ally)||!clear(s,ally,s))continue;
  best=ally;nearest=d;
 }
 return best;
}
// A waiting attacker moves sideways away from the attacking ally, if there is
// actual clearance. It holds position in a narrow passage; it does not retreat forever.
export function squadReposition(s,o,ally,p,dt){
 const a=face(o,s),side=Math.sin(face(s,ally)-face(s,o))>0?1:-1;
 for(const sign of [side,-side]){
  const angle=a+sign*Math.PI/2,step=Math.min(.09,p.speed*.48*dt);
  const target={x:o.x+Math.cos(angle)*step,y:o.y+Math.sin(angle)*step};
  if(dist(target,ally)<=dist(o,ally)+1e-6||dist(s,target)>p.range+.12||!clear(s,target,s)||!clearBody(s,o,target))continue;
  if(tacticalStep(s,o,[angle],p.speed*.48,dt)){o.facing=face(o,s);return true;}
 }
 o.facing=a;return false;
}

function ai(s,o,dt){if(o.type==='b'&&o.hp<=TYPES[o.kind].hp/2&&o.mode!=='windup')o.phase=2;const p=attackProfile(o),t=enemyTactics(o.kind),d=dist(s,o),los=d<p.detect&&clear(s,o,s);o.hitFlash=Math.max(0,o.hitFlash-dt);const sees=los&&d<p.detect&&((o.kind!=='stalker'&&p.behavior!=='ambush')||d<2.4||facing(o,s,o.facing)>-.15||o.mode!=='patrol');if(sees){o.lastX=s.x;o.lastY=s.y;o.memory=t.memory;}else o.memory=Math.max(0,o.memory-dt);if(['windup','recover','stagger'].includes(o.mode)){o.timer-=dt;if(o.timer>0)return;if(o.mode==='windup'){const phaseUp=o.type==='b'&&o.hp<=p.hp/2;strike(s,o,p);if(phaseUp)o.phase=2;o.mode='recover';o.timer=combatTiming(s,o,p).recovery;return;}o.mode=o.memory>0?'chase':'search';}if(sees||o.memory>0){o.mode='chase';if(sees&&d<preferredMinimum(p,t)){const a=face(o,s);o.facing=a;if(tacticalStep(s,o,[a+Math.PI,a+Math.PI-.65,a+Math.PI+.65],p.speed,dt))return;}if(sees&&d<=p.range){const ally=squadBlocker(s,o);if(ally){squadReposition(s,o,ally,p,dt);return;}o.mode='windup';o.markX=s.x;o.markY=s.y;o.facing=face(o,s);o.timer=combatTiming(s,o,p).windup;notify(s,`${p.name} prepara ${p.pattern||'un ataque'}.`);return;}let speed=p.speed*(o.phase===2?1.3:1);if(t.flank>0&&sees&&d<2.7&&d>p.range){const a=face(o,s);if(!tacticalStep(s,o,flankAngles(o,a,t),speed,dt))toward(s,o,s,speed,dt);o.facing=face(o,s);}else if(!sees&&dist(o,{x:o.lastX,y:o.lastY})<.12){o.mode='search';o.facing+=dt*t.scan*2;}else{const before={x:o.x,y:o.y};toward(s,o,{x:o.lastX,y:o.lastY},speed,dt);if(sees&&o.type==='m'&&dist(before,o)<1e-5&&d>p.range){const a=face(o,s),side=(Math.floor(o.homeX)+Math.floor(o.homeY))%2===0?1:-1;if(tacticalStep(s,o,[a+side*.65,a-side*.65],speed*.65,dt))o.facing=face(o,s);}}return;}if(o.mode==='chase'||o.mode==='search'){o.mode='search';let home={x:o.homeX,y:o.homeY};if(dist(o,home)>.15){toward(s,o,home,p.speed*.75,dt);return;}o.mode='patrol';}o.mode='patrol';if(o.type==='b'||o.kind==='stalker'||['sentry','ambush'].includes(p.behavior)){o.facing+=dt*t.scan;return;}patrolMove(s,o,p,dt);}
export function combatTick(s,dt){if(s.hp<=0||s.won||!Number.isFinite(dt)||dt<=0)return;const n=Math.ceil(Math.min(dt,10)/.04),step=Math.min(dt,10)/n;for(let i=0;i<n&&s.hp>0;i++){s.cooldown=Math.max(0,s.cooldown-step);s.guardLock=Math.max(0,s.guardLock-step);s.regenDelay=Math.max(0,s.regenDelay-step);s.damageFlash=Math.max(0,s.damageFlash-step);if(s.evade>0){const t=Math.min(s.evade,step);walk(s,s,s.evadeX*t*5.5,s.evadeY*t*5.5,.18);s.evade=Math.max(0,s.evade-step);}if(s.guard){s.stamina=Math.max(0,s.stamina-step*5);if(!s.stamina){s.guard=false;s.guardLock=1.15;s.regenDelay=.55;}}else if(!s.evade&&!s.regenDelay)s.stamina=Math.min(100,s.stamina+step*21*(s.effects?.vigor>0?1.5:1));for(const o of s.objects){if(s.hp<=0)break;if(o.alive&&isEnemy(o))ai(s,o,step);}}}
