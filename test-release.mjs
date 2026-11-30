import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {create,move,wall,action} from './world.mjs';
import {nextStep} from './combat.mjs';
import {encodeSave,decodeSave,availableSlots,withinRenderRange,normalizeAngle,progress,MAX_SAVE_BYTES,RELEASE} from './release.mjs';
import {SAVE_KEYS,writeSave} from './polish.mjs';
let n=0;function test(name,f){f();n++;console.log('OK '+name);}
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('formato portátil conserva campaña y recursos',()=>{const s=create();s.hp=89;s.food=3;assert.deepEqual(decodeSave(encodeSave(s)),s);});
test('importación rechaza JSON roto, exceso de bytes y mapa manipulado',()=>{assert.throws(()=>decodeSave('{'));assert.throws(()=>decodeSave('é'.repeat(MAX_SAVE_BYTES)));const s=create();s.map[0]='.';assert.throws(()=>decodeSave(JSON.stringify(s)));});
test('importar no modifica ninguna ranura',()=>{const st=storage();writeSave(st,create());const before=st.getItem(SAVE_KEYS.manual),s=create();s.hp=50;assert.equal(decodeSave(encodeSave(s)).hp,50);assert.equal(st.getItem(SAVE_KEYS.manual),before);});
test('estado de ranuras distingue válidas, vacías y corruptas',()=>{const st=storage();writeSave(st,create());st.setItem(SAVE_KEYS.auto,'{}');assert.deepEqual(availableSlots(st),{manual:'valid',auto:'invalid',backup:'empty'});});
test('ranura heredada no se sobrescribe al inspeccionarla',()=>{const st=storage();st.setItem(SAVE_KEYS.legacy,'legacy');assert.equal(availableSlots(st).manual,'legacy');assert.equal(st.getItem(SAVE_KEYS.legacy),'legacy');});
test('culling conserva objetos cercanos, laterales y en límite de profundidad',()=>{const s={x:0,y:0,a:0};assert(withinRenderRange(s,{x:16,y:12}));assert(withinRenderRange(s,{x:-2,y:0}));assert(!withinRenderRange(s,{x:18,y:0}));assert(!withinRenderRange(s,{x:-3,y:0}));assert(withinRenderRange({...s,a:Math.PI},{x:-10,y:0}));});
test('ángulo de cámara normalizado sin alterar orientación',()=>{for(const a of [-100,0,100,1e8]){const b=normalizeAngle(a);assert(Math.abs(b)<=Math.PI);assert(Math.abs(Math.sin(a)-Math.sin(b))<1e-8);}});
test('HUD refleja daño y saciedad',()=>{const s=create();s.hp=67.2;s.hunger=12;assert.deepEqual(progress(s),{hp:68,stamina:100,hunger:12,mana:60,seals:0});});
test('versión coherente en paquete y caché',()=>{assert.equal(JSON.parse(readFileSync('package.json','utf8')).version,RELEASE);assert(readFileSync('sw.js','utf8').includes(`PREFIX+'${RELEASE}'`));});
test('recursos nuevos incluidos en publicación y HTML',()=>{const sw=readFileSync('sw.js','utf8'),html=readFileSync('index.html','utf8');for(const f of ['release.css','cover.svg','release.mjs'])assert(sw.includes(`'${f}'`));for(const id of ['hud-detail','meter-hp','bar-mana','export-save','import-save','save-file','slot-status'])assert(html.includes(`id="${id}"`));});
// Movement uses actual collision code on a full map. Enemies remain present in the map;
// mark them inactive solely to isolate navigation, not to claim a campaign playthrough.
for(let i=0;i<8;i++)test('recorrido físico hasta sello sin teletransporte, región '+(i+1),()=>{const s=create(i);s.objects.filter(o=>o.kind).forEach(o=>o.alive=false);const end=s.objects.find(o=>o.type==='D');let steps=0;while(Math.hypot(s.x-end.x,s.y-end.y)>.1&&steps++<5000){const target=nextStep(s,s,end);assert(target);const dx=target.x-s.x,dy=target.y-s.y,d=Math.hypot(dx,dy);move(s,dx/d*Math.min(.09,d),dy/d*Math.min(.09,d));assert(!wall(s,s.x,s.y));}assert(Math.hypot(s.x-end.x,s.y-end.y)<=.1);});
console.log(`${n} pruebas de candidata superadas`);
