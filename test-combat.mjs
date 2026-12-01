import assert from 'node:assert/strict';
import {create,action,move,tick} from './world.mjs';
import {initEnemy,initCombat,combatTick,guard,dodge,nextStep,clear,migrate,TYPES,patrolRoute,clearBody,attackProfile,attackContains,combatTiming,combatFeedback,combatEvents,combatCue,tacticalStep,creatureImpact} from './combat.mjs';
import {impactMesh} from './renderer.mjs';
let count=0;function test(name,fn){fn();count++;console.log('OK '+name);}
function arena(kind='sentinel'){let s=create();s.map=['########','#......#','#......#','#......#','#......#','########'];s.x=2.5;s.y=2.5;s.a=0;s.objects=[initEnemy({type:kind==='boss'?'b':'m',x:3.45,y:2.5,alive:true},kind)];return [s,s.objects[0]];}
test('perfiles y asignación de tipos',()=>{assert.equal(new Set([0,1,2,3,4,5,6,7].flatMap(i=>create(i).objects.map(o=>o.kind).filter(Boolean))).size,11);assert.equal(Object.keys(TYPES).length,32);});
test('ataque normal, coste y cooldown',()=>{let [s,o]=arena();action(s,'attack');assert.equal(o.hp,25);assert.equal(s.stamina,85);action(s,'attack');assert.equal(o.hp,25);});
test('golpe fuerte interrumpe al enemigo',()=>{let [s,o]=arena();o.mode='windup';o.timer=.1;action(s,'heavy');assert.equal(o.mode,'stagger');assert.equal(o.hp,15);assert.equal(s.stamina,71);});
test('golpe fuerte no aturde al jefe',()=>{let [s,o]=arena('boss');o.mode='windup';action(s,'heavy');assert.equal(o.mode,'windup');});
test('sin resistencia no hay ataque',()=>{let [s,o]=arena();s.stamina=0;action(s,'attack');assert.equal(o.hp,44);});
test('no golpear de espaldas',()=>{let [s,o]=arena();s.a=Math.PI;action(s,'attack');assert.equal(o.hp,44);});
test('no golpear a través de muros',()=>{let [s,o]=arena();s.map[2]='#..#...#';s.x=2.9;o.x=4.1;assert(!clear(s,s,o));action(s,'attack');assert.equal(o.hp,44);});
test('anticipación y recuperación',()=>{let [s,o]=arena();combatTick(s,.1);assert.equal(o.mode,'windup');assert.equal(s.hp,100);combatTick(s,.8);assert(s.hp<100);assert.equal(o.mode,'recover');});
test('bloqueo frontal reduce daño',()=>{let [s,o]=arena();guard(s,true);combatTick(s,1);assert(s.hp>96&&s.hp<100);assert(s.stamina<90);});
test('bloqueo por la espalda no protege',()=>{let [s]=arena();s.a=Math.PI;guard(s,true);combatTick(s,1);assert.equal(s.hp,84);});
test('esquiva evita el ataque',()=>{let [s,o]=arena();o.mode='windup';o.timer=.08;o.facing=Math.PI;assert(dodge(s,0,1));combatTick(s,.12);assert.equal(s.hp,100);assert(s.y>2.5);});
test('esquiva no cruza paredes',()=>{let [s]=arena();s.objects=[];s.x=1.3;assert(dodge(s,-1,0));combatTick(s,.3);assert(s.x>=1.18);});
test('regeneración y guardia',()=>{let [s]=arena();s.objects=[];s.stamina=25;combatTick(s,1);assert(s.stamina>45);guard(s,true);let before=s.stamina;combatTick(s,.5);assert(s.stamina<before);});
test('BFS rodea pared y detecta destino inaccesible',()=>{let [s]=arena();s.map[2]='#..#...#';let a={x:2.5,y:2.5},b={x:4.5,y:2.5};let n=nextStep(s,a,b);assert.equal(n.x,2.5);assert.notEqual(n.y,2.5);assert.equal(nextStep(s,a,{x:0.5,y:0.5}),null);});
test('IA pierde al jugador y vuelve a casa',()=>{let [s,o]=arena();o.homeX=4.5;o.homeY=2.5;o.memory=0;o.mode='chase';s.x=1.5;s.y=4.5;s.map[3]='########';combatTick(s,1.5);assert(Math.abs(o.x-o.homeX)<.3);});
test('jefe cambia de fase',()=>{let [s,o]=arena('boss');o.hp=64;combatTick(s,.1);assert.equal(o.phase,2);});
test('migración antigua conserva vida y botín',()=>{let s=create();let o=s.objects.find(o=>o.kind);o.hp=7;s.food=4;delete s.stamina;migrate(s);assert.equal(o.hp,7);assert.equal(s.food,4);assert.equal(s.stamina,100);});
test('recompensa de muerte solo una vez',()=>{let [s,o]=arena();o.hp=1;action(s,'attack');assert(!o.alive);assert.equal(s.food,1);s.cooldown=0;action(s,'attack');assert.equal(s.food,1);});
test('enemigo no atraviesa jugador ni otro enemigo',()=>{let [s,o]=arena();s.objects.push(initEnemy({type:'m',x:4.5,y:2.5,alive:true},'brute'));for(let i=0;i<100;i++){s.hp=100;combatTick(s,.04);}assert(Math.hypot(o.x-s.x,o.y-s.y)>.39);assert(Math.hypot(o.x-s.objects[1].x,o.y-s.objects[1].y)>.37);});
test('rotura de guardia impide reactivación inmediata',()=>{let [s,o]=arena();s.stamina=9;guard(s,true);o.mode='windup';o.timer=.04;o.facing=Math.PI;combatTick(s,.08);assert(s.guardLock>0);assert.equal(s.guard,false);s.stamina=50;guard(s,true);assert.equal(s.guard,false);});
test('rutas locales conectadas y válidas en los doce reinos',()=>{for(let i=0;i<12;i++){const s=create(i);for(const o of s.objects.filter(e=>e.kind)){const route=patrolRoute(s,o);assert(route.length>=1);assert.strictEqual(patrolRoute(s,o),route);for(const t of route){assert(clearBody(s,t,t));assert(nextStep(s,o,t));}}}});
test('los doce jefes anuncian una segunda fase propia',()=>{const patterns=new Set();for(let i=0;i<12;i++){const s=create(i),o=s.objects.find(e=>e.type==='b'),first=attackProfile(o);o.phase=2;const second=attackProfile(o);assert.notEqual(first.pattern,second.pattern);assert.notEqual(first.range,second.range);patterns.add(second.pattern);}assert.equal(patterns.size,12);});
test('anillos de segunda fase: centro seguro, zona de daño y exterior seguro',()=>{for(const kind of ['saltking','drownedking']){const [s,o]=arena(kind);o.phase=2;o.x=3.5;o.y=2.5;const p=attackProfile(o);for(const [d,hit] of [[.5,false],[1.6,true],[p.range+.13,false]]){s.x=o.x-d;s.y=o.y;assert.equal(attackContains(s,o,p),hit);}s.x=o.x-1.6;o.mode='windup';o.timer=.01;combatTick(s,.04);assert(s.hp<100);}});
test('la marca ampliada coincide con la zona de daño',()=>{const [s,o]=arena('scribe');o.phase=2;o.markX=2.5;o.markY=2.5;s.x=1.6;assert(attackContains(s,o,attackProfile(o)));o.phase=1;assert(!attackContains(s,o,attackProfile(o)));});
test('fase 4: respuesta tipada sólo para ataques aceptados y sin datos extra en guardado',()=>{let [s,o]=arena();action(s,'attack');const f=combatFeedback(s);assert.equal(f.kind,'hit');assert.equal(f.damage,19);assert.strictEqual(f.target,o);assert.equal(combatFeedback(structuredClone(s)),null);action(s,'attack');assert.strictEqual(combatFeedback(s),f);s.time+=.49;assert.equal(combatFeedback(s),null);s.cooldown=0;s.a=Math.PI;action(s,'attack');assert.equal(combatFeedback(s).kind,'miss');});
test('fase 4: rotura de guardia y esquiva dan respuesta distinta',()=>{let [s,o]=arena();s.stamina=9;guard(s,true);o.mode='windup';o.timer=.04;o.facing=Math.PI;combatTick(s,.08);assert.equal(combatFeedback(s).kind,'guardbreak');[s,o]=arena();o.mode='windup';o.timer=.08;o.facing=Math.PI;assert(dodge(s,0,1));combatTick(s,.12);assert.equal(combatFeedback(s).kind,'evade');});
test('fase 4: tiempos efectivos idénticos al contrato de animación',()=>{for(const kind of Object.keys(TYPES)){const [s,o]=arena(kind);for(const phase of [1,2])for(const difficulty of ['pilgrim','abyss']){o.phase=phase;s.difficulty=difficulty;const p=attackProfile(o),v=combatTiming(s,o);assert.equal(v.windup,p.windup*(phase===2?.68:1)*(difficulty==='abyss'?.88:1));assert.equal(v.recovery,p.recovery*(phase===2?.73:1)*(difficulty==='abyss'?.80:1));}}});
test('fase 4: esquiva inválida no consume resistencia y flanqueo prueba lado alternativo',()=>{const [s,o]=arena();const before=s.stamina;assert(!dodge(s,NaN,1));assert(!dodge(s,1,Infinity));assert.equal(s.stamina,before);s.x=5.5;s.y=4.5;o.x=3.5;o.y=1.21;assert(tacticalStep(s,o,[-Math.PI/2,Math.PI/2],1,.1));assert(o.y>1.21);});
console.log(`${count} pruebas de combate superadas`);

test('Combat Excellence: daño efectivo, contraataque e interrupción sin cambiar estadísticas',()=>{let [s,o]=arena();o.mode='recover';action(s,'attack');let f=combatFeedback(s);assert(f.counter);assert.equal(f.actualDamage,24);assert.equal(f.damage,24);[s,o]=arena();o.mode='windup';o.timer=.1;action(s,'heavy');f=combatFeedback(s);assert(f.interrupted);assert.equal(o.mode,'stagger');[s,o]=arena();o.hp=1;action(s,'attack');f=combatFeedback(s);assert.equal(f.kind,'kill');assert.equal(f.actualDamage,1);assert.equal(f.damage,19);});
test('Combat Excellence: eventos simultáneos, ubicación congelada y partículas acotadas',()=>{const [s,o]=arena();action(s,'attack');const first=combatFeedback(s),mesh=impactMesh(s),reduced=impactMesh(s,true);assert(mesh.length>0&&mesh.length%27===0&&mesh.every(Number.isFinite));assert(reduced.length<mesh.length);o.x+=.1;s.cooldown=0;action(s,'attack');assert.equal(combatEvents(s).length,2);assert.equal(first.x,3.45);assert.strictEqual(combatEvents(s)[0],first);assert.equal(combatEvents(structuredClone(s)).length,0);s.time+=.49;assert.equal(combatEvents(s).length,0);assert.equal(impactMesh(s).length,0);});
test('Combat Excellence: aviso de marca usa radio y oclusión reales en ambas fases',()=>{const [s,o]=arena('scribe');o.mode='windup';o.phase=2;o.markX=s.x+.9;o.markY=s.y;o.timer=combatTiming(s,o).windup*.5;const cue=combatCue(s,o);assert.equal(cue.style,'mark');assert.equal(cue.threat,attackContains(s,o,attackProfile(o)));assert(cue.threat);assert(Math.abs(cue.remaining-.5)<1e-8);o.markX=s.x+1.1;assert(!combatCue(s,o).threat);o.markX=s.x;s.map[2]='#..#...#';o.x=4.5;assert(!combatCue(s,o).threat);o.mode='recover';assert(!combatCue(s,o).preparing);o.alive=false;assert.equal(combatCue(s,o),null);});

test('8.4 directional impact: weight, smooth return, no save or position change',()=>{
 const sample=(kind,heavy=false,weapon=0)=>{const [s,o]=arena(kind);s.weapon=weapon;const x=o.x,y=o.y;action(s,heavy?'heavy':'attack');assert(o.alive);s.time+=.05;const v=creatureImpact(s,o);assert(v.dx>0&&Math.abs(v.dz)<1e-8);assert.equal(o.x,x);assert.equal(o.y,y);assert.deepEqual(creatureImpact(s,o,true),{dx:0,dz:0});assert.deepEqual(creatureImpact(s,structuredClone(o)),{dx:0,dz:0});return [s,o,v.dx];};
 const [s,o,light]=sample('sentinel');assert(sample('sentinel',true)[2]>light);assert(sample('brute')[2]<light);assert(sample('boss')[2]<light);
 assert(sample('sentinel',false,3)[2]<light);
 s.time+=.4;assert.deepEqual(creatureImpact(s,o),{dx:0,dz:0});
});
test('8.4 directional impact: map transition and wall clearance',()=>{
 const [s,o]=arena();o.x=3.75;action(s,'attack');s.time+=.05;assert(creatureImpact(s,o).dx>0);
 s.map[2]='#...#..#';assert.deepEqual(creatureImpact(s,o),{dx:0,dz:0});
 s.map=[...s.map];assert.deepEqual(creatureImpact(s,o),{dx:0,dz:0});
});
