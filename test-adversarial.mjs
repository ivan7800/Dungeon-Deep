import assert from 'node:assert/strict';
import {create,action,visible} from './world.mjs';
import {playerMove,attack,clear,clearBody,initEnemy,combatTick} from './combat.mjs';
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
console.log(`${n} pruebas adversariales superadas`);
