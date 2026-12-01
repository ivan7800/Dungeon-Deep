import assert from 'node:assert/strict';
import {create,action,visible} from './world.mjs';
import {playerMove,attack,clear,clearBody,initEnemy,combatTick,dodge} from './combat.mjs';
import {encodeSave,decodeSave,meterKey} from './release.mjs';
import {storyAction} from './story.mjs';
import {objects,sculpt} from './renderer.mjs';
import {readFileSync} from 'node:fs';
let n=0;function test(name,f){f();console.log('OK '+name);n++;}
test('HUD invalida por vida, resistencia, hambre y maná independientes',()=>{for(const k of ['hp','stamina','hunger','mana']){const s=create(),before=meterKey(s);s[k]-=2;assert.notEqual(meterKey(s),before);}const s=create(),key=meterKey(s);s.food++;assert.equal(meterKey(s),key);assert.match(readFileSync('game.js','utf8'),/lastHudText=text;\}const values=progress\(s\),meterText=meterKey\(s\);if\(meterText!==lastMeterText\)/);});
test('movimiento descarta NaN, infinito, muerte y victoria',()=>{const s=create(),pos=[s.x,s.y];for(const [x,y] of [[NaN,1],[1,Infinity],[-Infinity,0]])playerMove(s,x,y);assert.deepEqual([s.x,s.y],pos);s.hp=0;playerMove(s,1,1);assert.deepEqual([s.x,s.y],pos);assert.match(attack(s),/no puedes/);});
test('línea de visión y contacto usan la misma regla de pared',()=>{const s=create();s.map=['#####','#.#.#','#...#','#####'];s.x=1.5;s.y=1.5;const o={x:3.5,y:1.5};assert(!visible(s,o));assert.equal(visible(s,o),clear(s,s,o));});
test('trayectoria de cuerpo rechaza un paso que roza esquina aunque el centro tenga visibilidad',()=>{const s={map:['#####','#.#.#','#...#','#####']};const a={x:1.5,y:2.05},b={x:3.5,y:2.05};assert(clear(s,a,b));assert(!clearBody(s,a,b));assert(clearBody(s,{x:1.5,y:2.5},{x:3.5,y:2.5}));});
test('guardado rechaza jugador o enemigo incrustado en pared',()=>{const s=create();s.x=1.05;assert.throws(()=>decodeSave(JSON.stringify(s)),/colisión/);const t=create(),e=t.objects.find(o=>o.kind);e.x=1.05;e.y=1.5;assert.throws(()=>encodeSave(t),/colisión/);});
test('premios narrativos respetan el máximo de 999',()=>{for(const choice of ['protect','keep']){const s=create();s.food=s.wood=999;s.story.chapters[0].read=s.story.chapters[0].cache=true;storyAction(s,'story:choice:'+choice,{camp:true});assert.equal(s.food,999);assert.equal(s.wood,999);}});
test('malla facetada con normales unitarias y planos oblicuos',()=>{const out=[];sculpt(out,0,0,0,1,1,1,5);assert(out.length>0&&out.length%27===0);let diagonal=0;for(let i=0;i<out.length;i+=9){assert(out.slice(i,i+9).every(Number.isFinite));assert(Math.abs(Math.hypot(...out.slice(i+3,i+6))-1)<1e-9);if(Math.abs(out[i+4])>.01&&Math.abs(out[i+4])<.99)diagonal++;}assert(diagonal>0);});
test('telegráfo de ataque añade geometría de aviso y desaparece al recuperar',()=>{for(const level of [1,2,4,5,7]){const s=create(level),e=s.objects.find(o=>o.type==='b');e.phase=2;e.mode='recover';const before=objects(s).length;e.mode='windup';assert(objects(s).length>before);e.mode='recover';assert.equal(objects(s).length,before);}});
test('los ocho jefes tienen geometría distinta y finita',()=>{const keys=[];for(let level=0;level<8;level++){const s=create(level),e=s.objects.find(o=>o.type==='b');s.objects=[e];e.x=e.y=4.5;const mesh=objects(s);keys.push(Buffer.from(mesh.buffer).toString('base64'));assert(mesh.every(Number.isFinite));}assert.equal(new Set(keys).size,8);});
test('entradas de acción malformadas no alteran el estado',()=>{const s=create(),before=JSON.stringify(s);for(const a of [null,undefined,42,{},[], 'x'.repeat(129),'equip:weapon:', 'equip:weapon:0:extra','equip:weapon:0x0','equip:weapon: 0','equip:weapon:00']){assert.match(action(s,a),/inválida|no disponible/);assert.equal(JSON.stringify(s),before);}});
test('guardia corrupta no se convierte en bloqueo permanente',()=>{for(const guard of ['false',1,null,{},[]]){const s=create();s.guard=guard;assert.throws(()=>decodeSave(JSON.stringify(s)),/Guardia inválida/);}});
test('desplazamientos extremos finitos no bloquean la simulación ni consumen resistencia',()=>{const s=create(),before=JSON.stringify(s);for(const [x,y] of [[Number.MAX_VALUE,Number.MAX_VALUE],[1e100,0],[33,0]])playerMove(s,x,y);assert.equal(JSON.stringify(s),before);assert(!dodge(s,Number.MAX_VALUE,Number.MAX_VALUE));assert.equal(JSON.stringify(s),before);});
console.log(`${n} pruebas adversariales superadas`);

test('8.7: reject finite corrupted enemy timers and unsafe patrol counters without mutating state',()=>{
 for(const [key,value] of [['timer',1e9],['timer',-1e9],['memory',1e9],['memory',-1],['hitFlash',1e9],['hitFlash',-1],['patrolIndex',Number.MAX_SAFE_INTEGER+1]]){
  const s=create(),o=s.objects.find(o=>o.kind);o[key]=value;const before=JSON.stringify(s);
  assert.throws(()=>decodeSave(before),/Temporizadores de enemigo inválidos/);
  assert.throws(()=>encodeSave(s),/Temporizadores de enemigo inválidos/);
  assert.equal(JSON.stringify(s),before);
 }
});
test('8.7: reject corrupted AI timer in archived region, preserve valid round trip',()=>{
 const s=create();
 for(const o of s.objects.filter(o=>o.kind)){s.x=o.x;s.y=o.y;s.a=0;while(o.alive){s.cooldown=0;s.stamina=100;action(s,'attack');}}
 const d=s.objects.find(o=>o.type==='D');s.x=d.x;s.y=d.y;action(s,'interact');assert.equal(s.level,1);
 const good=encodeSave(s);assert.equal(decodeSave(good).level,1);
 const bad=JSON.parse(good);bad.archive[0].objects.find(o=>o.kind).timer=1e9;
 assert.throws(()=>decodeSave(JSON.stringify(bad)),/Temporizadores de enemigo inválidos/);
 assert.equal(encodeSave(s),good);
});
