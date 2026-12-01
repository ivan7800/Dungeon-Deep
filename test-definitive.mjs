import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {create,action,move,wall,travel} from './world.mjs';
import {shortcut,effectiveMap,permanentArch} from './doors.mjs';
import {clear,clearBody,nextStep,solid} from './combat.mjs';
import {features,puzzleRecord,debris} from './living.mjs';
import {encodeSave,decodeSave} from './release.mjs';
import {world,wallLights,visibleLamps,bone,objects,makeRenderer,thresholds,thresholdMesh,livingMesh,architectureMesh,attackArc,roomLandmark,roomMesh,arenaMesh,warningRing,propProgress,hingedLid,vaultMesh,realmMood,sealMesh,fixtureSites,fixtureMesh,visibleCamp,portalProfile,roomBorderMesh,arenaCrownMesh,realmFloor,realmPulse,atmosphereMesh,masterSites,masterRelief,masterRoomPlan,masterRoomMesh,masterArenaMesh} from './renderer.mjs';
import {themeFor,terrainAt} from './regions.mjs';
import {BOSSES} from './rpg.mjs';
import {grant} from './survival.mjs';
let n=0;const test=(title,fn)=>{fn();console.log('OK Definitive: '+title);n++;};
function safe(s){for(const o of s.objects.filter(o=>o.kind)){o.alive=false;o.hp=0;}s.bossesDefeated=BOSSES.slice(0,s.level+1).map(b=>b.id);s.seals=s.level;return s;}
function ends(d){const dx=d.axis==='x'?1:0,dy=d.axis==='z'?1:0;return [{x:d.x+.5-dx,y:d.y+.5-dy},{x:d.x+.5+dx,y:d.y+.5+dy}];}
function solve(s){if(s.level===8)s.story.chapters[8].read=true;if(s.level===9)s.objects.find(o=>o.type==='l').alive=false;if(s.level===10){grant(s,'ore');grant(s,'salt');}if(s.level===11){s.story.chapters[11].read=true;s.story.chapters[11].solved=true;}for(const id of [0,1,0]){const f=features(s).find(f=>f.id==='lever'+id);s.x=f.x;s.y=f.y;action(s,'world');if(puzzleRecord(s).stage===2)break;}assert.equal(puzzleRecord(s).stage,2);}
function countFloors(s){const mesh=world(s);let n=0;for(let i=0;i<mesh.length;i+=9)if(mesh[i+1]===0&&mesh[i+4]===1)n++;return n;}
test('doce atajos son muros internos, conectan dos celdas y no cambian el mapa base',()=>{for(let i=0;i<12;i++){const s=create(i),d=shortcut(s);assert(d&&!d.open);const [a,b]=ends(d);assert(!solid(s,a.x,a.y)&&!solid(s,b.x,b.y));assert(wall(s,d.x+.5,d.y+.5));assert(!clear(s,a,b));assert(nextStep(s,a,b));const raw=JSON.stringify(s.map);s.living={[i]:{stage:2,claimed:false,broken:false}};assert(!wall(s,d.x+.5,d.y+.5));assert(clearBody(s,a,b,.18));assert.equal(JSON.stringify(s.map),raw);assert.strictEqual(effectiveMap(s),effectiveMap(s));assert.equal(effectiveMap(s)[d.y][d.x],'.');}});
test('palancas reales desbloquean los doce pasos y la colisión permite cruzarlos',()=>{for(let i=0;i<12;i++){const s=safe(create(i)),d=shortcut(s),[a,b]=ends(d);Object.assign(s,a);move(s,b.x-a.x,b.y-a.y);assert(Math.hypot(s.x-b.x,s.y-b.y)>.9);solve(s);Object.assign(s,a);move(s,b.x-a.x,b.y-a.y);assert(Math.hypot(s.x-b.x,s.y-b.y)<1e-6);assert(clear(s,a,b));}});
test('atajo abierto añade exactamente una celda al suelo y cambia la malla',()=>{for(let i=0;i<12;i++){const s=create(i),before=countFloors(s);s.living={[i]:{stage:2,claimed:false,broken:false}};assert.equal(countFloors(s),before+6);}});
test('guardado válido dentro del atajo abierto y rechazo dentro del cerrado',()=>{const s=safe(create());solve(s);const d=shortcut(s);s.x=d.x+.5;s.y=d.y+.5;let q=decodeSave(encodeSave(s));assert.equal(q.x,s.x);assert(shortcut(q).open);delete s.living;assert.throws(()=>encodeSave(s));});
test('el estado se conserva al avanzar y regresar desde campamento',()=>{let s=safe(create());solve(s);const seal=s.objects.find(o=>o.type==='D');Object.assign(s,{x:seal.x,y:seal.y});action(s,'interact');assert.equal(s.level,1);safe(s);const camp=s.objects.find(o=>o.type==='c');Object.assign(s,{x:camp.x,y:camp.y});s=decodeSave(encodeSave(s));assert.match(travel(s,0),/Regresas/);assert(shortcut(s).open);assert(shortcut(decodeSave(encodeSave(s))).open);});
test('campaña clásica sin anexo no inventa un atajo',()=>{const s=create(0,false,true);assert.equal(shortcut(s),null);assert.strictEqual(effectiveMap(s),s.map);});
test('guardado v2.5 original se conserva',()=>{const old=JSON.parse(readFileSync('fixtures/save-v25.json','utf8'));assert.deepEqual(decodeSave(JSON.stringify(old)),old);});
test('lámparas reproducibles dentro de celdas libres y junto a paredes',()=>{for(let i=0;i<12;i++){const s=create(i),lights=wallLights(s);assert(lights.length>0);assert.strictEqual(wallLights(s),lights);for(const l of lights){assert(!wall(s,l.x,l.z));assert(wall(s,l.x+l.dx*.3,l.z+l.dz*.3));assert(l.y>0);}}});
test('segmento articulado transforma vértices y normales sin degeneración',()=>{for(const b of [[0,1,0],[1,1,1],[1,0,0],[0,0,1]]){const m=[];bone(m,[0,0,0],b,.2,.2,5);assert(m.length>0&&m.length%27===0);for(let i=0;i<m.length;i+=9){assert(m.slice(i,i+9).every(Number.isFinite));assert(Math.abs(Math.hypot(...m.slice(i+3,i+6))-1)<1e-6);}}});
test('cuatro jefes remodelados conservan animación y geometría finita',()=>{for(let i=8;i<12;i++){const s=create(i),boss=s.objects.find(o=>o.type==='b');s.objects=[boss];boss.mode='chase';const a=objects(s);boss.mode='windup';s.time=1.2;const b=objects(s);assert(a.length>0&&b.length>0);assert.notDeepEqual(a,b);assert(b.every(Number.isFinite));}});
test('selección luminosa limitada a dos focos visibles a seis celdas',()=>{for(let i=0;i<12;i++){const s=create(i);for(const f of wallLights(s).slice(0,4)){s.x=f.x;s.y=f.z;const lights=visibleLamps(s);assert(lights.length<=2);assert(lights.every(l=>Math.hypot(l.x-s.x,l.z-s.y)<=6&&clear(s,s,{x:l.x,y:l.z})));}}});
test('la apertura invalida geometría estática una sola vez (WebGL simulado)',()=>{let uploads=0;const gl=new Proxy({COMPILE_STATUS:1,LINK_STATUS:2,STATIC_DRAW:3,DYNAMIC_DRAW:4,createShader:()=>({}),createProgram:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:()=>({}),createBuffer:()=>({}),createTexture:()=>({}),bufferData:(_,data,kind)=>{if(kind===3)uploads++;}},{get:(o,k)=>k in o?o[k]:typeof k==='string'&&k===k.toUpperCase()?10:()=>{}});globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})};try{const r=makeRenderer({width:800,height:450,getContext:()=>gl}),s=create();r.render(s);assert.equal(uploads,2);r.render(s);assert.equal(uploads,2);s.living={0:{stage:2,claimed:false,broken:false}};r.render(s);assert.equal(uploads,4);r.render(s);assert.equal(uploads,4);}finally{delete globalThis.document;}});
test('umbrales integrados: doce puertas y ocho entradas de anexo, sin luminarias sobre vanos',()=>{for(let i=0;i<12;i++){const s=create(i),gates=thresholds(s);assert.equal(gates.length,i<8?3:2);for(const d of gates){const [a,b]=ends(d),dx=d.axis==='x'?1:0,dy=d.axis==='z'?1:0;assert.equal(s.map[d.y-dx][d.x-dy],'#');assert.equal(s.map[d.y+dx][d.x+dy],'#');assert(!solid(s,a.x,a.y)&&!solid(s,b.x,b.y));assert.equal(clearBody(s,a,b,.19),d.open);for(const l of wallLights(s)){assert(!(Math.floor(l.x)===d.x&&Math.floor(l.z)===d.y));assert(!(Math.floor(l.x+l.dx*.3)===d.x&&Math.floor(l.z+l.dz*.3)===d.y));}}}});
test('la puerta abierta deja libre el cuerpo y el vano cerrado cubre toda la cara',()=>{for(let i=0;i<12;i++){const s=create(i);for(const d of thresholds(s)){const H=levelsHeight(s),mesh=[];thresholdMesh(mesh,{...d,open:true},H);for(let j=0;j<mesh.length;j+=9){const side=d.axis==='x'?mesh[j+2]-d.y-.5:mesh[j]-d.x-.5;assert(mesh[j+1]>=H-.29-1e-6||Math.abs(side)>=.465-1e-6);}const closed=[];thresholdMesh(closed,{...d,open:false},H);for(const face of [-1,1]){const vertices=[];for(let j=0;j<closed.length;j+=9){const depth=d.axis==='x'?closed[j]-d.x-.5:closed[j+2]-d.y-.5;if(Math.abs(depth-face*.5)<1e-6&&closed[j+8]===3)vertices.push(closed.slice(j,j+3));}assert.equal(vertices.length,6);assert(vertices.some(v=>v[1]===0));assert(vertices.some(v=>Math.abs(v[1]-H)<1e-6));}}}});
function levelsHeight(s){return themeFor(s).height;}
test('regreso y avance son marcas transitables sin arcos superpuestos al sello',()=>{for(let i=1;i<12;i++){const s=create(i);s.archive={[i-1]:{}};s.x=1.5;s.y=1.5;const back=features(s).find(f=>f.id==='back');assert(back);s.objects=[];const m=livingMesh(s);assert(m.length>0);for(let j=1;j<m.length;j+=9){/* only the travel marker is near the start in this isolated state */if(Math.hypot(m[j-1]-back.x,m[j+1]-back.y)<.45)assert(m[j]<.03);}}});
test('arquitectura de los doce reinos: sólo techo o incrustaciones de suelo',()=>{for(let i=0;i<12;i++){const s=create(i),m=architectureMesh(s),H=themeFor(s).height;assert(m.length>0&&m.length%27===0);for(let j=0;j<m.length;j+=9){assert(m.slice(j,j+9).every(Number.isFinite));assert(m[j+1]<.02||m[j+1]>=H-.281);}}});
test('aviso dirigido no atraviesa muros',()=>{const s=create();s.map=['#####','#...#','#.#.#','#...#','#####'];const e={x:1.5,y:1.5,facing:0},m=[];attackArc(m,s,e,{style:'cleave',range:1.2});assert(m.length>0);for(let j=0;j<m.length;j+=9)assert(!wall(s,m[j],m[j+2]));});
test('doce salas artesanales tienen nombres únicos y geometría sobre celdas libres',()=>{const names=new Set();for(let i=0;i<12;i++){const s=create(i),r=roomLandmark(s),m=roomMesh(s);assert(r);names.add(r.name);assert(m.length>0&&m.length%27===0);for(let j=0;j<m.length;j+=9){assert(!wall(s,m[j],m[j+2]));assert(m[j+1]>=themeFor(s).height-.211&&m[j+1]<themeFor(s).height);}}assert.equal(names.size,12);});
test('doce arcos permanentes abren rutas nuevas, mantienen los planos guardados y admiten ida y vuelta',()=>{for(let i=0;i<12;i++){const s=create(i),d=permanentArch(s);assert(d);const [a,b]=ends(d);assert.equal(s.map[d.y][d.x],'#');assert.equal(effectiveMap(s)[d.y][d.x],'.');assert(clearBody(s,a,b,.18));assert(clearBody(s,b,a,.18));assert.strictEqual(effectiveMap(s),effectiveMap(s));if(i===0){s.x=d.x+.5;s.y=d.y+.5;assert.equal(decodeSave(encodeSave(s)).x,s.x);}}});
test('incrustaciones de arenas y avisos radiales se limitan a suelo visible',()=>{for(let i=0;i<12;i++){const s=create(i),e=s.objects.find(o=>o.type==='b'),m=arenaMesh(s);assert(m.length>0&&m.length%27===0);for(let j=0;j<m.length;j+=9)assert(!wall(s,m[j],m[j+2]));const ring=[];warningRing(ring,e.x,e.y,1.5,7,s,e);for(let j=0;j<ring.length;j+=9)assert(!wall(s,ring[j],ring[j+2]));}});
test('palancas y tapas interpolan sin modificar el guardado; recarga muestra el estado final',()=>{const s=create();assert.equal(propProgress(s,'lever0',false),0);assert.equal(propProgress(s,'lever0',true),0);s.time=.225;assert(Math.abs(propProgress(s,'lever0',true)-.5)<1e-8);s.time=.45;assert.equal(propProgress(s,'lever0',true),1);assert.equal(propProgress(structuredClone(s),'lever0',true),1);const a=[],b=[];hingedLid(a,2.5,2.5,0);hingedLid(b,2.5,2.5,1);assert(a.length>0&&a.length===b.length);assert.notDeepEqual(a,b);for(let i=0;i<b.length;i+=9)assert(Math.abs(Math.hypot(...b.slice(i+3,i+6))-1)<1e-6);});
test('vasija rota conserva restos sin permitir nuevo botín',()=>{const s=safe(create()),u=features(s).find(f=>f.id==='urn');assert(!debris(s).length);s.x=u.x;s.y=u.y;action(s,'world');assert.equal(debris(s).length,1);assert(!features(s).some(f=>f.id==='urn'));const d=debris(decodeSave(encodeSave(s)));assert.deepEqual(d,debris(s));});
test('bóvedas originales en los doce reinos: malla finita, normales unitarias y altura segura',()=>{for(let i=0;i<12;i++){const s=create(i),r=roomLandmark(s),m=vaultMesh(s),H=themeFor(s).height;assert(m.length>0&&m.length%27===0);let min=Infinity,max=0;for(let j=0;j<m.length;j+=9){const [x,y,z,nx,ny,nz]=m.slice(j,j+6);assert(m.slice(j,j+9).every(Number.isFinite));assert(x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);assert(y>=1.72&&y<=H);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-6);min=Math.min(min,y);max=Math.max(max,y);}assert(max-min>.2);}});
test('doce ambientes cromáticos válidos, deterministas y distintos',()=>{const seen=new Set();for(let i=0;i<12;i++){const s=create(i),m=realmMood(s);assert.deepEqual(m,realmMood(s));assert(m.lamp.every(v=>v>0&&v<=1));assert(m.fog.every(v=>v>0&&v<.04));assert(m.density>=.075&&m.density<=.12);seen.add(JSON.stringify(m));}assert.equal(seen.size,12);});
test('doce monumentos de sello distintos y dentro de su celda',()=>{const shapes=new Set();for(let i=0;i<12;i++){const s=create(i),e=s.objects.find(o=>o.type==='D'),m=[];sealMesh(m,s,e);assert(m.length>0&&m.length%27===0);for(let j=0;j<m.length;j+=9){assert(m.slice(j,j+9).every(Number.isFinite));assert(Math.hypot(m[j]-e.x,m[j+2]-e.y)<.49);assert(m[j+1]>=0&&m[j+1]<2);assert(Math.abs(Math.hypot(...m.slice(j+3,j+6))-1)<1e-6);}shapes.add(JSON.stringify(m.map((v,j)=>j%9===0?v-e.x:j%9===2?v-e.y:v)));}assert.equal(shapes.size,12);});
test('mobiliario mural de doce estilos: sin vanos, sin solapes con luces ni invasión del paso',()=>{const styles=new Set();for(let i=0;i<12;i++){const s=create(i);for(const opened of [false,true]){if(opened)s.living={[i]:{stage:2,claimed:false,broken:false}};const sites=fixtureSites(s),map=effectiveMap(s),gates=thresholds(s);assert(sites.length>0&&sites.length<=5);assert.strictEqual(sites,fixtureSites(s));for(const f of sites){styles.add(f.style);assert.equal(map[f.z][f.x],'.');assert.equal(map[f.z+f.dz][f.x+f.dx],'#');assert(!gates.some(d=>d.x===f.x&&d.y===f.z||d.x===f.x+f.dx&&d.y===f.z+f.dz));assert(!wallLights(s).some(l=>Math.floor(l.x)===f.x&&Math.floor(l.z)===f.z));const m=fixtureMesh(s,f);assert(m.length>0&&m.length%27===0);for(let j=0;j<m.length;j+=9){const [x,y,z,nx,ny,nz]=m.slice(j,j+6),depth=f.dx*(f.x+.5+f.dx*.5-x)+f.dz*(f.z+.5+f.dz*.5-z);assert(m.slice(j,j+9).every(Number.isFinite));assert(depth>=-.00001&&depth<=.15);assert(y>=.45&&y<1.6);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-6);}}}}assert.equal(styles.size,12);});
test('la luz del campamento sólo se activa a distancia y sin muros',()=>{const s=create();s.map=['#######','#..#..#','#..#..#','#.....#','#######'];s.x=1.5;s.y=1.5;const c={type:'c',x:5.5,y:1.5,alive:true};s.objects=[c];assert.equal(visibleCamp(s),null);s.x=4.5;assert.equal(visibleCamp(s),c);c.alive=false;assert.equal(visibleCamp(s),null);});
test('fase 1: acabados de los doce reinos, vanos con profundidad y gálibo continuo',()=>{
 const profiles=new Set();
 for(let i=0;i<12;i++){
  const s=create(i),H=themeFor(s).height,p=portalProfile(i);profiles.add(p.join(','));
  for(const d of thresholds(s)){
   const m=[];thresholdMesh(m,{...d,open:true},H,p);let inner=0;
   for(let j=0;j<m.length;j+=9){const [x,y,z,nx,ny,nz]=m.slice(j,j+6),side=d.axis==='x'?z-d.y-.5:x-d.x-.5,depth=d.axis==='x'?x-d.x-.5:z-d.y-.5;
    assert(m.slice(j,j+9).every(Number.isFinite));assert(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-6);
    assert(y>=H-.29-1e-6||Math.abs(side)>=.465-1e-6);if(Math.abs(depth)<.46)inner++;
   }
   assert(inner>0,'El vano necesita revestimiento interior');const [a,b]=ends(d);assert.equal(clearBody(s,a,b,.19),d.open);
  }
 }assert.equal(profiles.size,12);
});
test('fase 1: remates de bóveda y coronas de jefes permanecen dentro del suelo útil',()=>{
 for(let i=0;i<12;i++){
  const s=create(i),H=themeFor(s).height,r=roomLandmark(s),border=roomBorderMesh(s),crown=arenaCrownMesh(s);
  assert(border.length>0&&crown.length>0);
  for(const mesh of [border,crown]){assert.equal(mesh.length%27,0);for(let j=0;j<mesh.length;j+=9){
   const [x,y,z,nx,ny,nz]=mesh.slice(j,j+6);assert(mesh.slice(j,j+9).every(Number.isFinite));assert(y>=H-.201&&y<=H);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-6);assert(!wall(s,x,z));
  }}
  for(let j=0;j<border.length;j+=9){assert(border[j]>r.x&&border[j]<r.x+r.w&&border[j+2]>r.z&&border[j+2]<r.z+r.d);}
  const e=s.objects.find(o=>o.type==='b');e.x+=.1;e.y+=.1;assert.deepEqual(arenaCrownMesh(s),crown);
  assert(world(s).length/27<110000);
 }
});
test('fase 2: perfiles visuales diferenciados, pulsos acotados y reducción de movimiento',()=>{
 const seen=new Set();for(let i=0;i<12;i++){
  const s=create(i),m=realmMood(s);seen.add(JSON.stringify([m.ambient,m.power,m.motif,m.particle,m.motion]));
  assert(m.ambient.every(x=>x>0&&x<.3));assert(m.power>=.8&&m.power<=1.2);assert(m.mist>=0&&m.mist<.06);
  for(let t=0;t<20;t+=.1){assert(Math.abs(realmPulse(m,t)-1)<=m.amplitude+1e-8);assert.equal(realmPulse(m,t,true),1);}
 }assert.equal(seen.size,12);
});
test('fase 2: pavimentos diferenciados sin ocultar agua ni toxicidad',()=>{
 for(let i=0;i<12;i++){const s=create(i),room=roomLandmark(s),m=realmMood(s);let accented=0;
  for(let z=0;z<s.map.length;z++)for(let x=0;x<s.map[z].length;x++){
   if(s.map[z][x]!=='.')continue;const a=realmFloor(s,x,z),tile=terrainAt(s,x,z);
   assert(Number.isInteger(a)&&a>=0&&a<32);if(tile==='~')assert.equal(a,11);else if(tile==='^')assert.equal(a,13);
   else if(x>=room.x&&x<room.x+room.w&&z>=room.z&&z<room.z+room.d&&a===m.accent)accented++;
  }assert(accented>0);
 }
});
test('fase 2: partículas locales, deterministas, sin colisión ni exceso de geometría',()=>{
 for(let i=0;i<12;i++){const s=create(i);let present=false;
  for(let z=1;z<s.map.length-1;z++)for(let x=1;x<s.map[z].length-1;x++){if(s.map[z][x]!=='.')continue;if(present&&((x+z)%8!==0))continue;
   s.x=x+.5;s.y=z+.5;s.time=1.2;const a=atmosphereMesh(s);assert.deepEqual(a,atmosphereMesh(s));assert.equal(atmosphereMesh(s,true).length,0);assert(a.length%27===0&&a.length/27<=18*24);
   for(let j=0;j<a.length;j+=9){const [px,y,pz,nx,ny,nz]=a.slice(j,j+6);assert(a.slice(j,j+9).every(Number.isFinite));assert(!wall(s,px,pz));assert(y>0&&y<themeFor(s).height);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-5);}
   if(a.length){present=true;s.time=2.1;assert.notDeepEqual(a,atmosphereMesh(s));}
  }assert(present,'No se encontraron partículas en '+i);
 }
});
console.log(`${n} pruebas específicas Definitive superadas`);

 test('8.2: 24 composiciones murales autorales, planos y guardados intactos',()=>{const names=new Set();for(let i=0;i<12;i++){const s=create(i),before=JSON.stringify(s);for(const opened of [false,true]){if(opened)s.living={[i]:{stage:2,claimed:false,broken:false}};const snapshot=JSON.stringify(s),sites=masterSites(s),map=effectiveMap(s),H=themeFor(s).height;assert.equal(sites.length,2,'realm '+i);assert(sites[0].primary&&!sites[1].primary);for(const f of sites){names.add(f.name);assert.equal(map[f.z][f.x],'.');assert.equal(map[f.z+f.dz][f.x+f.dx],'#');const mesh=masterRelief(s,f);assert(mesh.length>0&&mesh.length%27===0);for(let j=0;j<mesh.length;j+=9){const [x,y,z,nx,ny,nz]=mesh.slice(j,j+6),depth=f.dx*(f.x+.5+f.dx*.5-x)+f.dz*(f.z+.5+f.dz*.5-z);assert(mesh.slice(j,j+9).every(Number.isFinite));assert(depth>=-.00001&&depth<=.15, f.name+' depth '+depth);assert(y>=.20&&y<=H-.30);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-6);assert.equal(map[Math.floor(z)]?.[Math.floor(x)],'.');}assert.deepEqual(masterRelief(s,f),mesh);}assert.equal(JSON.stringify(s),snapshot);assert(world(s).length/27<110000);}assert.equal(JSON.parse(before).map.join(''),s.map.join(''));}assert.equal(names.size,24);});

test('8.2: twelve authored room and arena inlays, no hazards, thresholds or state mutation',()=>{const motifs=new Set();for(let i=0;i<12;i++){const s=create(i),e=s.objects.find(o=>o.type==='b'),p=masterRoomPlan(s);assert(p);motifs.add(p.motif);for(const stage of [0,2]){s.living={[i]:{stage,claimed:false,broken:false}};const snapshot=JSON.stringify(s),a=masterArenaMesh(s),r=masterRoomMesh(s);for(const mesh of [r,a]){assert(mesh.length>0&&mesh.length%27===0);for(let j=0;j<mesh.length;j+=9){const [x,y,z,nx,ny,nz,,,m]=mesh.slice(j,j+9);assert(mesh.slice(j,j+9).every(Number.isFinite));assert(!wall(s,x,z));assert(!['~','^'].includes(terrainAt(s,x,z)));assert(!thresholds(s).some(d=>d.x===Math.floor(x)&&d.y===Math.floor(z)));assert(y>0&&y<.018);assert(nx===0&&ny===1&&nz===0);assert(![7,15,23,24].includes(m));}}assert.deepEqual(masterRoomMesh(s),r);assert.deepEqual(masterArenaMesh(s),a);assert.equal(JSON.stringify(s),snapshot);e.x+=.1;e.y+=.1;assert.deepEqual(masterArenaMesh(s),a);e.x-=.1;e.y-=.1;assert(world(s).length/27<110000);}}assert.equal(motifs.size,12);});
