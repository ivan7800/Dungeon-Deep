import assert from 'node:assert/strict';
import {create,action,move,tick} from './world.mjs';
import {initEnemy,initCombat,combatTick,guard,dodge,nextStep,clear,migrate,TYPES,patrolRoute,clearBody,attackProfile} from './combat.mjs';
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
console.log(`${count} pruebas de combate superadas`);
