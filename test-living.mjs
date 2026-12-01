import assert from 'node:assert/strict';
import {create,action,move,passage,travelTargets} from './world.mjs';
import {features,puzzleInfo,puzzleRecord,startPoint,vestiges,nearbyFeature} from './living.mjs';
import {levels,layoutFor} from './regions.mjs';
import {nextStep,clearBody,dist} from './combat.mjs';
import {encodeSave,decodeSave} from './release.mjs';
import {livingMesh,vestigeSceneMesh,createVestigeGeometryCache} from './renderer.mjs';
import {count} from './survival.mjs';
let n=0;const test=(title,fn)=>{fn();console.log('OK mundo vivo: '+title);n++;};
function at(s,id){const f=features(s).find(f=>f.id===id);assert(f,id);s.x=f.x;s.y=f.y;return f;}
// Unit setup for isolated interactions; campaign tests separately retain active enemies.
function clearEnemies(s){for(const o of s.objects.filter(o=>o.kind)){s.x=o.x;s.y=o.y;s.a=0;while(o.alive){s.cooldown=0;s.stamina=100;action(s,'attack');}}return s;}
function solve(s){const first=puzzleInfo(s).clue.includes('poniente')?'lever0':'lever1',other=first==='lever0'?'lever1':'lever0';at(s,first);assert.match(action(s,'world'),/Primera/);at(s,other);assert.match(action(s,'world'),/cede/);at(s,'chest');assert.match(action(s,'world'),/recuperas/);}
test('32 mecanismos en celdas libres, distintas y alcanzables de ocho anexos',()=>{for(let i=0;i<8;i++){const s=create(i),props=features(s).filter(f=>['lever0','lever1','chest','urn'].includes(f.id));assert.equal(props.length,4);assert.equal(new Set(props.map(f=>`${f.x},${f.y}`)).size,4);for(const f of props){assert.equal(layoutFor(s).map[Math.floor(f.y)][Math.floor(f.x)],'.');assert(nextStep(s,s,f));assert(!s.objects.some(o=>dist(o,f)<.1));}}});
test('ocho NPC abren manuscritos en campamento y no fuera de alcance',()=>{for(let i=0;i<8;i++){const s=clearEnemies(create(i));at(s,'npc');action(s,'world');assert(s.story.chapters[i].read);assert.match(action(s,'world'),/diario/);s.x=1.5;s.y=1.5;assert.match(action(s,'world'),/No hay/);}});
test('ocho secuencias: orden incorrecto no abre, repetición no duplica botín',()=>{for(let i=0;i<8;i++){const s=clearEnemies(create(i));const first=puzzleInfo(s).clue.includes('poniente')?'lever0':'lever1',other=first==='lever0'?'lever1':'lever0';at(s,other);assert.match(action(s,'world'),/no responde/);assert.equal(puzzleRecord(s).stage,0);at(s,'chest');assert.match(action(s,'world'),/sellado/);solve(s);const inv=JSON.stringify([s.inventory,s.food,s.wood,s.meals]);assert.match(action(s,'world'),/vacío/);assert.equal(JSON.stringify([s.inventory,s.food,s.wood,s.meals]),inv);}});
test('vasijas desaparecen y entregan una sola recompensa',()=>{const s=clearEnemies(create());at(s,'urn');const wood=s.wood,food=s.food;assert.match(action(s,'world'),/Rompes/);assert.equal(s.wood,wood+1);assert.equal(s.food,food+1);assert(!features(s).some(f=>f.id==='urn'));action(s,'world');assert.equal(s.wood,wood+1);});
test('no se opera con enemigo visible cercano, ni muerto',()=>{const s=create();const f=at(s,'lever0'),e=s.objects.find(o=>o.kind);e.x=f.x+.1;e.y=f.y;assert.match(action(s,'world'),/enemigos/);assert.equal(s.living,undefined);s.hp=0;assert.match(action(s,'world'),/terminada/);});
test('partida parcial, relicario y vasija sobreviven exportación e importación',()=>{const s=clearEnemies(create());at(s,'lever0');action(s,'world');let q=decodeSave(encodeSave(s));assert.equal(puzzleRecord(q).stage,1);at(q,'lever1');action(q,'world');at(q,'chest');action(q,'world');at(q,'urn');action(q,'world');q=decodeSave(encodeSave(q));assert.deepEqual(puzzleRecord(q),{stage:2,claimed:true,broken:true});});
test('pasos de regreso y avance conservan archivo, inventario y mecanismos',()=>{let s=clearEnemies(create());solve(s);at(s,'urn');action(s,'world');const d=s.objects.find(o=>o.type==='D');s.x=d.x;s.y=d.y;action(s,'interact');assert.equal(s.level,1);assert.equal(s.seals,1);assert.equal(s.living[0].claimed,true);const prev=structuredClone(s.archive[0]);const xp=s.xp,food=s.food;at(s,'back');assert.match(action(s,'world'),/Cruzas/);assert.equal(s.level,0);assert.deepEqual(s.objects,prev.objects);assert.equal(s.xp,xp);assert.equal(s.food,food);s=decodeSave(encodeSave(s));assert(puzzleRecord(s).broken);at(s,'forward');assert.match(action(s,'world'),/Cruzas/);assert.equal(s.level,1);assert.equal(s.seals,1);assert.equal(s.xp,xp);assert.equal(s.food,food);assert.equal(decodeSave(encodeSave(s)).living[0].stage,2);});
test('pasos no permiten ir a regiones no visitadas ni desde lejos',()=>{const s=create();assert.match(passage(s,'back'),/Acércate/);assert.match(passage(s,'forward'),/Acércate/);assert.match(passage(s,'npc'),/inválido/);assert.deepEqual(travelTargets(s),[]);});
test('validador rechaza estado corrupto, futuro, recompensa sin resolver y datos adicionales',()=>{for(const living of [[],null,{'7':{stage:0,claimed:false,broken:false}},{'0':{stage:1,claimed:true,broken:false}},{'0':{stage:3,claimed:false,broken:false}},{'0':{stage:0,claimed:false,broken:false,extra:1}}]){const s=create();s.living=living;assert.throws(()=>encodeSave(s));}});
test('guardados clásicos no muestran mecanismos de anexos inexistentes',()=>{const s=create(0,false,true);assert.equal(puzzleInfo(s),null);assert.deepEqual(features(s).map(f=>f.id),['npc']);assert.equal(decodeSave(encodeSave(s)).living,undefined);});
test('mallas de NPC, mecanismos y pasos finitas, con normales y materiales válidos',()=>{for(let i=0;i<8;i++){const s=clearEnemies(create(i));for(const f of features(s)){s.x=f.x;s.y=f.y;const m=livingMesh(s);assert(m.length>0&&m.length%27===0);for(let j=0;j<m.length;j+=9){assert(m.subarray(j,j+9).every(Number.isFinite));assert(Math.abs(Math.hypot(...m.subarray(j+3,j+6))-1)<1e-5);assert(m[j+8]>=0&&m[j+8]<32);}}}});
test('recorrido por movimiento real hasta ambas palancas y relicario',()=>{const s=clearEnemies(create());const approach=id=>{const f=features(s).find(f=>f.id===id);let i=0;while((dist(s,f)>.60||!clearBody(s,s,f,.18))&&i++<3000){let t=clearBody(s,s,f,.18)?f:nextStep(s,s,f);assert(t);if(!clearBody(s,s,t,.18))t={x:Math.floor(s.x)+.5,y:Math.floor(s.y)+.5};const d=dist(s,t);if(d>0)move(s,(t.x-s.x)*Math.min(.09,d)/d,(t.y-s.y)*Math.min(.09,d)/d);}assert(i<3000);};for(const id of ['lever0','lever1','chest']){approach(id);action(s,'world');}assert(puzzleRecord(s).claimed);});
console.log(`${n} pruebas mundo vivo superadas`);

test('8.5: 24 optional authored vestiges, reachable, visible and independent of saved progress',()=>{
 const labels=new Set(),motifs=new Set();
 for(let i=0;i<12;i++){
  const s=create(i),items=vestiges(s);assert.equal(items.length,2);
  for(const f of items){labels.add(f.label);motifs.add(f.motif);assert.equal(layoutFor(s).map[Math.floor(f.y)][Math.floor(f.x)],'.');assert.equal(s.map[Math.floor(f.y)+f.dy][Math.floor(f.x)+f.dx],'#');assert(nextStep(s,s,f));assert(!s.objects.some(o=>dist(o,f)<.1));assert(!features(s).some(p=>!p.id.startsWith('vestige')&&dist(p,f)<.1));s.x=f.x;s.y=f.y;const before=JSON.stringify(s);assert.equal(action(s,'world'),f.label+': '+f.description);assert.equal(JSON.stringify(s),before);const mesh=livingMesh(s);assert(mesh.length>0&&mesh.length%27===0&&mesh.every(Number.isFinite));}
 }
 assert.equal(labels.size,24);assert.equal(motifs.size,24);assert.equal(vestiges(create(0,false,true)).length,0);
});

test('8.5: optional vestiges never replace or count as mechanisms',()=>{
 for(let i=0;i<12;i++){
  const s=create(i),props=features(s).filter(f=>f.id!=='npc');
  assert.equal(props.length,4);assert(!features(s).some(f=>f.id.startsWith('vestige')));
  for(const f of props){s.x=f.x;s.y=f.y;assert.equal(nearbyFeature(s).id,f.id);}
  for(const f of vestiges(s)){s.x=f.x;s.y=f.y;assert.equal(nearbyFeature(s).id,f.id);}
 }
});

test('8.5: twelve distinct wall scenes with finite geometry, valid normals and local clearance',()=>{
 const shapes=new Set();
 for(let i=0;i<12;i++){
  const s=create(i),[f,other]=vestiges(s);const before=JSON.stringify(s),mesh=vestigeSceneMesh(s,f);
  assert(mesh.length>0&&mesh.length%27===0);assert.equal(vestigeSceneMesh(s,other).length,0);
  const local=[];
  for(let j=0;j<mesh.length;j+=9){const [x,y,z,nx,ny,nz,,,m]=mesh.subarray(j,j+9);assert(mesh.subarray(j,j+9).every(Number.isFinite));assert(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-5);assert(m>=0&&m<32);
   const depth=(x-f.x)*f.dx+(z-f.y)*f.dy,lateral=(x-f.x)*f.dy-(z-f.y)*f.dx;
   assert(depth>=.10-1e-5&&depth<=.50+1e-5);assert(Math.abs(lateral)<=.40+1e-5);assert(y>=0&&y<.65);local.push([lateral,y,depth,m].map(v=>Math.round(v*1000)));
  }
  shapes.add(JSON.stringify(local));assert.equal(JSON.stringify(s),before);
 }
 assert.equal(shapes.size,12);
});

test('8.6: static vestige geometry reused per layout, isolated on map change, identical vertices',()=>{
 const cache=createVestigeGeometryCache(),uncached=createVestigeGeometryCache();
 for(let i=0;i<12;i++){
  const s=create(i),[a,b]=vestiges(s);
  for(const f of [a,b]){
   const before=JSON.stringify(s),mesh=cache(s,f);
   assert(mesh.length>0&&mesh.length%27===0);assert(mesh.every(Number.isFinite));
   assert.strictEqual(cache({...s,time:s.time+10,x:f.x,y:f.y},{...f}),mesh);
   assert.deepEqual(mesh,uncached(s,f));assert.equal(JSON.stringify(s),before);
   const other=cache({...s,map:s.map.slice()},f);assert.notStrictEqual(other,mesh);assert.deepEqual(other,mesh);
  }
  assert.notStrictEqual(cache(s,a),cache(s,b));
 }
});
